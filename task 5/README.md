# Vault - Secure Password Manager

A highly secure, web-based Password Manager application built with Python (Flask) and a beautiful HTML/CSS/JS frontend. This application allows users to securely store, update, search, and delete passwords with state-of-the-art encryption standards.

## Features

- **Double-Layered Encryption:**
  - **Individual Password Encryption:** Each password entry is encrypted using **AES-GCM** before being stored. The ciphertext and initialization vector (nonce) are Base64 encoded to ensure safe storage within text files.
  - **File-Level Encryption:** When a user logs out, their entire `.txt` data file is encrypted using **AES-GCM** into an `.enc` file, and the original `.txt` file is securely wiped. Upon login, the file is automatically decrypted for the duration of the session.
- **Secure Authentication:** User master passwords are not stored in plaintext. They are hashed using **Bcrypt**. The encryption keys used for AES-GCM are securely derived from the user's master password using **PBKDF2** with a unique salt.
- **User Isolation:** Each registered user receives their own isolated data file (`data/<username>.txt` and `.enc`).
- **Secure Reveal & Clipboard Copy:** Passwords are kept hidden by default. The UI features a "Secure Reveal" button that dynamically requests the decrypted password and automatically re-hides it after 10 seconds. Passwords can also be copied directly to the clipboard without revealing them visually.
- **Random Password Generator:** Built-in secure password generator allowing users to create strong, 16-character alphanumeric and symbolic passwords.

## Requirements

Ensure you have Python 3.8+ installed.

Dependencies are listed in `requirements.txt`:
- `Flask`
- `Flask-Session`
- `cryptography`
- `bcrypt`

## Installation

1. Navigate to the project directory:
   ```bash
   cd "task 5"
   ```

2. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

1. Start the Flask application:
   ```bash
   python app.py
   ```

2. Open your web browser and navigate to:
   ```
   http://127.0.0.1:5000/
   ```

3. **Register/Login:** 
   - Click "Register" to create a new user account.
   - Switch to "Login" and authenticate.
4. **Dashboard:**
   - Click "Add New" to insert a new password entry. You can enter a Title, URL, Password, and Notes.
   - Use the Search Bar to quickly find entries by their Title.
   - Click the "Eye" icon to reveal a password securely, or the "Copy" icon to send it directly to your clipboard.
5. **Logout:** 
   - Click "Logout" in the top right corner. The application will immediately encrypt your active `.txt` file into a secure `.enc` file.

## Technical Details (Cryptography Used)

- **Bcrypt**: Used for hashing the user's master password for authentication (`crypto_utils.hash_password`).
- **PBKDF2 (HMAC-SHA256)**: Used as a Key Derivation Function. It takes the user's master password and a generated salt to derive a strong 256-bit key used for AES operations (`crypto_utils.derive_key`).
- **AES-GCM (Advanced Encryption Standard - Galois/Counter Mode)**: Used for authenticated encryption. It ensures both confidentiality and integrity of the data. It encrypts both the individual passwords inside the user's file and the user's file as a whole during logout.
