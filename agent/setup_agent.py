import requests
import json
import os

API_URL = "http://127.0.0.1:8000/api"
CONFIG_FILE = "config.json"

def setup():
    print("=== Agent Setup ===")
    print("Ensure your Django backend is running at http://127.0.0.1:8000")
    
    email = input("Enter your admin email: ")
    password = input("Enter your password: ")
    
    print("\nFetching JWT Token...")
    try:
        response = requests.post(f"{API_URL}/auth/login/", json={
            "email": email,
            "password": password
        })
        
        if response.status_code == 200:
            token = response.json().get('access')
            print("Successfully retrieved token!")
            
            # Update config.json
            if os.path.exists(CONFIG_FILE):
                with open(CONFIG_FILE, 'r') as f:
                    config = json.load(f)
            else:
                config = {"server_id": "1", "api_url": f"{API_URL}/metrics/"}
                
            config['token'] = token
            
            with open(CONFIG_FILE, 'w') as f:
                json.dump(config, f, indent=4)
                
            print(f"Updated {CONFIG_FILE} successfully. You can now run 'python agent.py'")
        else:
            print(f"Failed to login. Error {response.status_code}: {response.text}")
    except requests.exceptions.ConnectionError:
        print("Connection Error: Is the Django backend running on http://127.0.0.1:8000 ?")

if __name__ == "__main__":
    setup()
