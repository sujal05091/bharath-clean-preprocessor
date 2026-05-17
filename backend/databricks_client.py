import os
import requests
import base64
import json
import time
from typing import Optional, Dict, Any

class DatabricksClient:
    def __init__(self, workspace_url: str, token: str):
        self.base_url = workspace_url.rstrip("/")
        self.headers = {"Authorization": f"Bearer {token}"}

    def test_connection(self):
        url = f"{self.base_url}/api/2.1/clusters/list"
        return requests.get(url, headers=self.headers)

    def upload_to_volume(self, local_path: str, remote_path: str):
        """
        Uploads a file to a Unity Catalog Volume.
        Path should look like: /Volumes/workspace/default/bharatclean_data/input.csv
        """
        # The API endpoint for Volumes starts with /api/2.0/fs/files
        url = f"{self.base_url}/api/2.0/fs/files{remote_path}"
        
        with open(local_path, "rb") as f:
            # Note: This is a binary PUT request, not JSON
            response = requests.put(
                url, 
                headers=self.headers, 
                data=f,
                params={"overwrite": "true"}
            )
        response.raise_for_status()
        return remote_path

    def run_job(self, job_id: int, notebook_params: Dict[str, str]) -> str:
        run_url = f"{self.base_url}/api/2.1/jobs/run-now"
        payload = {
            "job_id": job_id,
            "notebook_params": notebook_params
        }
        response = requests.post(run_url, headers=self.headers, json=payload)
        response.raise_for_status()
        return str(response.json()["run_id"])

    def get_run_info(self, run_id: str) -> Dict[str, Any]:
        """
        Retrieves full details of a run, including the run_page_url.
        """
        status_url = f"{self.base_url}/api/2.1/jobs/runs/get?run_id={run_id}"
        response = requests.get(status_url, headers=self.headers)
        response.raise_for_status()
        return response.json()

    def get_run_status(self, run_id: str) -> Dict[str, Any]:
        status_url = f"{self.base_url}/api/2.1/jobs/runs/get?run_id={run_id}"
        response = requests.get(status_url, headers=self.headers)
        response.raise_for_status()
        data = response.json()
        state = data.get("state", {})
        return {
            "life_cycle_state": state.get("life_cycle_state"),
            "result_state": state.get("result_state"),
            "message": state.get("state_message", "")
        }

    def get_run_output(self, run_id: str):
        """Retrieves the return value (notebook exit) of a run."""
        url = f"{self.base_url}/api/2.1/jobs/runs/get-output"
        res = requests.get(url, headers=self.headers, params={"run_id": run_id})
        res.raise_for_status()
        return res.json().get("notebook_output", {}).get("result", "")

    def download_file(self, dbfs_path: str, local_path: str):
        """Downloads a file from DBFS using the standard API."""
        url = f"{self.base_url}/api/2.0/dbfs/read"
        params = {"path": dbfs_path}
        response = requests.get(url, headers=self.headers, params=params)
        response.raise_for_status()
        
        # Databricks returns base64 encoded data for /dbfs/read
        import base64
        data = response.json()
        with open(local_path, "wb") as f:
            f.write(base64.b64decode(data['data']))

    def download_from_volume(self, remote_volume_path: str, local_path: str):
        """
        Downloads a SPECIFIC file from a Volume path.
        """
        down_url = f"{self.base_url}/api/2.0/fs/files{remote_volume_path}"
        down_res = requests.get(down_url, headers=self.headers)
        down_res.raise_for_status()
        
        with open(local_path, "wb") as f:
            f.write(down_res.content)
        return local_path
