# DataAnalysis/cleaning.py
import pandas as pd


def clean_data(path: str) -> pd.DataFrame:
    """
    Load and clean the raw social media / mental health dataset.

    Steps:
      1. Read the CSV file from the given path.
      2. Drop all rows that contain at least one missing value.
      3. Parse the 'date' column to datetime (if present) and remove invalid dates.
      4. Normalise string values in key categorical columns
         ('gender', 'platform', 'mental_state') by stripping whitespace.
      5. Drop the 'person_name' column if it exists, since it is not needed
         for the analysis and could be considered sensitive.

    Parameters
    ----------
    path : str
        File system path to the CSV dataset.

    Returns
    -------
    pd.DataFrame
        A cleaned pandas DataFrame ready for further processing.
    """
    # 1. Read the raw CSV file into a DataFrame
    df = pd.read_csv(path)

    # 2. Remove all rows with at least one missing value
    df = df.dropna()

    # 3. Parse the 'date' column (if it exists) to proper datetime
    if "date" in df.columns:
        df["date"] = pd.to_datetime(
            df["date"],
            errors="coerce",  # invalid dates become NaT
            infer_datetime_format=True,
        )
        # Drop rows where 'date' could not be parsed (NaT)
        df = df.dropna(subset=["date"])

    # 4. Normalise strings in the main categorical columns
    #    (remove leading/trailing spaces to avoid duplicate categories)
    for col in ["gender", "platform", "mental_state"]:
        if col in df.columns:
            df[col] = df[col].astype(str).str.strip()

    # 5. Drop the 'person_name' column if present
    #    (not needed for analysis, better to remove potential identifiers)
    if "person_name" in df.columns:
        df = df.drop(columns=["person_name"])

    return df
