import os
import tempfile
import pandas as pd
import json
import time
from fastapi import FastAPI, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from dotenv import load_dotenv

from databricks_client import DatabricksClient

# Explicitly load .env
env_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path=env_path)

print(f"--- BHARATCLEAN STARTUP (UC VOLUMES MODE) ---")
print(f"Workspace: {os.getenv('DATABRICKS_URL')}")
print(f"---------------------------------------------")

app = FastAPI(title="BharatClean Databricks Edition")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Init client
db_url = os.getenv("DATABRICKS_URL")
# Databricks Config
DATABRICKS_URL = os.getenv("DATABRICKS_URL")
DATABRICKS_TOKEN = os.getenv("DATABRICKS_TOKEN")
JOB_ID = os.getenv("DATABRICKS_JOB_ID")

client = DatabricksClient(DATABRICKS_URL, DATABRICKS_TOKEN) if DATABRICKS_URL and DATABRICKS_TOKEN else None

# BRIDGING PATHS
VOLUME_INPUT = "/Volumes/workspace/default/bharatclean_data/input.csv"
BRIDGE_OUTPUT = "/FileStore/bharatclean/cleaned_output.csv" # The public bridge
CLEANED_PATH = os.path.join(tempfile.gettempdir(), "cleaned_results.csv")
UPLOAD_PATH = os.path.join(tempfile.gettempdir(), "uploaded_dataset.csv")

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    print(f"DEBUG: Processing upload for {file.filename}")
    try:
        content = await file.read()
        with open(UPLOAD_PATH, "wb") as f:
            f.write(content)
            
        try:
            df = pd.read_csv(UPLOAD_PATH, on_bad_lines='skip')
        except UnicodeDecodeError:
            df = pd.read_csv(UPLOAD_PATH, encoding='latin1', on_bad_lines='skip')
            
        preview = df.head(10).fillna("").to_dict(orient="records")
        
        # Stage in Volume
        if client:
            print(f"Staging to Unity Catalog Volume: {VOLUME_INPUT}")
            client.upload_to_volume(UPLOAD_PATH, VOLUME_INPUT)
        
        return {
            "status": "success",
            "message": "File staged in Unity Catalog",
            "columns": list(df.columns),
            "preview": preview,
            "totalRows": len(df),
            "volume_path": VOLUME_INPUT
        }
    except Exception as e:
        print(f"UPLOAD ERROR: {e}")
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.post("/process")
def trigger_process():
    if not client: return JSONResponse(status_code=500, content={"error": "Not configured"})
    try:
        run_id = client.run_job(int(JOB_ID), {
            "input_path": VOLUME_INPUT
        })
        # Try to get the run URL so user can click it
        run_info = client.get_run_info(run_id)
        return {
            "status": "success", 
            "run_id": run_id, 
            "run_page_url": run_info.get("run_page_url")
        }
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.get("/status/{run_id}")
def check_status(run_id: str):
    if not client: return JSONResponse(status_code=500, content={"error": "Not configured"})
    try:
        status = client.get_run_status(run_id)
        
        if status["life_cycle_state"] == "TERMINATED":
            try:
                print(f"Retrieving data from notebook output (No Filesystem)...")
                csv_data = client.get_run_output(run_id)
                if csv_data:
                    from io import StringIO
                    df = pd.read_csv(StringIO(csv_data))
                    print("✅ Zero-Filesystem Success! Data captured from output pipe.")
                    return {
                        "life_cycle_state": "TERMINATED",
                        "result_state": "SUCCESS",
                        "insights": {"totalRows": len(df), "dataQualityScore": 100},
                        "cleanPreview": df.head(10).fillna("").to_dict(orient="records")
                    }
            except Exception as pipe_err:
                print(f"Pipe retrieval failed: {pipe_err}")

            # If we reach here, it really failed and we couldn't find a file
            return {
                "life_cycle_state": "TERMINATED",
                "result_state": "FAILED",
                "message": status.get("state_message", "Processing failed. No data found in volume.")
            }
        return status
    except Exception as e:
        print(f"STATUS ERROR: {e}")
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.get("/download")
def download_cleaned():
    if os.path.exists(CLEANED_PATH):
        return FileResponse(path=CLEANED_PATH, filename="cleaned_data.csv")
    return JSONResponse(status_code=404, content={"error": "Not ready"})

@app.get("/")
def read_root(): return {"message": "BharatClean UC-Volumes API Online"}
