# Screens, Sleep and Stress  
_A Data Story on Social Media and Mental Health_

**Author:** Aron Maggisano  
**Course:** C-D3202E – Data Visualization  
**Years:** 2025/26  
**Date:** 2025-12-01

---

## 0. Project overview

This project started with a simple, very human question:

> **“If so many of us say we feel stressed, why do we still spend so much time on social media?”**

In conversations with classmates, friends and people I know, I often hear the same pattern:  
“I’m exhausted”, “I’m stressed all the time”, “I can’t sleep well” – and, in the same breath,  
“I scroll Instagram or TikTok every night before bed”.

These anecdotes are familiar, but they are also fuzzy: they give us impressions, not evidence.

This project turns those hallway conversations into a small, visual data story. Using a synthetic
dataset of around 5,000 people collected in 2024, it explores how **screen time**,  
**social media use** and **age** are related to perceived **stress** and mental state.

The web page served at the root (`/`) shows three interactive D3 charts:

1. **Overall mental state distribution** (pie chart)  
2. **Stress by age group** (bar chart)  
3. **Stress by time spent on social media** (bar chart)

The recommended way to run the project is via the **`uv`** Python package manager, so that the
environment is reproducible on all operating systems.

---

## 1. Project structure

The repository is organised so that data processing, the web application and static assets are
clearly separated:

```text
.
├── DataAnalysis
│   ├── __init__.py
│   ├── __pycache__
│   │   ├── __init__.cpython-311.pyc
│   │   ├── cleaning.cpython-311.pyc
│   │   └── dataprocessing.cpython-311.pyc
│   ├── cleaning.py
│   └── dataprocessing.py
├── Dataset
│   ├── info.txt
│   └── mental_health_social_media_dataset.csv
├── README.md
├── main.py
├── pyproject.toml
├── static
│   └── js
│       └── main.js
├── templates
│   └── index.html
├── uv.lock
└── report.pdf   (optional – printed/exported version of the HTML data story)
```

* `DataAnalysis/cleaning.py` and `DataAnalysis/dataprocessing.py` handle data cleaning
  and aggregation.
* `main.py` loads the dataset, prepares the data, and starts the Flask server.
* `templates/index.html` contains the narrative and the HTML structure of the data story.
* `static/js/main.js` contains the D3.js code that draws the charts in the browser.

---

## 2. Requirements and recommended workflow

The project is shipped **without a pre-created virtual environment** but with a
`pyproject.toml` and a `uv.lock` file. The idea is that **`uv`** will create and manage the
environment for you in a reproducible way.

### 2.1 Prerequisites

* Python installed on your system (**3.10+** recommended)
* An internet connection for the first `uv sync` (to download dependencies)
* Git (optional, if you clone the project from a remote repository)

---

## 3. Running the project with `uv`

> 💡 **Recommendation:**
> Run the project locally with `uv` and open it in your browser.
> This is the best way to explore the **interactive D3 charts** (tooltips on hover, etc.),
> instead of just looking at static screenshots or a PDF export.

### 3.1 macOS / Linux

1. **Install `uv`**

   Open a terminal and run:

   ```bash
   curl -LsSf https://astral.sh/uv/install.sh | sh
   ```

2. **Get the project and go to the folder**

   Clone or download the repository, then:

   ```bash
   cd /path/to/IndivisualAssignment_02_AronMaggisano
   ```

3. **Create the environment and install dependencies**

   `uv` will read `pyproject.toml` and `uv.lock` and create a virtual environment
   with the exact dependencies:

   ```bash
   uv sync
   ```

4. **Run the application**

   Once the sync is complete, start the Flask server with:

   ```bash
   uv run python main.py
   ```

   This uses the environment managed by `uv` without you having to activate it manually.

5. **Open the data story in your browser**

   Visit:

   ```text
   http://127.0.0.1:5000
   ```

   You should see the full narrative and the interactive D3 visualisations.

---

### 3.2 Windows (PowerShell)

1. **Install `uv`**

   Open **PowerShell** and run:

   ```powershell
   irm https://astral.sh/uv/install.ps1 | iex
   ```

2. **Get the project and go to the folder**

   Clone or download the repository, then:

   ```powershell
   cd C:\path\to\IndivisualAssignment_02_AronMaggisano
   ```

3. **Create the environment and install dependencies**

   As on Linux/macOS, `uv` will create and manage a virtual environment
   based on `pyproject.toml` and `uv.lock`:

   ```powershell
   uv sync
   ```

4. **Run the application**

   Start the Flask server with:

   ```powershell
   uv run python main.py
   ```

5. **Open the data story in your browser**

   Visit:

   ```text
   http://127.0.0.1:5000
   ```

---

### 3.3 Running it again later

After the first `uv sync`, you usually only need:

```bash
uv run python main.py
```

(`main.py` will reuse the existing environment and installed packages.)

---

## 4. Dataset

The project uses the Kaggle dataset:

* **Title:** Social Media Dataset
* **Author:** Tauheed Khan (Kaggle user: `tauheedkhan123`)
* **Platform:** Kaggle – Datasets section
* **File used:** `mental_health_social_media_dataset.csv`
* **Link:**
  [https://www.kaggle.com/datasets/tauheedkhan123/social-media-dataset](https://www.kaggle.com/datasets/tauheedkhan123/social-media-dataset)

The dataset contains responses dated in **2024**, and after cleaning the project uses
about **5,000 records** and **~15 variables**. The most important variables for the current
visualisations are:

* `daily_screen_time_min`, `social_media_time_min`
* `sleep_hours`, `physical_activity_min`
* `anxiety_level`, `stress_level`, `mood_level`
* `mental_state` (Healthy, At_Risk, Stressed)
* `age`, `gender`, `platform`

More details on preprocessing and grouping (e.g. `age_group`, `social_time_group`) are available
in:

* `Dataset/info.txt`
* comments inside `DataAnalysis/cleaning.py` and `DataAnalysis/dataprocessing.py`
* the narrative sections of `templates/index.html`.

---

## 5. Exporting to PDF

If you need a **PDF version** of the story (e.g. for submission):

1. Run the project with `uv` as described above.
2. Open `http://127.0.0.1:5000` in your browser.
3. Use the browser’s **Print → Save as PDF** (or equivalent) so that the page is captured
   *after* the D3 charts have been rendered.

This approach preserves both the narrative text and the static view of the three charts in the
exported PDF.
