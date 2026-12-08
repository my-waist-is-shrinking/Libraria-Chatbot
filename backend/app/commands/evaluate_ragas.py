import sys
import types
import langchain_community.llms

# Compatibility shim: ragas 0.4.3 imports removed VertexAI classes from langchain_community 1.x
vertexai_stub = types.ModuleType("langchain_community.chat_models.vertexai")
vertexai_stub.ChatVertexAI = type("ChatVertexAI", (), {})
sys.modules["langchain_community.chat_models.vertexai"] = vertexai_stub
langchain_community.llms.VertexAI = type("VertexAI", (), {})

"""Evaluate Libraria's chatbot answers using RAGAS and Google Gemini.

Run from the backend folder:
    python -m app.commands.evaluate_ragas
"""

import csv
from pathlib import Path

from datasets import Dataset
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_ollama import OllamaEmbeddings
from ragas import RunConfig, evaluate
from ragas.embeddings import LangchainEmbeddingsWrapper
from ragas.llms import LangchainLLMWrapper
from ragas.metrics import (
    answer_relevancy,
    context_precision,
    context_recall,
    faithfulness,
)

from app.core.config import settings
from app.db.models import Book
from app.db.session import SessionLocal
from app.services import chat as chat_service
from app.services.book import book_to_text

GOLDEN_FILE = Path("evaluation/golden_dataset_v2.csv")
RESULTS_FILE = Path("evaluation/ragas_results.csv")


def parse_ids(text: str) -> list[int]:
    """Turn '16;142;145' into [16, 142, 145]. Empty text -> []."""
    return [int(x) for x in text.split(";") if x.strip()]


def build_ground_truth(db, relevant_ids: list[int]) -> str:
    """Auto-generate the ground_truth reference from the answer-key books in the DB."""
    if not relevant_ids:
        return (
            "The CCS library catalog does not have any matching books on this topic."
        )

    books = db.query(Book).filter(Book.id.in_(relevant_ids)).all()
    book_descriptions = [book_to_text(b) for b in books]
    return "Relevant CCS library books:\n\n" + "\n\n".join(book_descriptions)


def main():
    db = SessionLocal()
    try:
        # 1. Read the golden dataset
        with GOLDEN_FILE.open(encoding="utf-8-sig") as f:
            questions = list(csv.DictReader(f))

        print(f"Running Libraria chatbot on {len(questions)} questions...\n")

        data = []
        for q in questions:
            query = q["query"]
            relevant_ids = parse_ids(q["relevant_ids"])

            # 2. Run Libraria's actual RAG pipeline (retrieve + generate)
            reply, retrieved_books = chat_service.answer(db, message=query, history=[])

            # Format retrieved books into list[str] contexts for RAGAS
            contexts = [book_to_text(b) for b in retrieved_books]

            # Build ground truth string from the relevant_ids in golden_dataset.csv
            ground_truth = build_ground_truth(db, relevant_ids)

            print(f"[{q['id']:>2}] Answered: {query}")
            data.append({
                "question": query,
                "answer": reply,
                "contexts": contexts,
                "ground_truth": ground_truth,
            })

        # 3. Format into a RAGAS-compatible Dataset
        dataset = Dataset.from_dict({
            "question": [d["question"] for d in data],
            "answer": [d["answer"] for d in data],
            "contexts": [d["contexts"] for d in data],
            "ground_truth": [d["ground_truth"] for d in data],
        })

        # Close DB right here so it doesn't time out while RAGAS evaluates
        try:
            db.close()
        except Exception:
            pass

        # 4. Use Gemini as the Judge LLM
        print("\n>>> RAGAS JUDGE: Google Gemini (gemini-3.1-flash-lite)")
        judge_llm = LangchainLLMWrapper(
            ChatGoogleGenerativeAI(
                model="gemini-3.1-flash-lite",
                google_api_key=settings.gemini_api_key,
                temperature=0,
            )
        )
        answer_relevancy.strictness = 1
        run_config = RunConfig(max_workers=2, timeout=120, max_retries=2)

        ollama_embeddings = LangchainEmbeddingsWrapper(
            OllamaEmbeddings(
                model=settings.embed_model,
                base_url=settings.ollama_url,
            )
        )

        print("\nEvaluating with RAGAS metrics...")
        result = evaluate(
            dataset=dataset,
            metrics=[
                faithfulness,
                answer_relevancy,
                context_precision,
                context_recall,
            ],
            llm=judge_llm,
            embeddings=ollama_embeddings,
            run_config=run_config,
        )

        # 5. Print summary and save per-question results to CSV
        print("\n========== RAGAS OVERALL SCORES ==========")
        print(result)

        df = result.to_pandas()
        df.to_csv(RESULTS_FILE, index=False, encoding="utf-8")
        print(f"\nDetailed per-question scores saved to {RESULTS_FILE}")

    finally:
        try:
            db.close()
        except Exception:
            pass


if __name__ == "__main__":
    main()