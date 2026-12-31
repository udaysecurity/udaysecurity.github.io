// language: javascript, file: script.js

let data = null;

window.renderWithData = function (newData) {
    data = newData;
    if (typeof renderAll === "function") renderAll();
};

async function loadData() {
    const res = await fetch("data.json?t=" + Date.now(), { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load data.json");
    data = await res.json();
}

function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderNav() {
    const nav = document.getElementById("nav-links");
    if (!nav) return;
    nav.innerHTML = (data.nav || []).map(item =>
        `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
    ).join("");

    const resume = document.getElementById("resume-link");
    if (resume) {
        resume.href = data.resume || "#";
        resume.setAttribute("download", "");
    }

    const foot = document.getElementById("foot-links");
    if (foot) {
        foot.innerHTML = (data.footer?.links || []).map(l =>
            `<a href="${escapeHtml(l.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a>`
        ).join("") + `<a href="#home">Back to top</a>`;
    }
}

function renderHero() {
    const h = data.hero;
    const btns = (h.buttons || []).map(b => {
        const cls = b.style === "primary" ? "btn" : "btn plain";
        const ext = b.external ? ` target="_blank" rel="noopener noreferrer"` : "";
        return `<a class="${cls}" href="${escapeHtml(b.href)}"${ext}>${escapeHtml(b.label)}</a>`;
    }).join("");

    return `
    <div class="hero-band" id="home">
        <div class="wrap hero">
            <div>
                <p class="mono muted">${escapeHtml(h.eyebrow)}</p>
                <h1>${escapeHtml(h.name)}</h1>
                <p class="lead">${escapeHtml(h.lead)}</p>
                <div class="actions">${btns}</div>
            </div>
            <figure class="photo">
                <div class="crop"><img src="${escapeHtml(h.photo)}" alt="${escapeHtml(h.name)}"></div>
                <figcaption class="mono muted"><span>${escapeHtml(h.name)}</span><span>${escapeHtml(h.location)}</span></figcaption>
            </figure>
        </div>
    </div>`;
}

function renderSection(sec) {
    let inner = "";

    if (sec.type === "two-col") {
        const left = (sec.left || []).map(p => `<p>${escapeHtml(p)}</p>`).join("");
        const right = (sec.right || []).map(p => `<p>${escapeHtml(p)}</p>`).join("");
        inner = `<div class="two"><div>${left}</div><div>${right}</div></div>`;
    }

    if (sec.type === "rows") {
        const rows = (sec.rows || []).map(r =>
            `<div><h3>${escapeHtml(r.label)}</h3><p class="mono">${escapeHtml(r.value)}</p></div>`
        ).join("");
        const note = sec.note ? `<p class="note muted">${escapeHtml(sec.note)}</p>` : "";
        inner = `<div class="rows">${rows}</div>${note}`;
    }

    if (sec.type === "edu-rows") {
        const rows = (sec.rows || []).map((r, idx) => {
            let extra = "";
            if (r.tasks && r.tasks.length) {
                const items = r.tasks.map(task =>
                    `<li><a href="${escapeHtml(task.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(task.label)}</a></li>`
                ).join("");
                extra += `
                <button class="task-toggle" type="button" aria-expanded="false" aria-controls="task-panel-${idx}">
                    Tasks (${r.tasks.length}) <span class="chev">▾</span>
                </button>
                <div class="task-panel" id="task-panel-${idx}" hidden>
                    <ul class="task-items">${items}</ul>
                </div>`;
            }
            if (r.cert) {
                extra += `
                <div class="exp-cert">
                    <a class="cert-thumb" href="${escapeHtml(r.cert.pdf)}" target="_blank" rel="noopener noreferrer" aria-label="Open certificate">
                        <img src="${escapeHtml(r.cert.thumb)}" alt="Certificate preview" width="80" height="56">
                    </a>
                    <div class="cert-actions">
                        <a class="btn plain" href="${escapeHtml(r.cert.pdf)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.cert.label)}</a>
                    </div>
                </div>`;
            }

            return `
            <div>
                <div class="edu-mark">
                    <img class="edu-logo" src="${escapeHtml(r.logo)}" alt="${escapeHtml(r.logo_alt || "")}" width="40" height="40">
                    <span class="mono muted">${escapeHtml(r.mark)}</span>
                </div>
                <div>
                    <h3>${escapeHtml(r.title)}</h3>
                    <p class="muted">${escapeHtml(r.subtitle)}</p>
                    <p class="mono muted edu-meta">${escapeHtml(r.meta)}</p>
                    ${extra}
                </div>
            </div>`;
        }).join("");
        inner = `<div class="rows edu-rows">${rows}</div>`;
    }

    if (sec.type === "cert-rows") {
        const rows = (sec.rows || []).map(r => {
            const btns = (r.buttons || []).map(b =>
                `<a class="btn plain" href="${escapeHtml(b.href)}"${b.external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(b.label)}</a>`
            ).join("");
            return `
            <div>
                <div class="cert-mark">
                    <a class="cert-thumb" href="${escapeHtml(r.pdf)}" target="_blank" rel="noopener noreferrer" aria-label="Open certificate">
                        <img src="${escapeHtml(r.logo)}" alt="${escapeHtml(r.logo_alt || "")}" width="80" height="56">
                    </a>
                    <span class="mono muted">${escapeHtml(r.mark)}</span>
                </div>
                <div>
                    <h3>${escapeHtml(r.title)}</h3>
                    <p class="muted">${escapeHtml(r.subtitle)}</p>
                    <p class="muted">${escapeHtml(r.description)}</p>
                    <p class="mono muted edu-meta">${escapeHtml(r.meta)}</p>
                    <div class="actions cert-actions">${btns}</div>
                </div>
            </div>`;
        }).join("");
        inner = `<div class="rows cert-rows">${rows}</div>`;
    }

    if (sec.type === "project-rows") {
        const rows = (sec.rows || []).map(r => {
            const tags = (r.tags || []).map(t =>
                `<span class="tag mono muted">${escapeHtml(t)}</span>`
            ).join("");
            const btns = (r.buttons || []).map(b =>
                `<a class="btn plain" href="${escapeHtml(b.href)}"${b.external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(b.label)}</a>`
            ).join("");
            return `
            <div>
                <div class="edu-mark">
                    <img class="edu-logo" src="${escapeHtml(r.logo)}" alt="${escapeHtml(r.logo_alt || "")}" width="40" height="40">
                    <span class="mono muted">${escapeHtml(r.mark)}</span>
                </div>
                <div>
                    <h3>${escapeHtml(r.title)}</h3>
                    <p class="muted">${escapeHtml(r.subtitle)}</p>
                    <p class="muted">${escapeHtml(r.description)}</p>
                    <p class="mono muted edu-meta">${escapeHtml(r.meta)}</p>
                    <div class="actions cert-actions">${btns}</div>
                    <div class="tags">${tags}</div>
                </div>
            </div>`;
        }).join("");
        inner = `<div class="rows edu-rows project-rows">${rows}</div>`;
    }

    return `
    <section class="block" id="${escapeHtml(sec.id)}">
        <div class="wrap">
            <div class="head"><span class="mono">${escapeHtml(sec.number)}</span><h2>${escapeHtml(sec.title)}</h2></div>
            ${inner}
        </div>
    </section>`;
}

function renderContact() {
    const c = data.contact;
    const btns = (c.buttons || []).map(b => {
        const cls = b.style === "primary" ? "btn" : "btn plain";
        const ext = b.external ? ` target="_blank" rel="noopener noreferrer"` : "";
        return `<a class="${cls}" href="${escapeHtml(b.href)}"${ext}>${escapeHtml(b.label)}</a>`;
    }).join("");
    return `
    <section class="block contact" id="contact">
        <div class="wrap">
            <h2>${escapeHtml(c.title)}</h2>
            <p class="muted">${escapeHtml(c.subtitle)}</p>
            <div class="actions">${btns}</div>
        </div>
    </section>`;
}

function renderAll() {
    if (!data) return;

    document.getElementById("meta-title").textContent = data.meta?.title || document.title;
    document.getElementById("meta-desc").setAttribute("content", data.meta?.description || "");

    renderNav();

    const app = document.getElementById("app");
    app.innerHTML = renderHero() +
        (data.sections || []).map(renderSection).join("") +
        renderContact();

    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    document.querySelectorAll(".task-toggle").forEach(btn => {
        btn.addEventListener("click", () => {
            const panel = document.getElementById(btn.getAttribute("aria-controls"));
            const open = btn.getAttribute("aria-expanded") === "true";
            btn.setAttribute("aria-expanded", String(!open));
            if (panel) panel.hidden = open;
        });
    });
}

function initMobileNav() {
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");
    if (!menuToggle || !navLinks) return;

    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("active");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.addEventListener("click", e => {
        if (e.target.tagName === "A") {
            navLinks.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
}

function initBackground() {
    const bgImages = Array.from({ length: 10 }, (_, i) => `assets/bg/bg${i + 1}.webp`);
    const slides = document.querySelectorAll(".bg-slide");
    if (!slides.length) return;
    let currentSlide = 0;
    let imageIndex = 0;

    bgImages.forEach(src => { const img = new Image(); img.src = src; });

    slides[0].style.backgroundImage = `url("${bgImages[0]}")`;
    slides[0].classList.add("active");
    imageIndex = 1 % bgImages.length;

    setInterval(() => {
        const nextSlide = (currentSlide + 1) % slides.length;
        const nextImage = bgImages[imageIndex];
        slides[nextSlide].style.backgroundImage = `url("${nextImage}")`;
        slides[nextSlide].classList.add("active");
        slides[currentSlide].classList.remove("active");
        currentSlide = nextSlide;
        imageIndex = (imageIndex + 1) % bgImages.length;
    }, 8000);
}

(async function boot() {
    try {
        await loadData();
        initMobileNav();
        renderAll();
        initBackground();
    } catch (err) {
        console.error(err);
        document.getElementById("app").innerHTML = `<div class="wrap" style="padding:80px 0"><p>Could not load site data. Run via local server or check <code>data.json</code>.</p></div>`;
    }
})();