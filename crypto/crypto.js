// ----------------------
// BASE64 HELPERS
// ----------------------

function toBase64(bytes) {
    return btoa(String.fromCharCode(...bytes));
}

function fromBase64(str) {
    return Uint8Array.from(atob(str), c => c.charCodeAt(0));
}

// ----------------------
// KEY DERIVATION
// ----------------------

async function getKeyFromMaster(masterPassword, salt) {
    const enc = new TextEncoder();

    const baseKey = await crypto.subtle.importKey(
        "raw",
        enc.encode(masterPassword),
        "PBKDF2",
        false,
        ["deriveKey"]
    );

    return crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt,
            iterations: 300_000,
            hash: "SHA-256"
        },
        baseKey,
        {
            name: "AES-GCM",
            length: 256
        },
        false,
        ["encrypt", "decrypt"]
    );
}

// ----------------------
// ENCRYPT
// ----------------------

async function encryptValue(masterPassword, plaintext) {
    const enc = new TextEncoder();

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await getKeyFromMaster(masterPassword, salt);

    const ciphertext = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        enc.encode(plaintext)
    );

    return {
        ciphertext: toBase64(new Uint8Array(ciphertext)),
        salt: toBase64(salt),
        iv: toBase64(iv)
    };
}

// ----------------------
// DECRYPT
// ----------------------

async function decryptValue(masterPassword, entry, type) {
    const dec = new TextDecoder();

    const isPassword = type === "password";

    const ciphertext = fromBase64(isPassword ? entry.password : entry.username);
    const salt = fromBase64(isPassword ? entry.saltP : entry.saltU);
    const iv = fromBase64(isPassword ? entry.ivP : entry.ivU);

    const key = await getKeyFromMaster(masterPassword, salt);

    const plaintext = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        key,
        ciphertext
    );

    return dec.decode(plaintext);
}

export { encryptValue, decryptValue };
