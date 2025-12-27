
const BASE_URL = "http://localhost:5000";

export async function saveToDB(entry) {
    return fetch(BASE_URL + "/passwords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry)
    });
}

export async function loadFromDB() {
    const res = await fetch(BASE_URL + "/passwords");
    return res.json();
}
