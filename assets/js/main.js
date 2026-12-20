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

  // Dismiss the mobile menu when interaction moves outside the navigation.
  document.addEventListener("pointerdown", (event) => {
    if (
      menuToggle.getAttribute("aria-expanded") === "true" &&
      !menuToggle.contains(event.target) &&
      !primaryNavigation.contains(event.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuToggle.focus();
    }
  });

  const desktopNavigation = window.matchMedia("(min-width: 1101px)");

  // A single indicator glides beneath the hovered or keyboard-focused link.
  const underlineLinks = [...primaryNavigation.querySelectorAll("a:not(.nav-cta)")];
  const underline = document.createElement("span");
  underline.className = "nav-underline";
  underline.setAttribute("aria-hidden", "true");
  primaryNavigation.append(underline);

  let activeUnderlineLink = null;
  const moveUnderline = (link) => {
    if (!desktopNavigation.matches || !link) return;

    const navRect = primaryNavigation.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const x = linkRect.left - navRect.left;
    const y = linkRect.bottom - navRect.top + 4;

    underline.style.width = `${linkRect.width}px`;
    underline.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    primaryNavigation.classList.add("has-underline");
    activeUnderlineLink = link;
  };

  underlineLinks.forEach((link) => {
    link.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") moveUnderline(link);
    });
    link.addEventListener("focus", () => moveUnderline(link));
  });

  primaryNavigation.addEventListener("pointerleave", () => {
    if (!primaryNavigation.contains(document.activeElement)) {
      primaryNavigation.classList.remove("has-underline");
      activeUnderlineLink = null;
    }
  });

  primaryNavigation.addEventListener("focusout", (event) => {
    if (!primaryNavigation.contains(event.relatedTarget)) {
      primaryNavigation.classList.remove("has-underline");
      activeUnderlineLink = null;
    }
  });

  window.addEventListener("resize", () => {
    if (!desktopNavigation.matches) {
      closeMenu();
      primaryNavigation.classList.remove("has-underline");
      activeUnderlineLink = null;
      return;
    }
    if (activeUnderlineLink) moveUnderline(activeUnderlineLink);
  }, { passive: true });
}

// Reveal content as it enters the viewport. Items are revealed again when
// they re-enter, so the motion works in both scroll directions.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const revealGroups = [
    [".hero-copy > *", ".hero-art"],
    [".intro-layout > *"],
    [".section-heading > *", ".service-card"],
    [".principles-title > *", ".principle-list article"],
    [".process-heading > *", ".process-steps article"],
    [".contact-copy > *"]
  ];

  const revealTargets = new Set();
  revealGroups.forEach((selectors) => {
    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((element) => revealTargets.add(element));
    });
  });

  const targets = [...revealTargets];
  if (!targets.length) return;

  // Reveal motion uses CSS translate, leaving transform available for hover interactions.
  // Apply a subtle stagger within each visual group without delaying long lists.
  revealGroups.forEach((selectors) => {
    const group = selectors.flatMap((selector) => [...document.querySelectorAll(selector)]);
    [...new Set(group)].forEach((element, index) => {
      element.classList.add("reveal-item");
      element.style.setProperty("--reveal-delay", `${Math.min(index, 4) * 85}ms`);
    });
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach((element) => element.classList.add("is-revealed"));
    return;
  }

  document.documentElement.classList.add("motion-ready");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-revealed", entry.isIntersecting);
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -7% 0px"
  });

  targets.forEach((element) => observer.observe(element));
})();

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


// Switch the embedded Google Maps view using verified Google Maps Place IDs.
(() => {
  const mapRoot = document.querySelector("[data-branch-map]");
  if (!mapRoot) return;

  const mapFrame = mapRoot.querySelector("#branch-map-iframe");
  const mapTitle = mapRoot.querySelector("#branch-map-title");
  const mapAddress = mapRoot.querySelector("#branch-map-address");
  const openMapLink = mapRoot.querySelector("#branch-map-open");
  const chatAdminLink = mapRoot.querySelector("#branch-map-chat");
  const branchButtons = [...mapRoot.querySelectorAll(".branch-map-button")];

  if (!mapFrame || !mapTitle || !mapAddress || !openMapLink || !chatAdminLink || !branchButtons.length) return;

  const branchHeader = mapRoot.querySelector(".branch-map-header");
  const branchHeaderBackgrounds = {
    Antasari: "https://github.com/GT4RS98/Jayanti-Management/blob/main/isometric-icons-3840x2160-25871.png?raw=true",
    "Jati Padang": "https://github.com/GT4RS98/Jayanti-Management/blob/main/isometric-icons-3840x2160-25871.png?raw=true",
    Kalimalang: "https://github.com/GT4RS98/Jayanti-Management/blob/main/isometric-icons-3840x2160-25871.png?raw=true",
    Cilenggang: "https://github.com/GT4RS98/Jayanti-Management/blob/main/isometric-icons-3840x2160-25871.png?raw=true"
  };
  const updateBranchHeaderBackground = (branchName) => {
    if (!branchHeader) return;
    const imageUrl = branchHeaderBackgrounds[branchName] || "";
    if (imageUrl) {
      branchHeader.style.setProperty("--branch-header-background", `url(${JSON.stringify(imageUrl)})`);
    } else {
      branchHeader.style.removeProperty("--branch-header-background");
    }
    branchHeader.dataset.branch = branchName;
  };

  updateBranchHeaderBackground(mapTitle.textContent.trim());

  branchButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const { branchName, branchAddress, mapUrl, openUrl, chatUrl } = button.dataset;
      if (!branchName || !branchAddress || !mapUrl || !openUrl || !chatUrl) return;

      updateBranchHeaderBackground(branchName);
      mapFrame.src = mapUrl;
      mapFrame.title = `Peta lokasi Jayanti Kaki Kaki cabang ${branchName}`;
      mapTitle.textContent = branchName;
      mapAddress.textContent = branchAddress;
      openMapLink.href = openUrl;
      const bookingMessage = `Halo Admin Jayanti cabang ${branchName}, saya ingin booking jadwal pemeriksaan mobil.`;
      chatAdminLink.href = `${chatUrl}?text=${encodeURIComponent(bookingMessage)}`;
      chatAdminLink.textContent = "Booking via WhatsApp ↗";
      chatAdminLink.setAttribute("aria-label", `Booking melalui WhatsApp admin cabang ${branchName}`);

      branchButtons.forEach((item) => {
        const isActive = item === button;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });
    });
  });
})();
