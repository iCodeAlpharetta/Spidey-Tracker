

const KEY = "spidey-tracker-v2";
const CENTER = [33.7756, -84.3963];
const COLORS = { sighting: "#d3182f", event: "#1d3fa8", bagel: "#e8a317" };
const LABEL = { sighting: "Sighting", event: "Event", bagel: "Bagel run" };

let items = [
    { id: 1, kind: "sighting", title: "Swinging past Centennial Olympic Park", lat: 33.7606, lng: -84.3933, when: "2 min ago" },
    { id: 2, kind: "bagel", title: "Everything bagel, no onions", lat: 33.7726, lng: -84.3655, when: "18 min ago"}
];





try {
    const saved = localStorage.getItem(KEY);
    if (saved) items = JSON.parse(saved);
} catch (e) {}

function save() {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
}


let filter = "all";
let selected = null;
let draft = null;

const list = document.getElementById("list");
const hint = document.getElementById("hint");


const map = L.map("map").setView(CENTER, 13);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

const pins = L.layerGroup().addTo(map);

function visibleItems() {
    return items.filter(i => filter === "all" || i.kind === filter);
}


function drawMap() {
    pins.clearLayers();

    visibleItems().forEach(i => {
        const dot = L.circleMarker([i.lat, i.lng], {
            radius: selected === i.id ? 13 : 9,
            color: "#ffffff",
            weight: 2,
            fillColor: COLORS[i.kind],
            fillOpacity: 1,
            bubblingMouseEvents: false
        }).addTo(pins);
        dot.bindPopup("<b></b><br><small></small>");
        dot.on("click", () => pick(i.id, false));
        dot.on("popupopen", e => {
            const node = e.popup.getElement();
            node.querySelector("b").textContent = i.title;
            node.querySelector("small").textContent = LABEL[i.kind] + " – " + i.when;
        });
        if (selected === i.id) dot.openPopup();
    });


    if (draft) {
        L.circleMarker([draft.lat, draft.lng], {
            radius: 10, color: "#17141f", weight: 2, dashArray: "3 3",
            fillOpacity: 0, bubblingMouseEvents: false
        });addTo(pins);
    }
}

function drawList() {
    list.innerHTML = "";
    const shown = visibleItems();

    if (!shown.length) {
        list.innerHTML = '<li style="padding:14px;color:var(--mute)">Nothing here yet. Click on the map to add a report.</li>';
        return;
    }

    shown.forEach(i => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        if (selected === i.id) btn.setAttribute("aria-current", "true");
        btn.innerHTML = "<b></b><small></small>";
        btn.firstChild.textContent = i.title;
        btn.lastChild.textContent = LABEL[i.kind] + " – " + i.when;
        btn.onclick = () => pick(i.id, true);
        li.appendChild(btn);
        list.appendChild(li);
    });
}

function render() {
    drawMap();
    drawList();
}



function pick(id, pan) {
    selected = id;
    if (pan) {
        const it = items.find(i => i.id === id);
        if (it) map.setView([it.lat, it.lng], Math.max(map.getZoom(), 14));
    }
    render();
}









document.getElementById("filters").addEventListener("click", e => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    filter = btn.dataset.k;
    document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c === btn));
    render();
});

map.on("click", e => {
    draft = { lat: +e.latlng.lat.toFixed(5), lng: +e.latlng.lng.toFixed(5) };
    hint.textContent = "Pin placed. Describe it in the form and add your report,";
    render();
});

document.getElementById("form").addEventListener("submit", e => {
    e.preventDefault();
    if (!draft) {
        hint.textContent = "Click on the map first to choose where it happened.";
        return;
    }
    const id = Date.now();
    items.unshift({
        id,
        kind: document.getElementById("kind").value,
        title: document.getElementById("title").value.trim(),
        lat: draft.lat,
        lng: draft.lng,
        when: "Just now"
    });
    draft = null;
    selected = id;
    e.target.reset();
    save();
    hint.textContent = "Report added. Click on the map to add another.";
    render();
});

render();
