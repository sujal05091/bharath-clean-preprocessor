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

volume_path = "/Volumes/workspace/default/bharatclean_data"

def check_volume():
    print(f"Checking Volume: {volume_path}...")
    list_url = f"{url}/api/2.0/fs/directories{volume_path}"
    res = requests.get(list_url, headers=headers)
    
    if res.status_code == 200:
        entries = res.json().get('entries', [])
        print(f"FOUND {len(entries)} ENTRIES:")
        for e in entries:
            name = e['path'].split('/')[-1]
            size = e.get('file_size', 0)
            print(f"NAME: {name} | SIZE: {size}")
    else:
        print(f"Error {res.status_code}: {res.text}")

if __name__ == "__main__":
    check_volume()
