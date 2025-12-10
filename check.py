import os
import time
import random
import string
import psutil
import logging
import json
from watchdog.observers import Observer
from watchdog.events import FileSystemEventHandler
from datetime import datetime

# CONFIGURATION
TARGET_FOLDER = os.path.expanduser("~/Desktop/Projects")  # Projects qovluğunun yolu
NUM_SECRET_FILES = 10  # Gizli faylların sayı
SECRET_FILE_PREFIX = ".hidden_"  # Gizli fayl adı prefixi
BACKUP_ROOT = os.path.expanduser("~/Desktop/Projects_Backups")
MOD_EVENT_WINDOW = 10  # seconds
MOD_EVENT_THRESHOLD = 3  # Fayl yazma əməliyyatları sayı
SECRET_FILES = []

# Logging setup for JSON format
log_dir = r"C:\Users\sanan\Documents\code\logs"
os.makedirs(log_dir, exist_ok=True)
log_file = os.path.join(log_dir, "ransomware_detection.json")

class JsonFormatter(logging.Formatter):
    def format(self, record):
        log_message = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "message": record.getMessage(),
            "name": record.name
        }
        return json.dumps(log_message)

# Set up logging to a file in JSON format
file_handler = logging.FileHandler(log_file)
file_handler.setFormatter(JsonFormatter())

console_handler = logging.StreamHandler()
console_handler.setFormatter(JsonFormatter())

logging.basicConfig(level=logging.INFO, handlers=[file_handler, console_handler])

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
            # Correctly handle moved files
            self.detector.register_move(event.src_path, event.dest_path)

class RansomDetector:
    def __init__(self, target_folder):
        self.target_folder = os.path.abspath(target_folder)
        self.suspected = False
        self.secret_files = []
        self.create_secret_files()  # Gizli faylları yarat

    def start(self):
        logging.info(f"Starting ransomware detector for: {self.target_folder}")
        os.makedirs(BACKUP_ROOT, exist_ok=True)
        event_handler = RansomDetectorHandler(self)
        observer = Observer()
        observer.schedule(event_handler, self.target_folder, recursive=True)
        observer.start()
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            logging.info("Stopping detector (KeyboardInterrupt).")
            observer.stop()
        observer.join()

    def create_secret_files(self):
        """Gizli faylları yaratmaq"""
        logging.info(f"Creating {NUM_SECRET_FILES} secret files in {self.target_folder}")
        for _ in range(NUM_SECRET_FILES):
            secret_file_name = self.generate_random_name()
            secret_file_path = os.path.join(self.target_folder, secret_file_name)
            with open(secret_file_path, "w") as f:
                f.write(f"Secret data: {secret_file_name}\n")
            os.chmod(secret_file_path, 0o444)  # Faylları oxumaq üçün yalnız açıq et
            self.secret_files.append(secret_file_path)

    def generate_random_name(self):
        """Təsadüfi fayl adı yaratmaq"""
        random_str = ''.join(random.choices(string.ascii_lowercase + string.digits, k=10))
        return f"{SECRET_FILE_PREFIX}{random_str}.txt"

    def register_mod(self, path):
        logging.debug(f"Detected file change: {path}")
        if self.suspected:
            logging.info("Ransomware suspected, skipping further checks.")
            return

        if path in self.secret_files:
            logging.warning(f"Modification attempt on secret file: {path}")
            self.on_suspected(path)

    def register_move(self, src_path, dest_path):
        """Handle file moves"""
        logging.debug(f"Detected file move: {src_path} -> {dest_path}")
        if self.suspected:
            logging.info("Ransomware suspected, skipping further checks.")
            return

        if src_path in self.secret_files:
            logging.warning(f"Move attempt on secret file: {src_path}")
            self.on_suspected(src_path)
        if dest_path in self.secret_files:
            logging.warning(f"Move attempt on secret file: {dest_path}")
            self.on_suspected(dest_path)

    def on_suspected(self, path):
        if self.suspected:
            logging.info("Already detected ransomware activity, ignoring further triggers.")
            return

        self.suspected = True
        logging.error(f"Ransomware suspicion triggered for: {path}")

        # Kill processes writing to these files
        self.kill_suspicious_processes(path)

    def kill_suspicious_processes(self, path):
        """Find and terminate processes writing to a file"""
        logging.info(f"Checking processes that are writing to: {path}")
        for proc in psutil.process_iter(['pid', 'name']):
            try:
                for file in proc.open_files():
                    if file.path == path:
                        logging.info(f"Found process {proc.name()} ({proc.pid}) writing to {file.path}, terminating...")
                        proc.terminate()  # Terminate the process
                        logging.info(f"Terminated process {proc.name()} with PID {proc.pid} that was writing to {path}")
            except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess) as e:
                logging.debug(f"Failed to access process {proc.pid}: {str(e)}")

if __name__ == "__main__":
    if not os.path.isdir(TARGET_FOLDER):
        print(f"Target folder does not exist: {TARGET_FOLDER}")
        exit(1)

    detector = RansomDetector(TARGET_FOLDER)
    detector.start()
