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

def crawl(path):
    print(f"Crawling: {path}...")
    l_url = f"{url}/api/2.0/fs/directories{path}"
    res = requests.get(l_url, headers=headers)
    if res.status_code == 200:
        entries = res.json().get('entries', [])
        for e in entries:
            print(f" - {e['path']} (IsDir: {e.get('is_directory')})")
    else:
        print(f"Error {res.status_code} at {path}")

if __name__ == "__main__":
    crawl("/")
    crawl("/Volumes")
    crawl("/Volumes/workspace")
    crawl("/Volumes/workspace/default")
