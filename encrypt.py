"""Encrypt the private photo book so it can be published safely.

Reads   private/pages.json and the photos it references (paths relative to private/).
Writes  data/meta.json, data/book.enc and one .enc file per photo.

Usage:  python encrypt.py
        (asks for the password; set BOOK_PASSWORD / BOOK_HINT env vars to skip the prompts)
"""

import base64
import getpass
import json
import os
import secrets
import shutil
import sys
from pathlib import Path

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ROOT = Path(__file__).resolve().parent
PRIVATE = ROOT / "private"
OUT = ROOT / "data"
ITERATIONS = 250_000


def ask_password():
    password = os.environ.get("BOOK_PASSWORD")
    if password:
        return password
    while True:
        first = getpass.getpass("Choose the book password: ")
        if len(first) < 4:
            print("Use at least 4 characters.")
            continue
        if getpass.getpass("Type it again: ") == first:
            return first
        print("Passwords didn't match, try again.")


def ask_hint():
    if "BOOK_HINT" in os.environ:
        return os.environ["BOOK_HINT"].strip()
    return input("Optional hint shown on the lock screen (press Enter for none): ").strip()


def derive_key(password, salt):
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITERATIONS)
    return kdf.derive(password.encode("utf-8"))


def seal(aes, data):
    iv = secrets.token_bytes(12)
    return iv + aes.encrypt(iv, data, None)


def main():
    pages_file = PRIVATE / "pages.json"
    if not pages_file.exists():
        sys.exit("Missing private/pages.json")
    book = json.loads(pages_file.read_text(encoding="utf-8"))

    password = ask_password()
    hint = ask_hint()

    salt = secrets.token_bytes(16)
    aes = AESGCM(derive_key(password, salt))

    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()

    sealed = {}

    def lock(rel_path):
        if rel_path not in sealed:
            src = PRIVATE / rel_path
            if not src.exists():
                sys.exit(f"Photo not found: private/{rel_path}")
            name = secrets.token_hex(8) + ".enc"
            (OUT / name).write_bytes(seal(aes, src.read_bytes()))
            sealed[rel_path] = "data/" + name
        return sealed[rel_path]

    if book.get("coverPhoto"):
        book["coverPhoto"] = lock(book["coverPhoto"])
    for page in book.get("pages", []):
        if page.get("photo"):
            page["photo"] = lock(page["photo"])
        if page.get("photos"):
            page["photos"] = [lock(p) for p in page["photos"]]

    (OUT / "book.enc").write_bytes(seal(aes, json.dumps(book).encode("utf-8")))
    meta = {
        "iterations": ITERATIONS,
        "salt": base64.b64encode(salt).decode("ascii"),
        "hint": hint,
    }
    (OUT / "meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")

    print(f"Locked {len(sealed)} photos into data/. Commit and push to publish.")


if __name__ == "__main__":
    main()
