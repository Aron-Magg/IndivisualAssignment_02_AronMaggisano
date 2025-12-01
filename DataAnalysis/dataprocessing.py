# DataAnalysis/dataprocessing.py
import pandas as pd


def build_stress_by_age_group(df: pd.DataFrame) -> pd.DataFrame:
    """
    Create age bands and compute, for each band, the percentage of people
    whose mental_state == 'Stressed'.

    Parameters
    ----------
    df : pd.DataFrame
        Cleaned DataFrame containing at least the columns 'age' and
        'mental_state'.

    Returns
    -------
    pd.DataFrame
        A DataFrame with two columns:
          - 'age_group': categorical age band (e.g. '18–24')
          - 'stress_percentage': float, percentage of 'Stressed' people
            within that band.
    """
    df = df.copy()

    # Define age bands (in years) and their labels
    bins = [0, 17, 24, 34, 44, 54, 120]
    labels = ["≤17", "18–24", "25–34", "35–44", "45–54", "55+"]

    # Assign each row to an age_group based on 'age'
    df["age_group"] = pd.cut(df["age"], bins=bins, labels=labels, right=True)

    # Group by age_group
    grouped = df.groupby("age_group", observed=True)

    # Total number of people in each age group
    total = grouped.size()

    # Number of 'Stressed' people in each age group
    stressed = grouped.apply(lambda g: (g["mental_state"] == "Stressed").sum())

    # Compute percentage of stressed people in each age group
    stress_percentage = (stressed / total * 100).round(1)

    # Turn the Series into a DataFrame and drop possible NaN age_group rows
    result = stress_percentage.reset_index(name="stress_percentage").dropna(
        subset=["age_group"]
    )

    return result


def build_stress_by_social_time(df: pd.DataFrame) -> pd.DataFrame:
    """
    Create daily social media time bands (in minutes per day) and compute,
    for each band, the percentage of people whose mental_state == 'Stressed'.

    Parameters
    ----------
    df : pd.DataFrame
        Cleaned DataFrame containing at least the columns
        'social_media_time_min' and 'mental_state'.

    Returns
    -------
    pd.DataFrame
        A DataFrame with:
          - 'social_time_group': usage band (e.g. '1–2h')
          - 'stress_percentage': float, percentage of 'Stressed' people
            in that band.
    """
    df = df.copy()

    # Define daily social media time bands (in minutes)
    # 0–59, 60–119, 120–179, 180–239, 240+
    bins = [0, 60, 120, 180, 240, float("inf")]
    labels = ["<1h", "1–2h", "2–3h", "3–4h", "4h+"]

    # Assign each row to a social_time_group based on 'social_media_time_min'
    df["social_time_group"] = pd.cut(
        df["social_media_time_min"],
        bins=bins,
        labels=labels,
        right=False,  # intervals are [0,60), [60,120), ...
    )

    grouped = df.groupby("social_time_group", observed=True)

    # Total number of people in each social-time band
    total = grouped.size()

    # Number of 'Stressed' people in each band
    stressed = grouped.apply(lambda g: (g["mental_state"] == "Stressed").sum())

    # Compute percentage of stressed people in each band
    stress_percentage = (stressed / total * 100).round(1)

    # Turn the Series into a DataFrame and drop possible NaN band rows
    result = stress_percentage.reset_index(name="stress_percentage").dropna(
        subset=["social_time_group"]
    )

    return result


def data_processing(df: pd.DataFrame):
    """
    Build the aggregated tables used by the three visualisations:

      - mental_state_counts:
          counts of people by mental state
          (Chart 1 – pie chart: overall mental state distribution)

      - stress_by_age_group:
          percentage of 'Stressed' people by age band
          (Chart 2 – bar chart: stress by age group)

      - stress_by_social_time:
          percentage of 'Stressed' people by daily social media time band
          (Chart 3 – bar chart: stress by time on social media)

    Parameters
    ----------
    df : pd.DataFrame
        Cleaned DataFrame with at least 'mental_state', 'age' and
        'social_media_time_min'.

    Returns
    -------
    tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]
        (mental_state_counts, stress_by_age_group, stress_by_social_time)
    """
    if "mental_state" in df.columns:
        print("Unique values in 'mental_state' column:")
        print(df["mental_state"].unique())
    else:
        print("'mental_state' column not found in the dataset.")

    # Chart 1: count of people by mental state
    mental_state_counts = df.groupby("mental_state").size().reset_index(name="count")

    # Chart 2: % of 'Stressed' people by age group
    stress_by_age_group = build_stress_by_age_group(df)

    # Chart 3: % of 'Stressed' people by social media time band
    stress_by_social_time = build_stress_by_social_time(df)

    return mental_state_counts, stress_by_age_group, stress_by_social_time
