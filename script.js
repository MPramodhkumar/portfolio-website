document.documentElement.classList.add("js");

const menuToggle = document.querySelector("#menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const themeToggle = document.querySelector("#theme-toggle");
const progressBar = document.querySelector("#scroll-progress");
const backToTop = document.querySelector("#back-to-top");

function closeNavigation() {
    navigation?.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation menu");
}

menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    navigation?.classList.toggle("is-open", isOpen);
});

navigation?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNavigation();
});

themeToggle?.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    const label = nextTheme === "light" ? "Switch to dark theme" : "Switch to light theme";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.setAttribute("title", label);
    themeToggle.querySelector(".theme-icon").textContent = nextTheme === "light" ? "☾" : "☼";
    document.querySelector('meta[name="theme-color"]').content = nextTheme === "light" ? "#f5f7fc" : "#090d18";
});

const header = document.querySelector(".site-header");
let scrollScheduled = false;

function updateScrollState() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    header.classList.toggle("is-scrolled", window.scrollY > 20);
    backToTop.classList.toggle("is-visible", window.scrollY > 650);
    scrollScheduled = false;
}

function scheduleScrollState() {
    if (scrollScheduled) return;
    scrollScheduled = true;
    window.requestAnimationFrame(updateScrollState);
}

window.addEventListener("scroll", scheduleScrollState, { passive: true });
window.addEventListener("resize", scheduleScrollState);
updateScrollState();

backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const typedRole = document.querySelector("#typed-role");

if (typedRole && !reducedMotion) {
    const phrases = ["reliable backend systems", "useful AI workflows", "well-designed APIs"];
    let phraseIndex = 0;
    let characterIndex = 0;
    let deleting = false;

    function typeNextCharacter() {
        const phrase = phrases[phraseIndex];
        characterIndex += deleting ? -1 : 1;
        typedRole.textContent = phrase.slice(0, characterIndex);

        let delay = deleting ? 38 : 68;
        if (!deleting && characterIndex === phrase.length) {
            deleting = true;
            delay = 1450;
        } else if (deleting && characterIndex === 0) {
            deleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            delay = 320;
        }

        window.setTimeout(typeNextCharacter, delay);
    }

    window.setTimeout(typeNextCharacter, 450);
}

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    }, { rootMargin: "0px 0px -45px 0px", threshold: 0.08 });

    revealElements.forEach((element) => revealObserver.observe(element));
} else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
}

const sectionLinks = [...document.querySelectorAll("#primary-navigation a[href^='#']")];
const observedSections = sectionLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

if ("IntersectionObserver" in window && observedSections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            sectionLinks.forEach((link) => {
                link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
            });
        });
    }, { rootMargin: "-30% 0px -60% 0px" });

    observedSections.forEach((section) => sectionObserver.observe(section));
}

const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");
const projectResults = document.querySelector("#project-results");

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const filter = button.dataset.filter;
        let visibleCount = 0;

        filterButtons.forEach((filterButton) => {
            const isSelected = filterButton === button;
            filterButton.classList.toggle("is-active", isSelected);
            filterButton.setAttribute("aria-pressed", String(isSelected));
        });

        projectCards.forEach((card) => {
            const categories = card.dataset.category.split(" ");
            const isVisible = filter === "all" || categories.includes(filter);
            card.hidden = !isVisible;
            if (isVisible) visibleCount += 1;
        });

        projectResults.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}`;
    });
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
