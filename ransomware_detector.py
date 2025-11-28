import os
import time
import random
import string
import logging
import json
import psutil
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
from datetime import datetime
from pathlib import Path

# CONFIGURATION
TARGET_FOLDER = os.path.expanduser("~/Desktop/Projects")  # Projects qovluğunun yolu
SECRET_FILE_PREFIX = ".hidden_"  # Gizli fayl adı prefixi
NUM_SECRET_FILES = 10  # Gizli faylların sayı
MOD_EVENT_WINDOW = 10  # seconds

# Custom JSON Formatter for logging
class JSONFormatter(logging.Formatter):
    def format(self, record):
        log_obj = {
            'timestamp': datetime.utcnow().isoformat(),
            'level': record.levelname,
            'message': record.getMessage(),
            'pid': record.process,
            'process_name': record.processName
        }
        return json.dumps(log_obj)

# Logging setup (JSON log format)
logger = logging.getLogger()
logger.setLevel(logging.INFO)

log_file_handler = logging.FileHandler('ransomware_detection.json')
log_file_handler.setFormatter(JSONFormatter())
logger.addHandler(log_file_handler)

console = logging.StreamHandler()
console.setFormatter(JSONFormatter())
logger.addHandler(console)

class RansomDetectorHandler(FileSystemEventHandler):
    def __init__(self, detector):
        self.detector = detector

    def on_modified(self, event):
        if event.is_directory:
            return
        self.detector.register_mod(event.src_path)

    def on_created(self, event):
        if event.is_directory:
            return
        self.detector.register_mod(event.src_path)

    def on_moved(self, event):
        if not event.is_directory:
            self.detector.register_mod(event.src_path)

class RansomDetector:
    def __init__(self, target_folder):
        self.target_folder = os.path.abspath(target_folder)
        self.suspected = False  # Track if ransomware has been detected
        self.secret_files = []
        self.create_secret_files()  # Gizli faylları yarat

    def create_secret_files(self):
        """Gizli faylları yaratmaq"""
        logger.info(f"Creating {NUM_SECRET_FILES} secret files in {self.target_folder}")
        for _ in range(NUM_SECRET_FILES):
            secret_file_name = self.generate_random_name()
            secret_file_path = os.path.join(self.target_folder, secret_file_name)
            with open(secret_file_path, "w") as f:
                f.write(f"Secret data in {secret_file_name}")
            os.chmod(secret_file_path, 0o444)  # Faylları yalnız oxumaq üçün təyin et
            self.secret_files.append(secret_file_path)
            logger.info(f"Created secret file: {secret_file_name}")

    def generate_random_name(self):
        """Təsadüfi fayl adı yaratmaq"""
        random_str = ''.join(random.choices(string.ascii_lowercase + string.digits, k=10))
        return f"{SECRET_FILE_PREFIX}{random_str}.txt"

    def start(self):
        logger.info(f"Starting ransomware detector for: {self.target_folder}")
        event_handler = RansomDetectorHandler(self)
        observer = Observer()
        observer.schedule(event_handler, self.target_folder, recursive=True)
        observer.start()
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            logger.info("Stopping detector (KeyboardInterrupt).")
            observer.stop()
        observer.join()

    def register_mod(self, path):
        logger.debug(f"Detected file change: {path}")
        if self.suspected:
            logger.info("Ransomware suspected, skipping further checks.")
            return

        # Convert path to pathlib.Path to access its methods like suffix
        path = Path(path)

        if path in self.secret_files:
            logger.warning(f"Modification or deletion attempt on secret file: {path}")
            self.on_suspected(path)

    def on_suspected(self, path):
        if self.suspected:
            logger.info("Already detected ransomware activity, ignoring further triggers.")
            return

        self.suspected = True
        logger.error(f"Ransomware suspicion triggered for: {path}")

        # Fayl yazan və ya silən prosesləri tap və dayandır
        self.kill_suspicious_processes(path)

    def kill_suspicious_processes(self, path):
        """Fayl yazan və ya silən prosesləri tapmaq və dayandırmaq"""
        logger.info(f"Checking processes that are modifying or deleting: {path}")
        for proc in psutil.process_iter(['pid', 'name']):
            try:
                for file in proc.open_files():
                    if file.path == str(path):
                        logger.info(f"Found process {proc.name()} ({proc.pid}) modifying/deleting {file.path}, terminating...")
                        proc.terminate()  # Immediately terminate the suspicious process
                        # Log the process termination
                        self.log_suspicious_process(proc)
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                continue

    def log_suspicious_process(self, proc):
        """Şübhəli prosesi JSON formatında loga yazmaq"""
        process_info = {
            'pid': proc.pid,
            'name': proc.name(),
            'timestamp': datetime.utcnow().isoformat()
        }
        log_entry = json.dumps(process_info, indent=4)
        logger.info(log_entry)

if __name__ == "__main__":
    if not os.path.isdir(TARGET_FOLDER):
        print(f"Target folder does not exist: {TARGET_FOLDER}")
        exit(1)

    detector = RansomDetector(TARGET_FOLDER)
    detector.start()
