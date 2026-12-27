// language: javascript, file: script.js
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", isOpen);
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});

document.querySelectorAll(".reveal").forEach(element => {
    observer.observe(element);
});

document.getElementById("year").textContent = new Date().getFullYear();

const taskToggle = document.querySelector(".task-toggle");
const taskPanel = document.getElementById("task-panel");

if (taskToggle && taskPanel) {
    taskToggle.addEventListener("click", () => {
        const open = taskToggle.getAttribute("aria-expanded") === "true";
        taskToggle.setAttribute("aria-expanded", String(!open));
        taskPanel.hidden = open;
    });
}

const bgImages = Array.from({ length: 10 }, (_, i) => `assets/bg/bg${i + 1}.webp`);
const slides = document.querySelectorAll(".bg-slide");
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