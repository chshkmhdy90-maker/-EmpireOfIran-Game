import json
import subprocess
import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TASKS = ROOT / "automation" / "tasks.json"
LOGS = ROOT / "automation" / "logs"
LOGS.mkdir(parents=True, exist_ok=True)

def log(message):
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open(LOGS / "builder.log", "a", encoding="utf-8") as f:
        f.write(f"[{now}] {message}\n")
    print(message)

def main():
    tasks = json.loads(TASKS.read_text(encoding="utf-8"))

    if not isinstance(tasks, list):
        raise ValueError("فهرست وظایف باید یک لیست باشد.")

    if not tasks:
        log("هنوز هیچ وظیفه‌ای تعریف نشده است.")
        return

    for task in tasks:
        if not isinstance(task, dict):
            log("وظیفه نامعتبر؛ توقف.")
            return

        name = task.get("name", "بدون نام")
        command = task.get("command")

        if not isinstance(command, list) or not command:
            log(f"وظیفه {name} دستور معتبر ندارد؛ توقف.")
            return

        if not all(isinstance(x, str) for x in command):
            log(f"دستور وظیفه {name} نامعتبر است؛ توقف.")
            return

        log(f"شروع: {name}")
        result = subprocess.run(
            command,
            cwd=ROOT,
            capture_output=True,
            text=True
        )

        with open(LOGS / "builder.log", "a", encoding="utf-8") as f:
            f.write(result.stdout or "")
            f.write(result.stderr or "")

        if result.returncode != 0:
            log(f"خطا در {name}؛ ادامه متوقف شد.")
            return

        log(f"پایان موفق: {name}")

    log("تمام وظایف تعریف‌شده تمام شدند.")

if __name__ == "__main__":
    main()
