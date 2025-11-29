
import os
import shutil
import time
from datetime import datetime
from pathlib import Path

SOURCE_FOLDER = r"Folder/to/backup"
BACKUP_ROOT   = r"Where to save backups" 

source = Path(SOURCE_FOLDER)
backup_root = Path(BACKUP_ROOT)

if not source.exists():
    print(f"[!] Source folder not found: {source}")
    exit()

backup_root.mkdir(parents=True, exist_ok=True)
print(f"[+] Simple hourly backup started")
print(f"    Source : {source}")
print(f"    Backup : {backup_root}")
print(f"    Press Ctrl+C to stop\n")

while True:
    timestamp = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    backup_folder = backup_root / f"backup_{timestamp}"
    
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Creating backup → {backup_folder.name}")
    
    try:
        shutil.copytree(source, backup_folder, dirs_exist_ok=True)
        print(f"[+] Backup completed successfully!\n")
    except Exception as e:
        print(f"[!] Backup failed: {e}\n")
    time.sleep(3600)