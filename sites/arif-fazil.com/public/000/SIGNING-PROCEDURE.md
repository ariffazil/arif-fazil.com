# SIGNING PROCEDURE — GENESIS-ANNEX-001

**Status of this file: guidance only. It is not signed, not sealed, and confers no authority.**

## 1. What is to be signed

    file      /var/www/html/000/first-act-of-creation.json
    sha256    e9fbc7e3c2279b56a8e0e5c01a468a825197b0cbbda2d357c56f6e3fb03629ae
    bytes     sign these exact bytes, unchanged, no reformatting

Reference (already signed, must NOT be touched): genesis-statement.json sha256 00ce015da8065f5077c70073515a80e38da6e4455f26011859fb57f346ef616e

## 2. Where to sign

On the offline machine that holds the root key for did:web:arif-fazil.com#genesis-2026.
Produce a **detached** signature. Do not move the key to this host, do not paste it into chat,
do not generate a substitute key.

    gpg --detach-sign --armor first-act-of-creation.json      # or your ed25519 equivalent

## 3. What to upload

Upload **only** the detached signature, as:

    /var/www/html/000/first-act-of-creation.json.sig

Do not upload a modified JSON. If the JSON changes by one byte the hash above is void and the
signature will (correctly) fail.

## 4. What happens after upload

Hermes runs the verification against the published DID key and reports the raw output.
Only if that verification passes does the status change, and it changes in a **separate
commit and receipt** — never silently, never in the same pass as the upload.

    expected after a passing verification:
      status  ->  SIGNED ANNEX
      signed_at, key_id, and the message digest recorded in a new receipt

Until then, the file says UNSIGNED ANNEX and this procedure remains a note.
