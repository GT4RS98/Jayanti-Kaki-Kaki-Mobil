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
    "Jati Padang": "",
    Kalimalang: "",
    Cilenggang: ""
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


// Promo carousel and compact announcement. Only explicitly active, dated
// promotions are published; draft records remain invisible to visitors.
(() => {
  const section = document.querySelector("#promo");
  const track = document.querySelector("[data-promo-track]");
  const emptyState = document.querySelector("[data-promo-empty]");
  const controls = document.querySelector("[data-promo-controls]");
  const disclaimer = document.querySelector("[data-promo-disclaimer]");
  const notice = document.querySelector("[data-promo-notice]");
  if (!section || !track || !emptyState || !controls || !notice) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isValidDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || "");
  const isCurrentPromotion = (promo) => {
    if (!promo || promo.status !== "active" || !isValidDate(promo.startDate) || !isValidDate(promo.endDate)) return false;
    const start = new Date(`${promo.startDate}T00:00:00`);
    const end = new Date(`${promo.endDate}T23:59:59`);
    return !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && start <= today && end >= today && end >= start;
  };

  const makeElement = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const formatDate = (value) => new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric"
  }).format(new Date(`${value}T00:00:00`));

  const renderPromotion = (promo) => {
    const card = makeElement("article", "promo-card");
    const imageLink = makeElement("a", "promo-card-image-link");
    imageLink.href = promo.image;
    imageLink.target = "_blank";
    imageLink.rel = "noopener noreferrer";
    imageLink.setAttribute("aria-label", `Buka poster ${promo.title}`);

    const image = makeElement("img", "promo-card-image");
    image.src = promo.image;
    image.alt = promo.imageAlt || `Poster ${promo.title} Jayanti Kaki Kaki Mobil`;
    image.loading = "lazy";
    image.decoding = "async";
    imageLink.append(image);
    card.append(imageLink);

    const content = makeElement("div", "promo-card-content");
    content.append(makeElement("p", "promo-card-eyebrow", "PROMO JAYANTI"));
    content.append(makeElement("h3", "promo-card-title", promo.title));
    if (promo.description) content.append(makeElement("p", "promo-card-description", promo.description));

    const dateText = `Berlaku ${formatDate(promo.startDate)} – ${formatDate(promo.endDate)}`;
    content.append(makeElement("p", "promo-card-date", dateText));
    if (Array.isArray(promo.branches) && promo.branches.length) {
      content.append(makeElement("p", "promo-card-branches", `Cabang: ${promo.branches.join(", ")}`));
    }

    const details = makeElement("details", "promo-terms");
    const summary = makeElement("summary", "", "Syarat & Ketentuan");
    details.append(summary);
    const terms = makeElement("ul", "promo-terms-list");
    (Array.isArray(promo.terms) && promo.terms.length ? promo.terms : ["Hubungi admin Jayanti untuk memastikan ketentuan promo sebelum melakukan pemesanan."]).forEach((term) => {
      terms.append(makeElement("li", "", String(term)));
    });
    details.append(terms);
    content.append(details);

    const claim = makeElement("a", "promo-claim", "Tanya Admin ↗");
    const message = `Halo Admin Jayanti, saya ingin bertanya tentang promo: ${promo.title}.`;
    claim.href = `https://wa.me/6281908335809?text=${encodeURIComponent(message)}`;
    claim.target = "_blank";
    claim.rel = "noopener noreferrer";
    content.append(claim);
    card.append(content);
    return card;
  };

  const closeButton = notice.querySelector("[data-promo-notice-close]");
  const noticeText = notice.querySelector("[data-promo-notice-text]");
  const noticeLink = notice.querySelector("[data-promo-notice-link]");
  const noticeDismissedKey = "jayanti-promo-notice-dismissed";
  closeButton?.addEventListener("click", () => {
    notice.hidden = true;
    try { sessionStorage.setItem(noticeDismissedKey, "1"); } catch (_) {}
  });
  noticeLink?.addEventListener("click", () => {
    section.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  });

  const moveTrack = (direction) => {
    const card = track.querySelector(".promo-card");
    if (!card) return;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 20;
    track.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  };
  controls.querySelector("[data-promo-prev]")?.addEventListener("click", () => moveTrack(-1));
  controls.querySelector("[data-promo-next]")?.addEventListener("click", () => moveTrack(1));

  fetch("./assets/data/promotions.json", { cache: "no-cache" })
    .then((response) => {
      if (!response.ok) throw new Error("Promo data could not be loaded");
      return response.json();
    })
    .then((data) => {
      const promotions = Array.isArray(data.promotions) ? data.promotions.filter(isCurrentPromotion) : [];
      promotions.sort((a, b) => (a.priority || 0) - (b.priority || 0));
      if (!promotions.length) {
        emptyState.hidden = false;
        return;
      }

      emptyState.hidden = true;
      controls.hidden = promotions.length < 2;
      disclaimer.hidden = false;
      promotions.forEach((promo) => track.append(renderPromotion(promo)));

      const firstPromo = promotions[0];
      if (noticeText) noticeText.textContent = promotions.length === 1
        ? firstPromo.title
        : `${promotions.length} penawaran sedang berlangsung`;
      let dismissed = false;
      try { dismissed = sessionStorage.getItem(noticeDismissedKey) === "1"; } catch (_) {}
      notice.hidden = dismissed;
    })
    .catch((error) => {
      console.warn("Promo Jayanti tidak dapat dimuat:", error);
      emptyState.hidden = false;
    });
})();
