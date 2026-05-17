import requests
import json

import os
from dotenv import load_dotenv

# Load environment variables
env_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path=env_path)

url = os.getenv("DATABRICKS_URL")
token = os.getenv("DATABRICKS_TOKEN")
if not url or not token:
    raise ValueError("DATABRICKS_URL and DATABRICKS_TOKEN must be set in .env")

headers = {"Authorization": f"Bearer {token}"}

def list_volumes():
    print("Listing Volumes in workspace.default...")
    v_url = f"{url}/api/2.1/unity-catalog/volumes?catalog_name=workspace&schema_name=default"
    res = requests.get(v_url, headers=headers)
    if res.status_code == 200:
        volumes = res.json().get('volumes', [])
        for v in volumes:
            print(f"Name: {v['name']} | Volume Type: {v['volume_type']} | Path: {v.get('storage_location')}")
    else:
        print(f"Error {res.status_code}: {res.text}")

if __name__ == "__main__":
    list_volumes()
