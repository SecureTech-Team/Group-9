
# Usage: python decryptor.py <target_folder> <password>

import sys
import pathlib
from cryptography.fernet import Fernet
import base64
import hashlib

def derive_key(password: str) -> bytes:
    return base64.urlsafe_b64encode(hashlib.sha256(password.encode()).digest())

if len(sys.argv) != 3:
    print("[!] Usage: python decryptor.py <target_folder> <password>")
    sys.exit(1)

TARGET_FOLDER = pathlib.Path(sys.argv[1])
PASSWORD = sys.argv[2]



if not TARGET_FOLDER.exists():
    print(f"[!] Folder not found: {TARGET_FOLDER}")
    sys.exit(1)

key = derive_key(PASSWORD)
cipher = Fernet(key)

print("=== PSEUDO-RANSOMWARE DECRYPTOR ===")
print(f"Restoring folder: {TARGET_FOLDER.resolve()}")

decrypted = 0
for enc_path in TARGET_FOLDER.rglob("*.encrypted"):
    try:
        original_path = enc_path.with_suffix("")
        encrypted_data = enc_path.read_bytes()
        plain = cipher.decrypt(encrypted_data)
        original_path.write_bytes(plain)
        enc_path.unlink()
        print(f"[+] Restored: {original_path.name}")
        decrypted += 1
    except Exception as e:
        print(f"[-] Failed {enc_path.name}: {e}")

for note in TARGET_FOLDER.rglob("YOU_HAVE_BEEN_SIMULATED.txt"):
    note.unlink(missing_ok=True)

print(f"\n=== RECOVERY COMPLETE - {decrypted} files restored ===\n")
if decrypted > 0:
    print("All your files are back! It was just a simulation ")