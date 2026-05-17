import requests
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

# Attempt to upload a dummy file to see if it sticks
remote_path = "/Volumes/workspace/default/bharatclean_data/api_test.txt"
put_url = f"{url}/api/2.0/fs/files{remote_path}"

def test_push():
    print(f"Testing push to {remote_path}...")
    res = requests.put(put_url, headers=headers, data="API UPLOAD TEST", params={"overwrite": "true"})
    print(f"Status: {res.status_code}")
    
    # Now try to list immediately
    list_url = f"{url}/api/2.0/fs/directories/Volumes/workspace/default/bharatclean_data"
    list_res = requests.get(list_url, headers=headers)
    print("Contents after push:", list_res.json().get('entries', []))

if __name__ == "__main__":
    test_push()
