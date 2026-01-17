import os, json, secrets, string, hashlib
from base64 import b64encode, b64decode
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.backends import default_backend
from cryptography.fernet import Fernet, InvalidToken


class PasswordManager:
    def __init__(self, vault_file="password_vault.json"):
        self.vault_file = vault_file
        self.cipher = None
        self.vault = {}

    def derive_key(self, password, salt):
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=salt,
            iterations=600000,
            backend=default_backend()
        )
        return b64encode(kdf.derive(password.encode()))

    def hash_master(self, password, salt):
        return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 600000).hex()

    def create_vault(self, master_password):
        salt = os.urandom(16)
        self.cipher = Fernet(self.derive_key(master_password, salt))

        self.vault = {
            "salt": b64encode(salt).decode(),
            "password_hash": self.hash_master(master_password, salt),
            "entries": {}
        }
        self._save()

    def unlock(self, master_password):
        if not os.path.exists(self.vault_file):
            return False

        with open(self.vault_file, "r") as f:
            self.vault = json.load(f)

        salt = b64decode(self.vault["salt"])
        if self.hash_master(master_password, salt) != self.vault["password_hash"]:
            return False

        self.cipher = Fernet(self.derive_key(master_password, salt))
        return True

    def generate_password(self, length=16, symbols=True):
        chars = string.ascii_letters + string.digits
        if symbols:
            chars += string.punctuation
        return ''.join(secrets.choice(chars) for _ in range(length))

    def add_entry(self, service, username, password=None):
        if password is None:
            password = self.generate_password()

        self.vault["entries"][service] = {
            "username": username,
            "password": self.cipher.encrypt(password.encode()).decode()
        }
        self._save()
        return password

    def get_entry(self, service):
        if service not in self.vault["entries"]:
            return None

        entry = self.vault["entries"][service]
        try:
            return {
                "username": entry["username"],
                "password": self.cipher.decrypt(entry["password"].encode()).decode()
            }
        except InvalidToken:
            return None

    def delete_entry(self, service):
        self.vault["entries"].pop(service, None)
        self._save()

    def list_entries(self):
        return list(self.vault["entries"].keys())

    def _save(self):
        with open(self.vault_file, "w") as f:
            json.dump(self.vault, f, indent=2)
