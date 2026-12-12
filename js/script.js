const WHATSAPP_NUMBER = "919950584429";
const html = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const siteHeader = document.querySelector(".site-header");
const menuToggle = document.getElementById("menuToggle");
const mobileNav = document.getElementById("mobileNav");
const customBuilder = document.getElementById("customBuilder");
const formMessage = document.getElementById("formMessage");
const selectionSummary = document.getElementById("selectionSummary");

const storedTheme = localStorage.getItem("zevra-theme");
if (storedTheme === "light" || storedTheme === "dark") html.dataset.theme = storedTheme;
function updateThemeButton() {
    const dark = html.dataset.theme === "dark";
    themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    themeToggle.innerHTML = dark ? '<i data-lucide="sun"></i>' : '<i data-lucide="moon"></i>';
    if (window.lucide) window.lucide.createIcons();
}
updateThemeButton();
themeToggle.addEventListener("click", () => {
    html.dataset.theme = html.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("zevra-theme", html.dataset.theme);
    updateThemeButton();
});

let previousScrollY = window.scrollY;
let scrollUpdatePending = false;
window.addEventListener(
    "scroll",
    () => {
        if (scrollUpdatePending) return;
        scrollUpdatePending = true;
        window.requestAnimationFrame(() => {
            const currentScrollY = window.scrollY;
            const scrollDelta = currentScrollY - previousScrollY;
            if (currentScrollY <= siteHeader.offsetHeight || scrollDelta < -6) {
                siteHeader.classList.remove("is-hidden");
            } else if (scrollDelta > 6 && !mobileNav.classList.contains("is-open")) {
                siteHeader.classList.add("is-hidden");
            }
            previousScrollY = currentScrollY;
            scrollUpdatePending = false;
        });
    },
    { passive: true },
);

menuToggle.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuToggle.innerHTML = open ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
    if (window.lucide) window.lucide.createIcons();
});
mobileNav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
        mobileNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.innerHTML = '<i data-lucide="menu"></i>';
        if (window.lucide) window.lucide.createIcons();
    }),
);

const revealObserver =
    "IntersectionObserver" in window
        ? new IntersectionObserver(
              (entries, observer) => {
                  entries.forEach((entry) => {
                      if (entry.isIntersecting) {
                          entry.target.classList.add("is-visible");
                          observer.unobserve(entry.target);
                      }
                  });
              },
              { threshold: 0.12, rootMargin: "0px 0px -25px 0px" },
          )
        : null;
document
    .querySelectorAll(".reveal")
    .forEach((el) => (revealObserver ? revealObserver.observe(el) : el.classList.add("is-visible")));

const packageServices = {
    "The Refresh": ["Brand identity", "Social media design"],
    "The Presence": ["Brand identity", "Website design", "Social media design"],
    "The Full Shift": ["Brand identity", "Website design", "Social media design", "Digital makeover"],
};
function selectedServices() {
    return [...document.querySelectorAll('input[name="service"]:checked')].map((input) => input.value);
}
function updateSummary() {
    const selected = selectedServices();
    const packageName = customBuilder.dataset.package;
    selectionSummary.textContent = selected.length
        ? `${packageName ? packageName + " · " : ""}${selected.length} ${selected.length === 1 ? "service" : "services"} selected: ${selected.join(", ")}.`
        : "Choose at least one service to build your brief.";
}
document.querySelectorAll("[data-choose-package]").forEach((button) =>
    button.addEventListener("click", () => {
        const name = button.dataset.choosePackage;
        document
            .querySelectorAll('input[name="service"]')
            .forEach((input) => (input.checked = packageServices[name].includes(input.value)));
        customBuilder.dataset.package = name;
        updateSummary();
        document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
    }),
);
document.querySelectorAll("[data-service]").forEach((link) =>
    link.addEventListener("click", () => {
        const wanted = link.dataset.service;
        const input = [...document.querySelectorAll('input[name="service"]')].find((item) => item.value === wanted);
        if (input) input.checked = true;
        delete customBuilder.dataset.package;
        updateSummary();
    }),
);
document.querySelectorAll('input[name="service"]').forEach((input) =>
    input.addEventListener("change", () => {
        delete customBuilder.dataset.package;
        updateSummary();
    }),
);

customBuilder.addEventListener("submit", (event) => {
    event.preventDefault();
    formMessage.textContent = "";
    const services = selectedServices();
    if (!services.length) {
        formMessage.textContent = "Choose at least one service to create your brief.";
        return;
    }
    if (!/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
        formMessage.textContent = "Add your WhatsApp number in js/script.js before publishing.";
        return;
    }
    const packageName = customBuilder.dataset.package || "Custom package";
    const budget = document.getElementById("budget").value;
    const timeline = document.getElementById("timeline").value;
    const message = [
        "Hello ZEVRA, I would like to discuss a project.",
        "",
        `Package: ${packageName}`,
        `Services: ${services.join(", ")}`,
        `Budget: ${budget}`,
        `Preferred start: ${timeline}`,
    ].join("\n");
    window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
        "_blank",
        "noopener,noreferrer",
    );
});

document.getElementById("year").textContent = new Date().getFullYear();
if (window.lucide) window.lucide.createIcons();
