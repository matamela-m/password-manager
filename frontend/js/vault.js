const API = "http://127.0.0.1:5000";
let cachedServices = [];

function logout() {
    window.location.href = "index.html";
}

/* ---------------- PASSWORD GENERATOR ---------------- */

async function generatePassword() {
    const length = parseInt(document.getElementById("length").value);
    const symbols = document.getElementById("symbols").checked;

    const res = await fetch(`${API}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ length, symbols })
    });

    const data = await res.json();
    document.getElementById("password").value = data.password;
}

/* ---------------- LOAD & RENDER ---------------- */

async function load() {
    const res = await fetch(`${API}/entries`);
    cachedServices = await res.json();
    render(cachedServices);
}

function render(services) {
    const list = document.getElementById("list");
    list.innerHTML = "";

    services.forEach(service => {
        const li = document.createElement("li");
        li.className = "list-group-item entry-item";
        li.dataset.service = service.toLowerCase();

        li.innerHTML = `
            <div class="d-flex justify-content-between align-items-center">
                <strong>${service}</strong>
                <div>
                    <button class="btn btn-sm btn-outline-primary me-1"
                        onclick="toggleReveal('${service}', this)">Reveal</button>
                    <button class="btn btn-sm btn-outline-danger"
                        onclick="del('${service}')">Delete</button>
                </div>
            </div>

            <div class="mt-2 text-muted small d-none" id="details-${service}">
                <div>
                    Username:
                    <span id="user-${service}"></span>
                    <button class="btn btn-sm btn-link"
                        onclick="copyText('user-${service}')">Copy</button>
                </div>
                <div>
                    Password:
                    <span id="pass-${service}"></span>
                    <button class="btn btn-sm btn-link"
                        onclick="copyText('pass-${service}')">Copy</button>
                </div>
            </div>
        `;

        list.appendChild(li);
    });
}

/* ---------------- REVEAL / HIDE ---------------- */

async function toggleReveal(service, btn) {
    const details = document.getElementById(`details-${service}`);

    if (!details.classList.contains("d-none")) {
        details.classList.add("d-none");
        btn.textContent = "Reveal";
        return;
    }

    const res = await fetch(`${API}/entry/${service}`);
    const data = await res.json();

    document.getElementById(`user-${service}`).textContent = data.username;
    document.getElementById(`pass-${service}`).textContent = data.password;

    details.classList.remove("d-none");
    btn.textContent = "Hide";
}

/* ---------------- COPY TO CLIPBOARD ---------------- */

function copyText(elementId) {
    const text = document.getElementById(elementId).textContent;
    navigator.clipboard.writeText(text);
}

/* ---------------- SEARCH / FILTER ---------------- */

function filterEntries() {
    const query = document.getElementById("search").value.toLowerCase();
    document.querySelectorAll(".entry-item").forEach(item => {
        item.style.display = item.dataset.service.includes(query) ? "" : "none";
    });
}

/* ---------------- ADD / DELETE ---------------- */

async function add() {
    await fetch(`${API}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            service: service.value,
            username: username.value,
            password: password.value || null
        })
    });

    service.value = "";
    username.value = "";
    password.value = "";

    load();
}

async function del(service) {
    await fetch(`${API}/delete/${service}`, { method: "DELETE" });
    load();
}

load();
