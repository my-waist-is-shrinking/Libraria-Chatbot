"""Analyze BSCS_Holdings_Cleaned.csv and print summary statistics."""

from pathlib import Path
import pandas as pd


def classify_format(call_number: object) -> str:
    """Categorize a holding's format from its CALL NUMBER."""
    if pd.isna(call_number) or not str(call_number).strip():
        return "Unspecified"
    text = str(call_number).strip()
    if text.lower().startswith("e-book"):
        return "E-Book"
    if text.lower().startswith("ref"):
        return "Reference (Print)"
    if text.lower().startswith("fil"):
        return "Filipiniana (Print)"
    return "General / Other Print"


def main() -> None:
    csv_path = Path(__file__).resolve().parent / "BSCS_Holdings_Cleaned.csv"
    df = pd.read_csv(csv_path)

    print(f"Dataset: {csv_path.name}")
    print(f"Total holdings (rows): {len(df)}")
    print(f"Unique titles: {df['TITLE'].nunique(dropna=True)}")
    print(f"Unique authors: {df['AUTHOR'].nunique(dropna=True)}")
    print(f"Unique publishers: {df['PUBLISHER'].nunique(dropna=True)}")
    print(f"Unique subjects: {df['PROFESSIONAL SUBJECTS'].nunique(dropna=True)}")

    print("\n--- Missing Values per Column ---")
    print(df.isna().sum().to_string())

    print("\n--- Holdings by Format ---")
    formats = df["CALL NUMBER"].apply(classify_format).value_counts()
    print(formats.to_string())

    print("\n--- Holdings per Professional Subject ---")
    subjects = df["PROFESSIONAL SUBJECTS"].value_counts()
    print(subjects.to_string())

    print("\n--- Top 10 Publishers ---")
    print(df["PUBLISHER"].value_counts().head(10).to_string())

    print("\n--- Top 10 Authors ---")
    print(df["AUTHOR"].value_counts().head(10).to_string())


if __name__ == "__main__":
    main()
