import os
import json
import time
import socket
import getpass
import hashlib
import math
import difflib
from datetime import datetime, timezone

from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler


WATCH_DIR = os.path.expanduser("~/Desktop/Projects")
LOG_DIR = os.path.expanduser("~/Desktop/Projects_Logs")
LOG_FILE = os.path.join(LOG_DIR, "events_pro_diff.ndjson")

os.makedirs(LOG_DIR, exist_ok=True)


def sha256_hash(path: str):
    if not os.path.isfile(path):
        return None
    try:
        h = hashlib.sha256()
        with open(path, "rb") as f:
            for chunk in iter(lambda: f.read(4096), b""):
                h.update(chunk)
        return h.hexdigest()
    except:
        return None


def file_size(path: str):
    try:
        return os.path.getsize(path)
    except:
        return None


def entropy(path: str):
    if not os.path.isfile(path):
        return None
    try:
        with open(path, "rb") as f:
            data = f.read()
        if not data:
            return 0.0
        freq = [0] * 256
        for byte in data:
            freq[byte] += 1
        ent = 0.0
        total = len(data)
        for count in freq:
            if count == 0:
                continue
            p = count / total
            ent -= p * math.log2(p)
        return round(ent, 4)
    except:
        return None


def read_text(path: str):
    try:
        with open(path, "r", encoding="utf-8", errors="ignore") as f:
            return f.readlines()
    except:
        return []


class ProEventHandler(FileSystemEventHandler):

    def __init__(self, log_path):
        self.log_path = log_path
        self.user = getpass.getuser()
        self.host = socket.gethostname()

        self.pre_state = {}  # stores metadata + content snapshot

    def _write(self, event_dict):
        with open(self.log_path, "a", encoding="utf-8") as f:
            f.write(json.dumps(event_dict, ensure_ascii=False) + "\n")

    def capture_state(self, path):
        return {
            "size": file_size(path),
            "hash": sha256_hash(path),
            "entropy": entropy(path),
            "content": read_text(path),
            "extension": os.path.splitext(path)[1],
        }

    # -------- EVENTS ----------
    def on_created(self, event):
        path = os.path.abspath(event.src_path)
        metadata = self.capture_state(path)

        self.pre_state[path] = metadata

        event_log = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "event_type": "created",
            "is_directory": event.is_directory,
            "src_path": path,
            "user": self.user,
            "host": self.host,
            "metadata": metadata
        }
        self._write(event_log)

    def on_modified(self, event):
        path = os.path.abspath(event.src_path)
        new_state = self.capture_state(path)
        old_state = self.pre_state.get(path, None)

        diff_info = None

        if old_state and not event.is_directory:
            # Perform diff
            diff = list(difflib.unified_diff(
                old_state["content"], new_state["content"],
                fromfile="before", tofile="after", lineterm=""
            ))

            diff_info = {
                "diff_lines": diff,
                "size_change": (new_state["size"] - old_state["size"]) if old_state["size"] and new_state["size"] else None,
                "hash_changed": old_state["hash"] != new_state["hash"],
                "entropy_change": (new_state["entropy"] - old_state["entropy"]) if old_state["entropy"] and new_state["entropy"] else None
            }

        # Update snapshot
        self.pre_state[path] = new_state

        event_log = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "event_type": "modified",
            "is_directory": event.is_directory,
            "src_path": path,
            "user": self.user,
            "host": self.host,
            "before": old_state,
            "after": new_state,
            "diff": diff_info
        }

        self._write(event_log)

    def on_deleted(self, event):
        path = os.path.abspath(event.src_path)
        previous = self.pre_state.get(path, None)

        event_log = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "event_type": "deleted",
            "is_directory": event.is_directory,
            "src_path": path,
            "user": self.user,
            "host": self.host,
            "previous_state": previous
        }

        self._write(event_log)

        if path in self.pre_state:
            del self.pre_state[path]

    def on_moved(self, event):
        src = os.path.abspath(event.src_path)
        dst = os.path.abspath(event.dest_path)

        new_state = self.capture_state(dst)

        if src in self.pre_state:
            del self.pre_state[src]

        self.pre_state[dst] = new_state

        event_log = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "event_type": "moved",
            "is_directory": event.is_directory,
            "src_path": src,
            "dest_path": dst,
            "user": self.user,
            "host": self.host,
            "metadata": new_state
        }

        self._write(event_log)


def main():
    print(f"[+] Watching: {WATCH_DIR}")
    print(f"[+] Logs saved in: {LOG_FILE}")

    handler = ProEventHandler(LOG_FILE)
    observer = Observer()
    observer.schedule(handler, WATCH_DIR, recursive=True)

    observer.start()

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        observer.stop()
        print("[+] Stopped.")

    observer.join()


if __name__ == "__main__":
    main()
