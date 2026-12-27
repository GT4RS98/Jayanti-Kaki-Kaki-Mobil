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

// Calm, one-way reveal: each element animates once when it first enters view.
// Keeping the revealed state avoids flicker when the user scrolls back and forth.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealGroups = [
    [".hero-copy > *", ".hero-art"],
    [".intro-layout > *"],
    [".section-heading > *", ".service-card"],
    [".booking-heading > *", ".booking-steps li"],
    [".promo-heading > *"],
    [".process-heading > *"],
    [".branch-map"],
    [".contact-copy > *"],
    [".footer-main > *"]
  ];

  const targets = new Set();
  revealGroups.forEach((selectors) => {
    const group = [...new Set(selectors.flatMap((selector) => [...document.querySelectorAll(selector)]))];
    group.forEach((element, index) => {
      targets.add(element);
      if (!reduceMotion) {
        element.classList.add("reveal-item");
        element.style.setProperty("--reveal-delay", `${Math.min(index, 3) * 70}ms`);
      }
    });
  });

  if (!targets.size) return;
  if (reduceMotion || !("IntersectionObserver" in window)) {
    targets.forEach((element) => element.classList.add("is-revealed"));
    return;
  }

  document.documentElement.classList.add("motion-ready");
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-revealed");
      activeObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.08,
    rootMargin: "0px 0px -8% 0px"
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
  const updateBranchHeaderBackground = (branchName) => {
    if (!branchHeader) return;
    branchHeader.style.removeProperty("--branch-header-background");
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
      chatAdminLink.replaceChildren(document.createTextNode("Booking via WhatsApp "));
      const arrow = document.createElement("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "→";
      chatAdminLink.append(arrow);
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
  const notice = document.querySelector("[data-promo-notice]");
  if (!section || !track || !emptyState || !controls || !notice) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Date() normalizes impossible dates; validate calendar components first.
  const parseDateOnly = (value) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(year, month - 1, day);
    if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return null;
    parsed.setHours(0, 0, 0, 0);
    return parsed;
  };

  // Promotion data must never create unsafe clickable links or image sources.
  const safeHttpsUrl = (value) => {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
    } catch (_) { return null; }
  };

  const isCurrentPromotion = (promo) => {
    if (!promo || promo.status !== "active") return false;
    const start = parseDateOnly(promo.startDate);
    const end = parseDateOnly(promo.endDate);
    if (!start || !end || end < start || end < today || start > today) return false;
    return Boolean(safeHttpsUrl(promo.image) && safeHttpsUrl(promo.termsImage));
  };

  const makeElement = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const formatDate = (value) => new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "long", year: "numeric"
  }).format(parseDateOnly(value));

  const renderPromotion = (promo) => {
    const card = makeElement("article", "promo-card");
    const posters = makeElement("div", "promo-card-posters");

    const addPoster = (source, label, alt) => {
      if (!source) return;
      const posterLink = makeElement("a", "promo-card-poster");
      const safeSource = safeHttpsUrl(source);
      if (!safeSource) return;
      posterLink.href = safeSource;
      posterLink.target = "_blank";
      posterLink.rel = "noopener noreferrer";
      posterLink.setAttribute("aria-label", `Buka poster ${label}: ${promo.title}`);

      const posterImage = makeElement("img", "promo-card-image");
      posterImage.src = safeSource;
      posterImage.alt = alt;
      posterImage.loading = "lazy";
      posterImage.decoding = "async";
      posterLink.append(posterImage);
      posterLink.append(makeElement("span", "promo-card-poster-label", label));
      posters.append(posterLink);
    };

    addPoster(promo.image, "PROMO", promo.imageAlt || `Poster ${promo.title} Jayanti Kaki Kaki Mobil`);
    addPoster(promo.termsImage, "SYARAT & KETENTUAN", `Poster syarat dan ketentuan ${promo.title}`);
    card.append(posters);

    const content = makeElement("div", "promo-card-content");
    content.append(makeElement("p", "promo-card-eyebrow", "PROMO JAYANTI"));
    content.append(makeElement("h3", "promo-card-title", promo.title));

    const dateText = `Berlaku ${formatDate(promo.startDate)} – ${formatDate(promo.endDate)}`;
    content.append(makeElement("p", "promo-card-date", dateText));

    const moreInfo = makeElement("a", "promo-claim", "Info Lebih Lanjut →");
    moreInfo.href = "https://wa.me/6281908335809";
    moreInfo.target = "_blank";
    moreInfo.rel = "noopener noreferrer";
    moreInfo.setAttribute("aria-label", `Hubungi Jayanti melalui WhatsApp pusat untuk informasi dan layanan promo ${promo.title}`);
    content.append(moreInfo);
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


// Small Jayanti-yellow pointer spotlight for precise mouse/trackpad devices only.
(() => {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!finePointer || reduceMotion) return;

  const spotlight = document.createElement("div");
  spotlight.className = "pointer-spotlight";
  spotlight.setAttribute("aria-hidden", "true");
  document.body.append(spotlight);

  let frame = 0;
  let x = 0;
  let y = 0;
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    x = event.clientX;
    y = event.clientY;
    spotlight.classList.add("is-visible");
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      spotlight.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      frame = 0;
    });
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", () => spotlight.classList.remove("is-visible"));
  document.documentElement.addEventListener("pointerenter", () => spotlight.classList.add("is-visible"));
})();

// Track each interactive card's local pointer position for a soft yellow sheen.
(() => {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const cards = document.querySelectorAll(".booking-steps li");
  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--card-pointer-x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--card-pointer-y", `${event.clientY - rect.top}px`);
    }, { passive: true });
  });
})();
