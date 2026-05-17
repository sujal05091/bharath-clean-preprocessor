Build a full-stack production-ready web application called **BharatClean**.

### Core Idea:

This app allows users to upload Indian datasets (CSV), automatically cleans and preprocesses the data using AI-driven rules, shows insights, and allows downloading the cleaned dataset.

---

### Tech Stack:

* Frontend: React + Tailwind CSS (modern UI, dark theme, dashboard style)
* Backend: FastAPI (Python)
* Data Processing: PySpark (simulate Databricks logic)
* File Handling: Local storage (for hackathon)

---

### Features:

#### 1. Upload Dataset

* Drag-and-drop file upload (CSV)
* Show file preview (first 10 rows)

#### 2. Data Processing Engine

* Clean Indian-specific formats:

  * Amounts (1.5L, 75k → numeric)
  * Cities (Bangalore → Bengaluru, BLR → Bengaluru)
  * Dates (multiple formats → YYYY-MM-DD)
* Validate:

  * Pincode vs State mismatch
* Detect:

  * Missing values
  * Duplicate names (basic fuzzy matching)

#### 3. Insights Dashboard

* Show:

  * Total rows
  * Missing values per column
  * Data Quality Score (%)
  * Error breakdown

#### 4. AI Features

* Name deduplication (show clusters)
* ML model suggestion based on dataset type

#### 5. Results Page

* Show cleaned dataset (table)
* Highlight changes (before vs after)
* Download cleaned CSV

---

### UI Requirements:

* Clean modern dashboard UI
* Sidebar navigation
* Pages:

  * Upload Page
  * Dashboard (Insights)
  * Results Page
* Use cards, charts, and tables
* Dark theme preferred

---

### Backend Requirements:

* API endpoints:

  * POST /upload
  * POST /process
  * GET /download
* Modular code:

  * cleaning.py
  * insights.py
  * api.py

---

### Additional:

* Handle errors gracefully
* Show loading spinner during processing
* Keep code clean and well-structured

---

### Goal:

This is a hackathon-level project but should look like a startup product.

Generate full working code for frontend and backend.
