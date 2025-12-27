import { decryptValue } from "../crypto/crypto.js";
import { loadFromDB, saveToDB } from "../api/api.js";
import { encryptValue } from "../crypto/crypto.js";

let entries = [];           // All entries from DB
let masterKey = "";         // Cached master password
let currentEntryId = null;  // For edit modal

document.getElementById("unlockBtn").onclick = async () => {
    masterKey = document.getElementById("master").value.trim();
    if (!masterKey) return alert("Enter master password");

    entries = await loadFromDB();
    renderEntries(entries);
};

document.getElementById("search").oninput = (e) => {
    const q = e.target.value.toLowerCase();
    const filtered = entries.filter(en => en.site.toLowerCase().includes(q));
    renderEntries(filtered);
};

function renderEntries(list) {
    const container = document.getElementById("entries");
    container.innerHTML = "";

    list.forEach((entry, i) => {
        const box = document.createElement("div");
        box.className = "entry";

        box.innerHTML = `
            <b>Site:</b> ${entry.site}<br>
            <b>User:</b> <span id="user-${i}">••••••••</span><br>
            <b>Password:</b> <span id="pass-${i}">••••••••</span><br>

            <div class="entry-buttons">
                <button data-id="${i}" class="decryptBtn">Decrypt</button>
                <button data-id="${i}" class="editBtn">Edit</button>
                <button data-id="${i}" class="delBtn">Delete</button>
            </div>
        `;

        container.appendChild(box);
    });
}

document.addEventListener("click", async (e) => {

    // Decrypt button
    if (e.target.classList.contains("decryptBtn")) {
        const id = e.target.dataset.id;
        decryptEntry(id);
    }

    // Delete button
    if (e.target.classList.contains("delBtn")) {
        const id = e.target.dataset.id;
        deleteEntry(id);
    }

    // Edit button
    if (e.target.classList.contains("editBtn")) {
        const id = e.target.dataset.id;
        openEditModal(id);
    }
});

async function decryptEntry(id) {
    const entry = entries[id];

    const userSpan = document.getElementById("user-" + id);
    const passSpan = document.getElementById("pass-" + id);

    try {
        const u = await decryptValue(masterKey, entry, "username");
        const p = await decryptValue(masterKey, entry, "password");

        userSpan.innerText = u;
        passSpan.innerText = p;
    } catch {
        userSpan.innerText = "(wrong master)";
        passSpan.innerText = "(wrong master)";
    }
}

async function deleteEntry(id) {
    const entry = entries[id];

    if (!confirm("Delete entry?")) return;

    await fetch(`http://localhost:5000/passwords/${entry._id}`, {
        method: "DELETE"
    });

    entries = await loadFromDB();
    renderEntries(entries);
}

function openEditModal(id) {
    const entry = entries[id];
    currentEntryId = entry._id;

    document.getElementById("editSite").value = entry.site;
    document.getElementById("editUsername").placeholder = "username";
    document.getElementById("editPassword").placeholder = "password";

    document.getElementById("editModal").style.display = "block";
}


document.getElementById("saveEdit").onclick = async () => {
    const site = document.getElementById("editSite").value;
    const username = document.getElementById("editUsername").value;
    const password = document.getElementById("editPassword").value;

    // await fetch(`http://localhost:5000/passwords/${currentEntryId}`, {
    //     method: "PUT",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({ site, username, password })
    // });

    // document.getElementById("editModal").style.display = "none";

    // entries = await loadFromDB();
    // renderEntries(entries);
};

document.getElementById("cancelEdit").onclick = () => {
    document.getElementById("editModal").style.display = "none";
};

