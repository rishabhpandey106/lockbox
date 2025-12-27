import { encryptValue } from "../crypto/crypto.js";
import { saveToDB } from "../api/api.js";

document.getElementById("saveBtn").onclick = async () => {
    const master = document.getElementById("master").value.trim();
    const site = document.getElementById("site").value.trim();
    const user = document.getElementById("username").value.trim();
    const pass = document.getElementById("password").value.trim();

    if (!master || !site || !user || !pass)
        return alert("Missing fields");

    const encryptedUser = await encryptValue(master, user);
    const encryptedPass = await encryptValue(master, pass);

    const entry = {
        site,
        username: encryptedUser.ciphertext,
        password: encryptedPass.ciphertext,
        saltU: encryptedUser.salt,
        saltP: encryptedPass.salt,
        ivU: encryptedUser.iv,
        ivP: encryptedPass.iv,
        createdAt: Date.now()
    };

    console.log(entry)

    chrome.storage.local.get(["passwords"], (res) => {
        const list = res.passwords || [];
        list.push(entry);
        chrome.storage.local.set({ passwords: list });
    });

    await saveToDB(entry);

    alert("Saved.");
};

document.getElementById("vaultBtn").onclick = () => {
    chrome.tabs.create({
        url: chrome.runtime.getURL("vault/vault.html")
    });
};
