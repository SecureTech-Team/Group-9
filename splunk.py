import os
import json
import time
import socket
import getpass
import hashlib
import psutil
import datetime as dt
import requests
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler

PROJECTS_DIR = os.path.expanduser("~/Desktop/Projects")
LOG_FILE = os.path.expanduser("~/Desktop/Projects_Logs/events_pro_diff.ndjson")
SPLUNK_HEC_URL = 'http://192.168.110.180:8088'
SPLUNK_HEC_TOKEN = '7d1d05aa-5f9d-4693-b732-bb7fa3d19fc9'

def calculate_file_hash(file_path):
    sha256_hash = hashlib.sha256()
    try:
        with open(file_path, "rb") as f:
            for byte_block in iter(lambda: f.read(4096), b""):
                sha256_hash.update(byte_block)
        return sha256_hash.hexdigest()
    except Exception as e:
        print(f"[!] Error calculating hash for {file_path}: {e}")
        return None

def get_process_script_path(pid):
    try:
        p = psutil.Process(pid)
        return p.cmdline()[1] if len(p.cmdline()) > 1 else None
    except psutil.NoSuchProcess:
        return None

class ProjectsEventHandler(FileSystemEventHandler):
    def __init__(self, log_path: str):
        super().__init__()
        self.log_path = log_path
        self.user = getpass.getuser()
        self.host = socket.gethostname()

    def _write_event(self, event_type: str, src_path: str, dest_path: str | None = None):
        file_hash = calculate_file_hash(src_path) if os.path.isfile(src_path) else None
        pid = os.getpid()
        process_script_path = get_process_script_path(pid)

        if src_path and ".hidden_" in os.path.basename(src_path):
            script_hash = calculate_file_hash(process_script_path) if process_script_path else None
            event = {
                "timestamp": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds") + "Z",
                "event_type": event_type,
                "src_path": os.path.abspath(src_path) if src_path else None,
                "dest_path": os.path.abspath(dest_path) if dest_path else None,
                "user": self.user,
                "host": self.host,
                "pid": pid,
                "process_script_path": process_script_path,
                "process_script_hash": script_hash,
                "file_hash": file_hash,
            }
            self.send_to_splunk(event)

            with open(self.log_path, "a", encoding="utf-8") as f:
                f.write(json.dumps(event, ensure_ascii=False) + "\n")

    def send_to_splunk(self, event_data):
        headers = {
            'Authorization': f'Splunk {SPLUNK_HEC_TOKEN}',
            'Content-Type': 'application/json'
        }

        max_retries = 3
        for attempt in range(max_retries):
            try:
                response = requests.post(SPLUNK_HEC_URL + "/services/collector", headers=headers, json=event_data, verify=False)
                if response.status_code == 200:
                    print("[+] Log successfully sent to Splunk")
                    return
                else:
                    print(f"[!] Failed to send log to Splunk. Status Code: {response.status_code}")
            except requests.exceptions.RequestException as e:
                print(f"[!] Error sending log to Splunk: {e}")

            print(f"[+] Retrying in 5 seconds... Attempt {attempt + 1}/{max_retries}")
            time.sleep(5)

        print("[!] Maximum retry attempts reached. Log could not be sent.")

    def on_created(self, event):
        if event.is_directory:
            return
        self._write_event("created", event.src_path)

    def on_modified(self, event):
        if event.is_directory:
            return
        self._write_event("modified", event.src_path)

    def on_deleted(self, event):
        if event.is_directory:
            return
        self._write_event("deleted", event.src_path)

    def on_moved(self, event):
        if event.is_directory:
            return
        self._write_event("moved", event.src_path, event.dest_path)

    def on_rename(self, event):
        if event.is_directory:
            return
        self._write_event("renamed", event.src_path, event.dest_path)

    def on_copied(self, event):
        if event.is_directory:
            return
        self._write_event("copied", event.src_path, event.dest_path)


def main():
    if not os.path.exists(PROJECTS_DIR):
        print(f"[!] Projects directory not found: {PROJECTS_DIR}")
        return

    print(f"[+] Watching: {PROJECTS_DIR}")
    print(f"[+] Logging to: {LOG_FILE}")
    print("[+] Press Ctrl+C to stop")

    event_handler = ProjectsEventHandler(LOG_FILE)
    observer = Observer()
    observer.schedule(event_handler, PROJECTS_DIR, recursive=True)
    observer.start()

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n[+] Stopped.")
        observer.stop()

    observer.join()


if __name__ == "__main__":
    main()
