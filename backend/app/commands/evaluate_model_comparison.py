"""Compare retrieval configurations on the golden dataset (offline, no database needed).

It rebuilds the same "book card" text the chatbot indexes (see services/book.py :: book_to_text)
from database/BSCS_Holdings_Cleaned.csv, embeds the cards with Ollama, and scores every
configuration against evaluation/golden_dataset.csv.

Configurations
  A  OPAC-style keyword search : query words matched against TITLE + AUTHOR only
  B  BM25 over the full book card (title, author, publisher, edition, courses, location)
  C  Dense  mxbai-embed-large  (1024-dim)
  D  Dense  nomic-embed-text   (768-dim)  <-- what LIBRARIA uses (plain top-5, no threshold)
  E  Hybrid nomic-embed-text + BM25 with Reciprocal Rank Fusion (k = 60)

Run from the backend folder (Ollama must be running with both embedding models pulled):
    python -m app.commands.evaluate_model_comparison
Results are written to evaluation/model_comparison_results.csv and model_comparison_summary.json.
"""

import csv
import json
import math
import re
from collections import defaultdict
from pathlib import Path

import numpy as np
from ollama import Client

from app.core.config import settings

K = 5
ROOT = Path(__file__).resolve().parents[3]
HOLDINGS = ROOT / "database" / "BSCS_Holdings_Cleaned.csv"
CATALOG = Path("evaluation/catalog_reference.csv")   # current database ids -> titles
GOLDEN = Path("evaluation/golden_dataset.csv")
OUT_CSV = Path("evaluation/model_comparison_results.csv")
OUT_JSON = Path("evaluation/model_comparison_summary.json")

STOPWORDS = set(
    "a an and are as at be book books by do does for from have how i in is it me my of on or the "
    "to what which with you your want learn about any some should read taking im i'm need looking "
    "reference references".split()
)

client = Client(host=settings.ollama_url)


def title_key(text: str) -> str:
    return re.sub(r"[^a-z0-9]", "", (text or "").lower())


def tokens(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", (text or "").lower())


def content_tokens(text: str) -> list[str]:
    return [t for t in tokens(text) if t not in STOPWORDS]


# ---------- build the catalog exactly like the seed script + book_to_text ----------

def load_books() -> list[dict]:
    with HOLDINGS.open(encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    by_key: dict[str, dict] = {}
    for r in rows:
        title = (r["TITLE"] or "").strip()
        if not title:
            continue
        key = title_key(title)
        b = by_key.setdefault(key, {
            "title": title,
            "author": (r["AUTHOR"] or "").strip() or None,
            "edition": (r["EDITION"] or "").strip() or None,
            "publisher": (r["PUBLISHER"] or "").strip() or None,
            "call": (r["CALL NUMBER"] or "").strip(),
            "courses": [],
        })
        for part in (r["PROFESSIONAL SUBJECTS"] or "").split(" / "):
            part = part.strip()
            if not part:
                continue
            bits = part.split(" - ", 1)
            code = bits[0].replace(" ", "").strip()
            name = bits[1].strip() if len(bits) > 1 else code
            if name == name.upper():
                name = name.title()
            if (code, name) not in b["courses"]:
                b["courses"].append((code, name))

    with CATALOG.open(encoding="utf-8-sig") as f:
        catalog = list(csv.DictReader(f))

    books = []
    for c in catalog:
        b = by_key.get(title_key(c["title"]))
        if b is None:
            raise SystemExit(f"Catalog title not found in holdings CSV: {c['title']}")
        is_ebook = b["call"].lower().startswith("e-book")
        location = "E-Book (online)" if is_ebook else (re.sub(r"\s+", " ", b["call"]) or "Ask the librarian")
        lines = [f"Title: {b['title']}"]
        if b["author"]:
            lines.append(f"Author: {b['author']}")
        if b["publisher"]:
            lines.append(f"Publisher: {b['publisher']}")
        if b["edition"]:
            lines.append(f"Edition: {b['edition']}")
        lines.append("Courses: " + ", ".join(f"{code} {name}" for code, name in b["courses"]))
        lines.append(f"Location: {location}")
        lines.append("Status: Available (1 copies)")
        books.append({
            "id": int(c["book_id"]),
            "title": b["title"],
            "author": b["author"] or "",
            "card": "\n".join(lines),
        })
    return books


# ---------- scoring ----------

def metrics(ranked_ids: list[int], relevant: set[int]) -> dict:
    top = ranked_ids[:K]
    hits = [1 if i in relevant else 0 for i in top]
    n_hit = sum(hits)
    p = n_hit / K
    r = n_hit / len(relevant)
    f1 = 0.0 if p + r == 0 else 2 * p * r / (p + r)
    rr = next((1 / (i + 1) for i, h in enumerate(hits) if h), 0.0)
    dcg = sum(h / math.log2(i + 2) for i, h in enumerate(hits))
    idcg = sum(1 / math.log2(i + 2) for i in range(min(len(relevant), K)))
    return {"p": p, "r": r, "f1": f1, "hit": 1 if n_hit else 0, "rr": rr, "ndcg": dcg / idcg if idcg else 0.0}


# ---------- retrievers ----------

def opac_rank(query: str, books: list[dict]) -> list[int]:
    q = set(content_tokens(query))
    scored = []
    for b in books:
        field = set(tokens(b["title"] + " " + b["author"]))
        score = len(q & field)
        if score:
            scored.append((-score, b["title"].lower(), b["id"]))
    scored.sort()
    return [i for _, _, i in scored]


class BM25:
    def __init__(self, docs: list[list[str]], k1: float = 1.5, b: float = 0.75):
        self.docs, self.k1, self.b = docs, k1, b
        self.avgdl = sum(len(d) for d in docs) / len(docs)
        df = defaultdict(int)
        for d in docs:
            for t in set(d):
                df[t] += 1
        n = len(docs)
        self.idf = {t: math.log(1 + (n - c + 0.5) / (c + 0.5)) for t, c in df.items()}

    def scores(self, query: list[str]) -> np.ndarray:
        out = np.zeros(len(self.docs))
        for i, d in enumerate(self.docs):
            tf = defaultdict(int)
            for t in d:
                tf[t] += 1
            for t in query:
                if t in tf:
                    f = tf[t]
                    out[i] += self.idf[t] * f * (self.k1 + 1) / (f + self.k1 * (1 - self.b + self.b * len(d) / self.avgdl))
        return out


def embed(model: str, texts: list[str], batch: int = 16) -> np.ndarray:
    vecs = []
    for i in range(0, len(texts), batch):
        vecs += client.embed(model=model, input=texts[i:i + batch]).embeddings
    arr = np.array(vecs, dtype=np.float32)
    return arr / np.linalg.norm(arr, axis=1, keepdims=True)


def main():
    books = load_books()
    ids = [b["id"] for b in books]
    print(f"Catalog: {len(books)} books")

    with GOLDEN.open(encoding="utf-8-sig") as f:
        golden = list(csv.DictReader(f))
    queries = [(int(g["id"]), g["query"], {int(x) for x in g["relevant_ids"].split(";") if x.strip()}) for g in golden]

    # Document / query vectors
    nomic_docs = embed("nomic-embed-text", [f"search_document: {b['card']}" for b in books])
    mxbai_docs = embed("mxbai-embed-large", [b["card"] for b in books])
    mx_prefix = "Represent this sentence for searching relevant passages: "
    bm25 = BM25([tokens(b["card"]) for b in books])

    results = defaultdict(list)   # config -> list of per-query metric dicts
    rows = []
    top1 = {"answerable": [], "no_answer": []}

    for qid, query, relevant in queries:
        nq = embed("nomic-embed-text", [f"search_query: {query}"])[0]
        mq = embed("mxbai-embed-large", [mx_prefix + query])[0]

        nomic_dist = 1 - nomic_docs @ nq
        nomic_rank = [ids[i] for i in np.argsort(nomic_dist)]
        mxbai_rank = [ids[i] for i in np.argsort(-(mxbai_docs @ mq))]
        bm_scores = bm25.scores(content_tokens(query))
        bm_rank = [ids[i] for i in np.argsort(-bm_scores, kind="stable") if bm_scores[i] > 0]

        # Reciprocal Rank Fusion of BM25 + nomic (k = 60)
        fused = defaultdict(float)
        for rank_list in (bm_rank, nomic_rank):
            for pos, bid in enumerate(rank_list):
                fused[bid] += 1 / (60 + pos + 1)
        rrf_rank = [bid for bid, _ in sorted(fused.items(), key=lambda x: -x[1])]

        top1["answerable" if relevant else "no_answer"].append(float(nomic_dist.min()))
        if not relevant:
            continue   # no-answer questions cannot be scored with P/R; they test the chat reply instead

        configs = {
            "A_OPAC_keyword_title_author": opac_rank(query, books),
            "B_BM25_book_card": bm_rank,
            "C_dense_mxbai-embed-large": mxbai_rank,
            "D_dense_nomic-embed-text (LIBRARIA)": nomic_rank,
            "E_hybrid_BM25+nomic_RRF": rrf_rank,
        }
        for name, ranked in configs.items():
            m = metrics(ranked, relevant)
            results[name].append(m)
            rows.append({"query_id": qid, "query": query, "config": name, **{k: round(v, 4) for k, v in m.items()},
                         "top5_ids": ";".join(map(str, ranked[:K]))})

    summary = {}
    for name, ms in results.items():
        n = len(ms)
        summary[name] = {k: round(sum(m[k] for m in ms) / n, 3) for k in ("p", "r", "f1", "rr", "ndcg", "hit")}
        summary[name]["hits"] = int(sum(m["hit"] for m in ms))
        summary[name]["n"] = n

    def stats(values):
        return {"n": len(values), "mean": round(float(np.mean(values)), 3), "min": round(min(values), 3),
                "max": round(max(values), 3)} if values else {"n": 0}

    summary["nomic_top1_cosine_distance"] = {k: stats(v) for k, v in top1.items()}

    with OUT_CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=rows[0].keys())
        w.writeheader()
        w.writerows(rows)
    OUT_JSON.write_text(json.dumps(summary, indent=2), encoding="utf-8")

    print(f"\n{'Configuration':42} {'P@5':>6} {'R@5':>6} {'F1@5':>6} {'MRR':>6} {'NDCG@5':>7} {'Hit':>9}")
    for name, s in summary.items():
        if name.startswith("nomic_top1"):
            continue
        print(f"{name:42} {s['p']:6.3f} {s['r']:6.3f} {s['f1']:6.3f} {s['rr']:6.3f} {s['ndcg']:7.3f} {s['hits']:>4}/{s['n']}")
    print("\nTop-1 cosine distance (nomic):", json.dumps(summary["nomic_top1_cosine_distance"]))
    print(f"\nSaved {OUT_CSV} and {OUT_JSON}")


if __name__ == "__main__":
    main()
