const $ = id => document.getElementById(id);

// Saved data
function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
}
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

let expenses = load("expenses", []);

const money = n => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

// Local date as YYYY-MM-DD (toISOString would use UTC)
const today = new Date().toLocaleDateString("en-CA");
$("date").value = today;
$("month").value = today.slice(0, 7);
$("budget").value = load("budget", "");

// Creates an element. textContent keeps typed text from running as HTML.
function el(tag, text = "", className = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;
    return node;
}

function render() {
    const shown = expenses
        .filter(e => e.date.startsWith($("month").value))
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const total = shown.reduce((sum, e) => sum + e.amount, 0);
    $("total").textContent = money(total);

    const budget = Number($("budget").value);
    const left = budget - total;
    $("left-label").textContent = budget && left < 0 ? "Over budget by" : "Budget left";
    $("left").textContent = budget ? money(Math.abs(left)) : "—";
    $("left").className = "big" + (budget ? (left < 0 ? " over" : " good") : "");

    const byCategory = {};
    shown.forEach(e => byCategory[e.category] = (byCategory[e.category] || 0) + e.amount);
    $("breakdown").replaceChildren(...Object.entries(byCategory)
        .sort((a, b) => b[1] - a[1])
        .flatMap(([name, value]) => {
            const percent = value / total * 100;
            const bar = el("div", "", "bar");
            const fill = el("div");
            fill.style.width = percent + "%";
            bar.append(fill);
            return [el("p", `${name}  ${money(value)} (${Math.round(percent)}%)`, "small"), bar];
        }));
    if (!shown.length) $("breakdown").append(el("p", "Add an expense to see the split.", "small muted"));

    $("list").replaceChildren(...shown.map(e => {
        const item = el("li");
        const info = el("div", "", "grow");
        info.append(el("p", e.title), el("p", `${e.category} · ${e.date}`, "small muted"));
        const remove = el("button", "Delete", "icon");
        remove.setAttribute("aria-label", "Delete " + e.title);
        remove.onclick = () => {
            expenses = expenses.filter(x => x.id !== e.id);
            save("expenses", expenses);
            render();
        };
        item.append(info, el("strong", money(e.amount), "mono"), remove);
        return item;
    }));
    if (!shown.length) $("list").append(el("li", "No expenses this month.", "muted"));
}

$("expense-form").addEventListener("submit", event => {
    event.preventDefault();
    const title = $("title").value.trim();
    if (!title) return;
    expenses.push({ id: Date.now(), title, amount: Number($("amount").value),
        category: $("category").value, date: $("date").value });
    save("expenses", expenses);
    $("month").value = $("date").value.slice(0, 7);
    $("title").value = $("amount").value = "";
    render();
});

$("month").addEventListener("input", render);
$("budget").addEventListener("input", () => { save("budget", $("budget").value); render(); });

$("export").addEventListener("click", () => {
    // Quote each cell, and stop spreadsheets treating typed text as a formula
    const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const rows = [["Date", "Description", "Category", "Amount"],
        ...expenses.map(e => [e.date, e.title, e.category, e.amount])];
    const link = el("a");
    link.href = URL.createObjectURL(new Blob([rows.map(r => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    link.download = "expenses.csv";
    link.click();
});

render();
