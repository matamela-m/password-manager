const API = "http://127.0.0.1:5000";

async function unlock() {
    const master = document.getElementById("master").value;

    const res = await fetch(`${API}/unlock`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ master_password: master })
    });

    const data = await res.json();
    if (data.success) window.location.href = "vault.html";
    else alert("Invalid master password");
}

async function create() {
    const master = document.getElementById("master").value;

    await fetch(`${API}/create`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ master_password: master })
    });

    alert("Vault created! Please unlock.");
}
