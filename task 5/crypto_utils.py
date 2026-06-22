import os
import base64
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import bcrypt

# --- Password Hashing ---
def hash_password(password: str) -> str:
    """Hashes a password using bcrypt."""
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

def verify_password(password: str, hashed_password: str) -> bool:
    """Verifies a password against a bcrypt hash."""
    return bcrypt.checkpw(password.encode('utf-8'), hashed_password.encode('utf-8'))


# --- Key Derivation ---
def derive_key(password: str, salt: bytes) -> bytes:
    """Derives a 256-bit AES key from a password using PBKDF2."""
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=390000,
    )
    return kdf.derive(password.encode('utf-8'))

def generate_salt() -> bytes:
    """Generates a random 16-byte salt."""
    return os.urandom(16)


# --- AES-GCM Encryption/Decryption ---
def encrypt_text(plaintext: str, key: bytes) -> str:
    """Encrypts text using AES-GCM and returns a base64 string containing IV and Ciphertext."""
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    ciphertext = aesgcm.encrypt(nonce, plaintext.encode('utf-8'), None)
    
    # Prepend nonce to ciphertext
    combined = nonce + ciphertext
    return base64.b64encode(combined).decode('utf-8')

def decrypt_text(encrypted_b64: str, key: bytes) -> str:
    """Decrypts a base64 string (IV + Ciphertext) using AES-GCM."""
    try:
        combined = base64.b64decode(encrypted_b64.encode('utf-8'))
        if len(combined) < 12:
            raise ValueError("Invalid encrypted data length.")
            
        nonce = combined[:12]
        ciphertext = combined[12:]
        
        aesgcm = AESGCM(key)
        plaintext = aesgcm.decrypt(nonce, ciphertext, None)
        return plaintext.decode('utf-8')
    except Exception as e:
        # In a real app, you might want to log this securely.
        raise ValueError(f"Decryption failed: {str(e)}")

# --- File Level Encryption ---
def encrypt_file(txt_filepath: str, enc_filepath: str, key: bytes):
    """Reads a .txt file, encrypts its contents, saves to .enc, and deletes .txt."""
    if not os.path.exists(txt_filepath):
        return
        
    with open(txt_filepath, 'rb') as f:
        data = f.read()
        
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    ciphertext = aesgcm.encrypt(nonce, data, None)
    
    with open(enc_filepath, 'wb') as f:
        f.write(nonce + ciphertext)
        
    # Securely delete the .txt file (basic delete here, but in production we'd overwrite first)
    os.remove(txt_filepath)

def decrypt_file(enc_filepath: str, txt_filepath: str, key: bytes):
    """Reads an .enc file, decrypts its contents, saves to .txt."""
    if not os.path.exists(enc_filepath):
        return
        
    with open(enc_filepath, 'rb') as f:
        combined = f.read()
        
    if len(combined) < 12:
        raise ValueError("Invalid encrypted file format.")
        
    nonce = combined[:12]
    ciphertext = combined[12:]
    
    aesgcm = AESGCM(key)
    plaintext = aesgcm.decrypt(nonce, ciphertext, None)
    
    with open(txt_filepath, 'wb') as f:
        f.write(plaintext)
