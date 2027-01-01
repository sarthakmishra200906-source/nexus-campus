"""Start the local MongoDB-backed API and frontend for Nexus Campus testing."""

import argparse
import http.client
import json
import os
import shutil
import socket
import subprocess
import sys
import time
from pathlib import Path
from urllib.parse import quote


ROOT = Path(__file__).resolve().parent
API_DIR = ROOT / "Backend" / "nexus-campus-api"
FRONTEND_DIR = ROOT / "Frontend" / "nexus-campus-app"
VITE_ENTRY = FRONTEND_DIR / "node_modules" / "vite" / "bin" / "vite.js"

HOST = "127.0.0.1"
MONGODB_PORT = 27017
API_PORT = 4000
FRONTEND_PORT = 5174
STARTUP_TIMEOUT_SECONDS = 30


def port_is_open(port):
    try:
        with socket.create_connection((HOST, port), timeout=0.5):
            return True
    except OSError:
        return False


def get_response(port, path):
    connection = http.client.HTTPConnection(HOST, port, timeout=1)
    try:
        connection.request("GET", path)
        response = connection.getresponse()
        return response.status, response.read(4096)
    except (OSError, http.client.HTTPException):
        return None, b""
    finally:
        connection.close()


def api_is_healthy():
    status, body = get_response(API_PORT, "/api/health")
    if status != 200:
        return False
    try:
        return json.loads(body).get("status") == "ok"
    except (json.JSONDecodeError, AttributeError):
        return False


def frontend_is_healthy():
    status, body = get_response(FRONTEND_PORT, "/")
    return status == 200 and b"Nexus Campus" in body


def ensure_mongodb():
    if port_is_open(MONGODB_PORT):
        print(f"MongoDB is available on {HOST}:{MONGODB_PORT}.", flush=True)
        return

    if os.name != "nt":
        raise RuntimeError(
            "MongoDB is not available on 127.0.0.1:27017. Start your local MongoDB service first."
        )

    powershell = shutil.which("powershell.exe") or shutil.which("powershell")
    if not powershell:
        raise RuntimeError(
            "MongoDB is not available and PowerShell could not be found to start its Windows service."
        )

    command = (
        "$service = Get-Service -Name 'MongoDB' -ErrorAction Stop; "
        "if ($service.Status -ne 'Running') { Start-Service -Name 'MongoDB' -ErrorAction Stop }; "
        "$service = Get-Service -Name 'MongoDB'; "
        "$service.WaitForStatus('Running', [TimeSpan]::FromSeconds(20))"
    )
    try:
        result = subprocess.run(
            [powershell, "-NoProfile", "-NonInteractive", "-Command", command],
            capture_output=True,
            text=True,
            timeout=25,
            check=False,
        )
    except subprocess.TimeoutExpired as error:
        raise RuntimeError("Timed out while starting the MongoDB Windows service.") from error

    if result.returncode != 0:
        detail = result.stderr.strip() or result.stdout.strip()
        raise RuntimeError(
            "Could not start the MongoDB Windows service. "
            f"Start it manually and retry. {detail}"
        )

    deadline = time.monotonic() + 15
    while time.monotonic() < deadline:
        if port_is_open(MONGODB_PORT):
            print(f"MongoDB started on {HOST}:{MONGODB_PORT}.", flush=True)
            return
        time.sleep(0.5)

    raise RuntimeError("The MongoDB service started but port 27017 is not accepting connections.")


def wait_for_service(check, process):
    deadline = time.monotonic() + STARTUP_TIMEOUT_SECONDS
    while time.monotonic() < deadline:
        if check():
            return True
        if process.poll() is not None:
            return False
        time.sleep(0.5)
    return check()


def stop_processes(processes):
    for process in reversed(list(processes.values())):
        if process.poll() is None:
            process.terminate()
            try:
                process.wait(timeout=8)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()


def parse_args():
    parser = argparse.ArgumentParser(
        description="Start Nexus Campus MongoDB, API, and frontend for local testing."
    )
    parser.add_argument(
        "--institute-slug",
        default="nist-univercity",
        help="Institute slug to include in the copyable login and portal links.",
    )
    return parser.parse_args()


def main():
    args = parse_args()
    slug = args.institute_slug.strip()
    if not slug:
        print("Institute slug cannot be empty.", file=sys.stderr)
        return 2
    encoded_slug = quote(slug, safe="-")

    node = shutil.which("node")
    if not node:
        print("Node.js was not found on PATH. Install Node.js and retry.", file=sys.stderr)
        return 2
    if not (API_DIR / ".env").is_file():
        print(
            f"Missing {API_DIR / '.env'}. Configure the API environment before starting.",
            file=sys.stderr,
        )
        return 2
    if not (API_DIR / "node_modules" / "express" / "package.json").is_file():
        print(
            "Backend dependencies are missing. Run npm install in Backend\\nexus-campus-api first.",
            file=sys.stderr,
        )
        return 2
    if not VITE_ENTRY.is_file():
        print(
            "Frontend dependencies are missing. Run npm install in Frontend\\nexus-campus-app first.",
            file=sys.stderr,
        )
        return 2

    processes = {}
    try:
        ensure_mongodb()

        if port_is_open(API_PORT):
            if not api_is_healthy():
                raise RuntimeError(
                    f"Port {API_PORT} is occupied, but the Nexus Campus API health check failed."
                )
            print(f"Reusing the API already running on {HOST}:{API_PORT}.", flush=True)
        else:
            api_environment = os.environ.copy()
            # Vite proxies API requests to port 4000, so keep the local API on that port.
            api_environment["PORT"] = str(API_PORT)
            processes["API"] = subprocess.Popen(
                [node, "--watch", "src/server.js"],
                cwd=API_DIR,
                env=api_environment,
            )
            print("Starting the API...", flush=True)

        if port_is_open(FRONTEND_PORT):
            if not frontend_is_healthy():
                raise RuntimeError(
                    f"Port {FRONTEND_PORT} is occupied, but it is not serving the Nexus Campus frontend."
                )
            print(f"Reusing the frontend already running on {HOST}:{FRONTEND_PORT}.", flush=True)
        else:
            processes["Frontend"] = subprocess.Popen(
                [
                    node,
                    str(VITE_ENTRY),
                    "--host",
                    HOST,
                    "--port",
                    str(FRONTEND_PORT),
                    "--strictPort",
                ],
                cwd=FRONTEND_DIR,
            )
            print("Starting the frontend...", flush=True)

        print("\nCopyable local links", flush=True)
        print(f"Landing page:          http://{HOST}:{FRONTEND_PORT}/", flush=True)
        print(
            f"Institute registration: http://{HOST}:{FRONTEND_PORT}/institute/register",
            flush=True,
        )
        print(
            f"Super-admin login:      http://{HOST}:{FRONTEND_PORT}/admin/login",
            flush=True,
        )
        print(
            f"Institute login:        http://{HOST}:{FRONTEND_PORT}/institutes/{encoded_slug}/login",
            flush=True,
        )
        print(
            f"Institute portal:       http://{HOST}:{FRONTEND_PORT}/institutes/{encoded_slug}/portal",
            flush=True,
        )
        print(f"API health:             http://{HOST}:{API_PORT}/api/health", flush=True)
        print("\nPress Ctrl+C to stop services started by this script.", flush=True)

        for name, check in (("API", api_is_healthy), ("Frontend", frontend_is_healthy)):
            process = processes.get(name)
            if process is None:
                continue
            if wait_for_service(check, process):
                print(f"{name} is ready.", flush=True)
            elif process.poll() is not None:
                print(
                    f"Warning: {name} exited with code {process.returncode}; see its output above.",
                    file=sys.stderr,
                    flush=True,
                )
            else:
                print(
                    f"Warning: {name} did not become ready within "
                    f"{STARTUP_TIMEOUT_SECONDS} seconds; see its output above.",
                    file=sys.stderr,
                    flush=True,
                )

        reported_exits = set()
        while any(process.poll() is None for process in processes.values()):
            for name, process in processes.items():
                if process.poll() is not None and name not in reported_exits:
                    print(
                        f"{name} stopped with exit code {process.returncode}.",
                        file=sys.stderr,
                        flush=True,
                    )
                    reported_exits.add(name)
            time.sleep(0.5)
    except KeyboardInterrupt:
        print("\nStopping services started by this script...", flush=True)
    except (OSError, RuntimeError) as error:
        print(f"\nStartup error: {error}", file=sys.stderr, flush=True)
        return 1
    finally:
        stop_processes(processes)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
