const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");

if (menuToggle && primaryNavigation) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka navigasi");
    primaryNavigation.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute(
      "aria-label",
      isExpanded ? "Buka navigasi" : "Tutup navigasi"
    );
    primaryNavigation.classList.toggle("is-open", !isExpanded);
  });

  primaryNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1101px)").matches) closeMenu();
  });

  // One indicator travels between desktop navigation links.
  const underlineLinks = [...primaryNavigation.querySelectorAll("a:not(.nav-cta)")];
  const underline = document.createElement("span");
  underline.className = "nav-underline";
  underline.setAttribute("aria-hidden", "true");
  primaryNavigation.append(underline);

  const moveUnderline = (link) => {
    if (!window.matchMedia("(min-width: 1101px)").matches || !link) return;
    const navRect = primaryNavigation.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    underline.style.width = `${linkRect.width}px`;
    underline.style.top = `${linkRect.bottom - navRect.top + 5}px`;
    underline.style.transform = `translateX(${linkRect.left - navRect.left}px)`;
    primaryNavigation.classList.add("has-underline");
  };

  underlineLinks.forEach((link) => {
    link.addEventListener("pointerenter", () => moveUnderline(link));
    link.addEventListener("focus", () => moveUnderline(link));
  });

  primaryNavigation.addEventListener("pointerleave", () => {
    primaryNavigation.classList.remove("has-underline");
  });

  primaryNavigation.addEventListener("focusout", (event) => {
    if (!primaryNavigation.contains(event.relatedTarget)) {
      primaryNavigation.classList.remove("has-underline");
    }
  });

  window.addEventListener("resize", () => {
    primaryNavigation.classList.remove("has-underline");
  });
}

const yearElement = document.querySelector("[data-year]");
if (yearElement) yearElement.textContent = String(new Date().getFullYear());


const backToTopButton = document.querySelector(".back-to-top");

if (backToTopButton) {
  const updateBackToTopVisibility = () => {
    backToTopButton.classList.toggle("is-visible", window.scrollY > 400);
  };

  window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
  updateBackToTopVisibility();

  backToTopButton.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  });
}
