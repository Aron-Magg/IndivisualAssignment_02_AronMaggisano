from flask import Flask, jsonify, render_template

from DataAnalysis.cleaning import clean_data
from DataAnalysis.dataprocessing import data_processing

# Path to the raw CSV dataset
DATA_PATH = "Dataset/mental_health_social_media_dataset.csv"

# Flask application instance
app = Flask(__name__, static_folder="static", template_folder="templates")

# -------------------------------------------------------------------
# Global variables used to share pre-computed data with the frontend
# -------------------------------------------------------------------
mental_state_counts_records = []  # Data for pie chart (overall mental states)
stress_by_age_records = []  # Data for bar chart (stress by age group)
stress_by_social_time_records = []  # Data for bar chart (stress by social media time)


# -------------------------------------------------------------------
# Routes for HTML page and JSON APIs
# -------------------------------------------------------------------
@app.route("/")
def index():
    """
    Render the main HTML page (the data story) from templates/index.html.
    """
    return render_template("index.html")


@app.route("/api/mental-state-counts")
def api_mental_state_counts():
    """
    Return the counts of people by mental_state as JSON.

    Example of returned structure:
    [
        {"mental_state": "Healthy", "count": 1200},
        {"mental_state": "At_Risk", "count": 800},
        {"mental_state": "Stressed", "count": 3000}
    ]
    """
    return jsonify(mental_state_counts_records)


@app.route("/api/stress-by-age-group")
def api_stress_by_age_group():
    """
    Return the percentage of 'Stressed' people by age_group as JSON.

    Example:
    [
        {"age_group": "≤17", "stress_percentage": 42.3},
        {"age_group": "18–24", "stress_percentage": 51.0},
        ...
    ]
    """
    return jsonify(stress_by_age_records)


@app.route("/api/stress-by-social-time")
def api_stress_by_social_time():
    """
    Return the percentage of 'Stressed' people by social_time_group as JSON.

    Example:
    [
        {"social_time_group": "<1h", "stress_percentage": 25.0},
        {"social_time_group": "1–2h", "stress_percentage": 33.7},
        ...
    ]
    """
    return jsonify(stress_by_social_time_records)


# -------------------------------------------------------------------
# Main entry point: data pipeline + Flask app
# -------------------------------------------------------------------
def main() -> None:
    """
    Orchestrate the data cleaning, processing,
    and start the Flask development server.
    """
    global \
        mental_state_counts_records, \
        stress_by_age_records, \
        stress_by_social_time_records

    # 1. Clean the raw dataset --------------------------------------
    print("Step 1: Cleaning data...")
    df = clean_data(DATA_PATH)

    print("Dataset info after cleaning:")
    # df.info() prints to stdout details about columns, dtypes and non-null counts
    print(df.info())

    # 2. Process data to build the aggregations used in the charts --
    print("Step 2: Processing data...")
    (
        mental_state_counts,
        stress_by_age_group,
        stress_by_social_time,
    ) = data_processing(df)

    # Convert DataFrames to plain Python lists of dicts so they can be
    # directly returned as JSON in the API routes.
    mental_state_counts_records = mental_state_counts.to_dict(orient="records")
    stress_by_age_records = stress_by_age_group.to_dict(orient="records")
    stress_by_social_time_records = stress_by_social_time.to_dict(orient="records")

    # 3. Start the Flask development server -------------------------
    print("Process completed successfully.")
    print("Server available at http://127.0.0.1:5000")

    # debug=True is handy during development; in production it should be disabled.
    app.run(debug=True)


if __name__ == "__main__":
    main()
