import requests
import json
import uuid

BASE_URL = "http://localhost:8000/api/v1"

def test_features():
    print("--- Starting Feature Verification ---")
    
    # 1. Login as Admin
    login_data = {"username": "admin", "password": "admin123"}
    response = requests.post(f"{BASE_URL}/auth/login", data=login_data)
    if response.status_code != 200:
        print(f"FAILED: Login as Admin. Status: {response.status_code}")
        return
    
    token = response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("SUCCESS: Logined as Admin")

    # 2. Create a Test Politician (Admin)
    politician_data = {
        "name": "Test Politician Verification",
        "slug": f"test-pol-{uuid.uuid4().hex[:6]}",
        "bio_hu": "Ellenőrző biográfia",
        "bio_en": "Verification bio",
        "affiliation_type": "INDEPENDENT",
        "is_active": True
    }
    response = requests.post(f"{BASE_URL}/politicians", json=politician_data, headers=headers)
    if response.status_code not in [200, 201]:
        print(f"FAILED: Create Politician. Status: {response.status_code}, Detail: {response.text}")
        return
    pol_id = response.json()["id"]
    pol_slug = response.json()["slug"]
    print(f"SUCCESS: Created Politician with ID: {pol_id}")

    # 3. Create a Regular User for linking test
    reg_user = f"tester_{uuid.uuid4().hex[:6]}"
    reg_data = {
        "email": f"{reg_user}@example.com",
        "username": reg_user,
        "password": "admin123",
        "language_pref": "hu"
    }
    response = requests.post(f"{BASE_URL}/auth/register", json=reg_data)
    if response.status_code not in [200, 201]:
        print(f"FAILED: Register test user. Status: {response.status_code}, Detail: {response.text}")
    else:
        user_id = response.json()["id"]
        print(f"SUCCESS: Registered Test User with ID: {user_id}")

        # 4. Link User to Politician (Admin/Mod)
        link_data = {"user_id": user_id, "politician_id": pol_id}
        response = requests.post(f"{BASE_URL}/mod/link-politician", json=link_data, headers=headers)
        if response.status_code == 200:
            print("SUCCESS: Linked user to politician")
        else:
            print(f"FAILED: Link user to politician. Status: {response.status_code}, Detail: {response.text}")

    # 5. Commenting Verification
    comment_data = {
        "content": "Ez egy teszt hozzászólás.",
        "target_type": "POLITICIAN",
        "target_id": pol_id
    }
    response = requests.post(f"{BASE_URL}/comments", json=comment_data, headers=headers)
    if response.status_code in [200, 201]:
        comment = response.json()
        comment_id = comment["id"]
        print(f"SUCCESS: Posted comment {comment_id}")

        # 6. React to comment (Dislike)
        response = requests.post(f"{BASE_URL}/comments/{comment_id}/react", params={"reaction_type": "DISLIKE"}, headers=headers)
        if response.status_code == 200:
            print("SUCCESS: Disliked comment (New Feature)")
        else:
            print(f"FAILED: Dislike comment. Status: {response.status_code}")

        # 7. Reply to comment
        reply_data = {
            "content": "Ez egy válasz.",
            "target_type": "POLITICIAN",
            "target_id": pol_id,
            "parent_id": comment_id
        }
        response = requests.post(f"{BASE_URL}/comments", json=reply_data, headers=headers)
        if response.status_code in [200, 201]:
            print("SUCCESS: Replied to comment")
        else:
            print(f"FAILED: Reply to comment. Status: {response.status_code}")

    # 8. Administrative Deletion (Admin)
    news_data = {
        "title_hu": "Admin Hír",
        "title_en": "Admin News",
        "content_hu": "Tartalom",
        "content_en": "Content",
        "type": "ORIGINAL",
        "is_published": True
    }
    response = requests.post(f"{BASE_URL}/news/", json=news_data, headers=headers)
    if response.status_code in [200, 201]:
        news_id = response.json()["id"]
        # Now delete as admin
        response = requests.delete(f"{BASE_URL}/news/{news_id}", headers=headers)
        if response.status_code in [200, 204]:
            print("SUCCESS: Admin deleted news article")
        else:
            print(f"FAILED: Admin delete news. Status: {response.status_code}, Detail: {response.text}")

    print("--- Verification Finished ---")

if __name__ == "__main__":
    test_features()
