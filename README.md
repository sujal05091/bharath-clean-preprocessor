# 🇮🇳 BharatClean Preprocessor

> **The first AI-driven data preprocessing platform specifically built for standardizing, cleaning, and validating Indian datasets.**

Indian datasets suffer from highly localized, inconsistent formatting patterns such as Lakh/Crore number systems, city name variations (e.g., BLR/Bangalore/Bengaluru), mixed regional date formats, invalid pin-code-to-state mappings, and duplicate entities. **BharatClean** automatically identifies these anomalies, applies intelligent cleaning pipelines, and standardizes data to improve machine learning readiness and analytical accuracy.

---

## ✨ Key Features

* **💰 Amount Normalization**: Seamlessly normalizes Indian financial formatting systems (e.g., `1.5L` ➔ `150000`, `2Cr` ➔ `20000000`, `50K` ➔ `50000`).
* **🌆 City & State Standardization**: Automatically maps city abbreviations, aliases, and historical names (e.g., `BLR` / `Bangalore` ➔ `Bengaluru`, `Bombay` ➔ `Mumbai`).
* **📍 Pincode-State Validation**: Validates 6-digit Indian PIN codes against standard GIS mapping to detect incorrect state associations.
* **🧠 Entity Resolution & Deduplication**: Employs fuzzy matching and machine learning suggestions to resolve multi-spelled names and duplicate rows.
* **📊 Visual Before-vs-After Dashboard**: Features an interactive quality scoring index, missing value heatmaps, and error breakdowns before downloading the cleaned CSV.

---

## 🛠️ Architecture & Tech Stack

BharatClean is structured as a full-stack monorepo:

### 1. Data Cleaning Engine (`/`)
* **`BharatClean_Engine.ipynb`**: The core data science and engineering prototype detailing the preprocessing algorithms, regex normalization, and validation rules.

### 2. Backend API Server (`/backend`)
* Built with **FastAPI** (Python 3.10+).
* Handles file uploads, runs cleaning pipelines asynchronously via **Pandas**, and implements validation logic.
* Preconfigured for remote cloud operations (such as Databricks Unity Catalog Volumes).

### 3. Web Dashboard (`/frontend`)
* Built with **React** & **Vite**.
* Styled with beautiful custom modern styles, responsive layouts, glassmorphism elements, and high-performance interactive states.
* Interactive file upload, live visual previews of before/after tabular differences, and a summary breakdown.

---

## 📂 Project Structure

```bash
bharath-clean-web/
├── BharatClean_Engine.ipynb   # Core prototype & validation notebook
├── base.md                    # Backend system documentation
├── prd.md                     # Product Requirement Document
├── mock_data.csv              # Test dataset containing Indian anomalies
├── backend/                   # Python FastAPI Backend
│   ├── api.py                 # Main FastAPI endpoints
│   ├── cleaning.py            # Pandas cleaning engine implementations
│   ├── databricks_client.py   # Databricks Unity Catalog connector
│   └── ...
└── frontend/                  # React + Vite Frontend
    ├── src/                   # React Components and Pages
    ├── package.json           # Frontend package config
    └── ...
```

---

## 🚀 Getting Started

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install fastapi uvicorn pandas numpy python-multipart pydantic openpyxl
   ```
4. Run the API server:
   ```bash
   uvicorn api:app --reload --port 8000
   ```
   *The interactive docs will be available at `http://localhost:8000/docs`.*

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Launch the development server:
   ```bash
   npm run dev
   ```
   *Open `http://localhost:5173` in your browser.*

---

## 📈 Success Metrics & Future Scope
* **Standardization**: Elevate data quality score to >98% automatically.
* **ML Readiness**: Minimize format errors to 0% prior to pipeline ingestion.
* **Next Steps**: Multi-lingual data ingestion, automated schema suggestion, and native Databricks Lakehouse pipelines.
