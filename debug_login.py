import requests

BASE_URL = "http://localhost:8000/api/v1"

def debug_login():
    login_data = {"username": "admin", "password": "change_this_password"}
    response = requests.post(f"{BASE_URL}/auth/login", data=login_data)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")

if __name__ == "__main__":
    debug_login()
