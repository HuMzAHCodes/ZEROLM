import requests
import sys

try:
    with open("test.txt", "w") as f:
        f.write("dummy content")
        
    with open("test.txt", "rb") as f:
        files = {'file': f}
        r = requests.post("http://localhost:8000/upload", files=files)
        
    print("STATUS:", r.status_code)
    print("RESPONSE:", r.text)
except Exception as e:
    print("ERROR:", str(e))
