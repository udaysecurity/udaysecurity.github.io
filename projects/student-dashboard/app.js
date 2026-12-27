const $ = id => document.getElementById(id);

// Saved data
function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
}
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

let tasks = load("tasks", []);
let subjects = load("subjects", []);

function el(tag, text = "", className = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;
    return node;
}
function button(text, label, onClick) {
    const b = el("button", text, "icon");
    b.setAttribute("aria-label", label);
    b.onclick = onClick;
    return b;
}

/* ---------- Tasks ---------- */
function renderTasks() {
    save("tasks", tasks);
    $("open-count").textContent = tasks.filter(t => !t.done).length;
    const today = new Date().toLocaleDateString("en-CA");
    const sorted = [...tasks].sort((a, b) => a.done - b.done || (a.due || "9999").localeCompare(b.due || "9999"));

    $("tasks").replaceChildren(...sorted.map(t => {
        const item = el("li");
        const box = el("input");
        box.type = "checkbox";
        box.checked = t.done;
        box.setAttribute("aria-label", "Done: " + t.text);
        box.onchange = () => { t.done = box.checked; renderTasks(); };

        const overdue = !t.done && t.due && t.due < today;
        const label = el("span", t.text + (t.due ? ` (due ${t.due})` : ""),
            "grow " + (t.done ? "done" : overdue ? "over" : ""));

        item.append(box, label, button("Delete", "Delete " + t.text, () => {
            tasks = tasks.filter(x => x !== t);
            renderTasks();
        }));
        return item;
    }));
}

$("task-form").addEventListener("submit", event => {
    event.preventDefault();
    const text = $("task").value.trim();
    if (!text) return;
    tasks.push({ text, due: $("due").value, done: false });
    event.target.reset();
    renderTasks();
});

/* ---------- Focus timer ---------- */
let length = 25 * 60;
let remaining = length, endTime = 0, timer = null;

const showTime = () => {
    const m = String(Math.floor(remaining / 60)).padStart(2, "0");
    const s = String(remaining % 60).padStart(2, "0");
    $("time").textContent = `${m}:${s}`;
    $("progress").style.width = (1 - remaining / length) * 100 + "%";
};
const stop = () => { clearInterval(timer); timer = null; $("start").textContent = "Start"; };

// Uses the end time, so the timer stays accurate in a background tab
function tick() {
    remaining = Math.max(0, Math.round((endTime - Date.now()) / 1000));
    showTime();
    if (remaining === 0) { stop(); $("time").textContent = "Done"; }
}

$("start").onclick = () => {
    if (timer) { tick(); stop(); return; }
    if (remaining === 0) remaining = length;
    endTime = Date.now() + remaining * 1000;
    timer = setInterval(tick, 250);
    $("start").textContent = "Pause";
    showTime();
};
$("reset").onclick = () => { stop(); remaining = length; showTime(); };

// Focus / break presets
document.querySelectorAll("[data-minutes]").forEach(preset => {
    preset.onclick = () => {
        stop();
        length = remaining = Number(preset.dataset.minutes) * 60;
        document.querySelectorAll("[data-minutes]").forEach(p => p.classList.toggle("on", p === preset));
        showTime();
    };
});

/* ---------- Attendance ---------- */
$("target").value = load("target", 75);

function advice(attended, total, target) {
    if (!total) return "No classes yet";
    if (attended * 100 < target * total) {
        const need = Math.ceil((target * total - 100 * attended) / (100 - target));
        return `Attend the next ${need} to reach ${target}%`;
    }
    const skip = Math.floor((100 * attended - target * total) / target);
    return `You can miss ${skip} and stay at ${target}% or more`;
}

function renderSubjects() {
    save("subjects", subjects);
    const target = Math.min(99, Math.max(1, Number($("target").value) || 75));

    const attended = subjects.reduce((sum, s) => sum + s.attended, 0);
    const total = subjects.reduce((sum, s) => sum + s.total, 0);
    $("overall").textContent = total ? Math.floor(attended / total * 100) + "%" : "—";

    $("subjects").replaceChildren(...subjects.map(s => {
        const item = el("li");
        const info = el("div", "", "grow");
        const percent = s.total ? Math.floor(s.attended / s.total * 100) : 0;
        const state = !s.total ? "" : s.attended * 100 < target * s.total ? "over" : "good";
        const bar = el("div", "", "bar");
        const fill = el("div", "", state);
        fill.style.width = percent + "%";
        bar.append(fill);
        info.append(el("strong", `${s.name}  ${percent}% (${s.attended}/${s.total})`), bar,
            el("p", advice(s.attended, s.total, target), "small muted"));

        item.append(info,
            button("Present", "Present in " + s.name, () => { s.attended++; s.total++; renderSubjects(); }),
            button("Absent", "Absent in " + s.name, () => { s.total++; renderSubjects(); }),
            button("Delete", "Delete " + s.name, () => {
                if (!confirm(`Delete ${s.name}?`)) return;
                subjects = subjects.filter(x => x !== s);
                renderSubjects();
            }));
        return item;
    }));
}

$("subject-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("subject").value.trim();
    if (!name) return;
    subjects.push({ name, attended: 0, total: 0 });
    event.target.reset();
    renderSubjects();
});
$("target").addEventListener("input", () => { save("target", $("target").value); renderSubjects(); });

/* ---------- Notes ---------- */
$("notes").value = load("notes", "");
$("notes").addEventListener("input", () => save("notes", $("notes").value));

renderTasks();
renderSubjects();
