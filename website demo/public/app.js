import {
  BOX_MOODS,
  CAFE_INFO,
  CATEGORY_FALLBACKS,
  HERO_VIDEO_SLIDES,
  MENU_CATEGORIES,
  MENU_ITEMS,
  OFFERS
} from "./data/cafeData.js";

/* ==========================================================================
   Application State & Catalog Lookup
   ========================================================================== */
const CART_STORAGE_KEY = "crumb_and_cup_demo_cart_v2";
const CUSTOM_BOX_STORAGE_KEY = "crumb_and_cup_demo_custom_boxes_v1";
const AUTH_STORAGE_KEY = "crumb_and_cup_demo_user_v1";

const CATALOG_BY_ID = new Map([
  ...MENU_ITEMS.map((item) => [item.id, { ...item, kind: "menu" }]),
  ...OFFERS.map((offer) => [
    offer.id,
    {
      ...offer,
      name: offer.title,
      category: "offers",
      kind: "offer"
    }
  ])
]);

const state = {
  activeCategory: "all",
  searchQuery: "",
  fulfillment: "pickup", // "pickup" | "delivery"
  cart: loadCartFromStorage(), // { [itemId]: quantity }
  customBoxes: loadCustomBoxesFromStorage(), // { [boxId]: { id, name, subtitle, price, image } }
  user: loadUserFromStorage(), // { name, favorite } | null
  note: "",
  submittedOrder: null,
  lastFocusedBeforeOverlay: null,
  boxSelection: {
    moodId: BOX_MOODS[0].id,
    cakeId: BOX_MOODS[0].cakeId,
    savoryId: BOX_MOODS[0].savoryId,
    drinkId: BOX_MOODS[0].drinkId
  }
};

/* ==========================================================================
   DOM References
   ========================================================================== */
const els = {
  // Hero Multi-Slide Video Carousel
  heroCarousel: document.getElementById("hero-carousel"),
  heroSlidesTrack: document.getElementById("hero-slides-track"),
  heroSlideDots: document.getElementById("hero-slide-dots"),
  heroPrevSlide: document.getElementById("hero-prev-slide"),
  heroNextSlide: document.getElementById("hero-next-slide"),
  heroSlideBadge: document.getElementById("hero-slide-badge"),
  heroSlideTitle: document.getElementById("hero-slide-title"),
  heroMotionNote: document.getElementById("hero-motion-note"),
  heroSlideProgressBar: document.getElementById("hero-slide-progress-bar"),
  heroSlideOrderBtn: document.getElementById("hero-slide-order-btn"),
  heroVideoToggle: document.getElementById("hero-video-toggle"),
  heroVideoIcon: document.getElementById("hero-video-icon"),
  heroVideoLabel: document.getElementById("hero-video-label"),

  // Navigation & Auth Triggers
  navLinks: document.querySelectorAll(".nav-link[data-nav-target]"),
  mobileMenuToggle: document.getElementById("mobile-menu-toggle"),
  mobileNavPanel: document.getElementById("mobile-nav-panel"),
  mobileOrderBtn: document.getElementById("mobile-order-btn"),
  mobileAuthBtn: document.getElementById("mobile-auth-btn"),
  headerAuthBtn: document.getElementById("header-auth-btn"),
  headerAuthLabel: document.getElementById("header-auth-label"),
  headerCartBtn: document.getElementById("header-cart-btn"),
  headerCartCount: document.getElementById("header-cart-count"),
  headerOrderBtn: document.getElementById("header-order-btn"),
  heroOrderBtn: document.getElementById("hero-order-btn"),
  footerOpenCartBtn: document.getElementById("footer-open-cart-btn"),
  footerAuthStatus: document.getElementById("footer-auth-status"),
  footerAuthBtn: document.getElementById("footer-auth-btn"),

  // Content Sections
  favouritesGrid: document.getElementById("favourites-grid"),
  menuTabs: document.getElementById("menu-tabs"),
  menuGrid: document.getElementById("menu-grid"),
  menuSearchInput: document.getElementById("menu-search-input"),
  menuCountPill: document.getElementById("menu-count-pill"),
  offersGrid: document.getElementById("offers-grid"),
  hoursList: document.getElementById("hours-list"),
  visitAddress: document.getElementById("visit-address"),
  copyAddressBtn: document.getElementById("copy-address-btn"),
  directionsNoteBtn: document.getElementById("directions-note-btn"),

  // Custom Craving Box Builder
  moodPresets: document.querySelector(".mood-presets"),
  boxOptionsCake: document.getElementById("box-options-cake"),
  boxOptionsSavory: document.getElementById("box-options-savory"),
  boxOptionsDrink: document.getElementById("box-options-drink"),
  boxTrayCard: document.getElementById("box-tray-card"),

  // Mobile Cart Bar
  mobileCartBar: document.getElementById("mobile-cart-bar"),
  mobileCartBarBtn: document.getElementById("mobile-cart-bar-btn"),
  mobileCartCount: document.getElementById("mobile-cart-count"),
  mobileCartSubtotal: document.getElementById("mobile-cart-subtotal"),

  // Cart Drawer
  cartBackdrop: document.getElementById("cart-backdrop"),
  cartDrawer: document.getElementById("cart-drawer"),
  cartCloseBtn: document.getElementById("cart-close-btn"),
  cartDrawerBody: document.getElementById("cart-drawer-body"),
  cartDrawerFooter: document.getElementById("cart-drawer-footer"),

  // Auth Modal
  authBackdrop: document.getElementById("auth-backdrop"),
  authModal: document.getElementById("auth-modal"),
  authCloseBtn: document.getElementById("auth-close-btn"),
  authModalBody: document.getElementById("auth-modal-body"),

  // Toast
  toastRegion: document.getElementById("toast-region")
};

/* ==========================================================================
   Utilities & Storage
   ========================================================================== */
function formatMoney(amount) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function loadCustomBoxesFromStorage() {
  try {
    const raw = window.localStorage.getItem(CUSTOM_BOX_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed;
  } catch {
    return {};
  }
}

function saveCustomBoxesToStorage() {
  try {
    window.localStorage.setItem(CUSTOM_BOX_STORAGE_KEY, JSON.stringify(state.customBoxes));
  } catch {
    // Ignore storage errors
  }
}

function getCatalogItem(id) {
  return CATALOG_BY_ID.get(id) || state.customBoxes[id] || null;
}

function loadCartFromStorage() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const savedBoxes = loadCustomBoxesFromStorage();
    const clean = {};
    for (const [id, qty] of Object.entries(parsed)) {
      if ((CATALOG_BY_ID.has(id) || savedBoxes[id]) && Number.isInteger(qty) && qty > 0 && qty <= 99) {
        clean[id] = qty;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function saveCartToStorage() {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Ignore storage errors
  }
}

function loadUserFromStorage() {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.name === "string" && parsed.name.trim()) {
      return {
        name: parsed.name.trim().slice(0, 32),
        favorite: typeof parsed.favorite === "string" ? parsed.favorite.trim().slice(0, 48) : ""
      };
    }
    return null;
  } catch {
    return null;
  }
}

function saveUserToStorage() {
  try {
    if (state.user) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state.user));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function getCartTotals() {
  let itemCount = 0;
  let subtotal = 0;
  const entries = [];

  for (const [id, qty] of Object.entries(state.cart)) {
    const item = getCatalogItem(id);
    if (!item || qty <= 0) continue;
    itemCount += qty;
    subtotal += item.price * qty;
    entries.push({ item, qty, lineTotal: item.price * qty });
  }

  const qualifiesFreeDelivery = subtotal >= CAFE_INFO.fulfillment.freeDeliveryThreshold;
  const deliveryFee =
    state.fulfillment === "delivery" && itemCount > 0 && !qualifiesFreeDelivery
      ? CAFE_INFO.fulfillment.deliveryFee
      : 0;

  return {
    entries,
    itemCount,
    subtotal,
    deliveryFee,
    qualifiesFreeDelivery,
    total: subtotal + deliveryFee
  };
}

function getCategoryLabel(categoryId) {
  const match = MENU_CATEGORIES.find((cat) => cat.id === categoryId);
  return match ? match.label : "Special";
}

function applyImageFallback(imgEl, category) {
  imgEl.addEventListener("error", () => {
    if (imgEl.dataset.fallbackApplied === "true") return;
    imgEl.dataset.fallbackApplied = "true";
    imgEl.src = CATEGORY_FALLBACKS[category] || "./images/cappuccino.jpg";
  });
}

function clearToasts() {
  els.toastRegion.innerHTML = "";
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  els.toastRegion.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 2600);
}

/* ==========================================================================
   Scroll Reveal & Active Navigation Scroll-Spy
   ========================================================================== */
function initScrollAnimations() {
  const revealNodes = document.querySelectorAll("[data-reveal]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-revealed"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  // Scroll-spy for top navigation links
  const sectionIds = ["home", "about", "menu", "box-builder", "offers", "visit"];
  const sectionElements = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sectionElements.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const activeId = visible.target.id;
        els.navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.dataset.navTarget === activeId);
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.05, 0.25, 0.5] }
    );
    sectionElements.forEach((sec) => navObserver.observe(sec));
  }
}

/* ==========================================================================
   3-Slide Hero Cake Video Carousel
   ========================================================================== */
function initHeroVideoCarousel() {
  if (!els.heroSlidesTrack || HERO_VIDEO_SLIDES.length === 0) return;

  const SLIDE_DURATION_MS = 6500;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let currentSlide = 0;
  let isPlaying = !reducedMotionQuery.matches;
  let isHovered = false;
  let progressElapsed = 0;
  let lastTick = performance.now();
  let rafId = null;

  const PAUSE_SVG = `
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
      <rect x="6" y="5" width="4" height="14" rx="1"></rect>
      <rect x="14" y="5" width="4" height="14" rx="1"></rect>
    </svg>`;

  const PLAY_SVG = `
    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
      <path d="M7 5.25v13.5a.75.75 0 0 0 1.14.64l10.5-6.75a.75.75 0 0 0 0-1.28L8.14 4.61A.75.75 0 0 0 7 5.25z"></path>
    </svg>`;

  // Build slides and dot pills
  const slideEls = [];
  const videoEls = [];
  const dotEls = [];

  HERO_VIDEO_SLIDES.forEach((slide, idx) => {
    const slideWrap = document.createElement("div");
    slideWrap.className = "hero-slide";
    if (idx === 0) slideWrap.classList.add("is-active");

    const video = document.createElement("video");
    video.className = `hero-video ${slide.filterClass || ""}`;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";
    video.poster = slide.poster;
    video.setAttribute("aria-label", `${slide.title} — ${slide.subtitle}`);

    const source = document.createElement("source");
    source.src = slide.src;
    source.type = "video/mp4";
    video.appendChild(source);

    const fallbackImg = document.createElement("img");
    fallbackImg.className = "hero-video-fallback";
    fallbackImg.src = slide.poster;
    fallbackImg.alt = slide.title;
    fallbackImg.hidden = true;

    video.addEventListener("loadedmetadata", () => {
      try {
        if (slide.startTime && video.duration > slide.startTime) {
          video.currentTime = slide.startTime;
        }
        video.playbackRate = slide.playbackRate || 1;
      } catch {
        // Ignore seek errors on partial streams
      }
    });

    video.addEventListener("error", () => {
      video.hidden = true;
      fallbackImg.hidden = false;
    });

    slideWrap.append(video, fallbackImg);
    els.heroSlidesTrack.appendChild(slideWrap);
    slideEls.push(slideWrap);
    videoEls.push(video);

    // Dot pill
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "slide-dot-btn";
    dot.role = "tab";
    dot.textContent = `0${idx + 1}`;
    dot.setAttribute("aria-label", `Show cake reel ${idx + 1}: ${slide.title}`);
    dot.setAttribute("aria-selected", String(idx === 0));
    dot.addEventListener("click", () => goToSlide(idx));
    els.heroSlideDots.appendChild(dot);
    dotEls.push(dot);
  });

  function updateToggleUI(playing) {
    els.heroVideoToggle.setAttribute("aria-pressed", String(playing));
    els.heroVideoToggle.setAttribute("aria-label", playing ? "Pause cake video" : "Play cake video");
    els.heroVideoLabel.textContent = playing ? "Pause" : "Play";
    els.heroVideoIcon.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
  }

  function syncActiveVideoPlayback() {
    videoEls.forEach((video, idx) => {
      if (idx === currentSlide && isPlaying && !video.hidden) {
        const p = video.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {});
        }
      } else {
        video.pause();
      }
    });
  }

  function goToSlide(nextIndex) {
    currentSlide = (nextIndex + HERO_VIDEO_SLIDES.length) % HERO_VIDEO_SLIDES.length;
    progressElapsed = 0;
    lastTick = performance.now();

    els.heroSlidesTrack.style.transform = `translateX(-${currentSlide * 100}%)`;

    slideEls.forEach((el, idx) => el.classList.toggle("is-active", idx === currentSlide));
    dotEls.forEach((dot, idx) => dot.setAttribute("aria-selected", String(idx === currentSlide)));

    const activeMeta = HERO_VIDEO_SLIDES[currentSlide];
    els.heroSlideBadge.textContent = activeMeta.badge;
    els.heroSlideTitle.textContent = activeMeta.title;
    els.heroMotionNote.textContent = reducedMotionQuery.matches
      ? "Still view (reduced motion)"
      : activeMeta.subtitle;

    const linkedItem = getCatalogItem(activeMeta.linkedItemId);
    if (linkedItem) {
      els.heroSlideOrderBtn.textContent = `+ Add (${formatMoney(linkedItem.price)})`;
    }

    if (els.heroSlideProgressBar) {
      els.heroSlideProgressBar.style.width = "0%";
    }

    syncActiveVideoPlayback();
  }

  function tickProgress(now) {
    const dt = now - lastTick;
    lastTick = now;

    if (isPlaying && !isHovered && !reducedMotionQuery.matches) {
      progressElapsed += dt;
      const pct = Math.min(100, (progressElapsed / SLIDE_DURATION_MS) * 100);
      if (els.heroSlideProgressBar) {
        els.heroSlideProgressBar.style.width = `${pct}%`;
      }
      if (progressElapsed >= SLIDE_DURATION_MS) {
        goToSlide(currentSlide + 1);
      }
    }

    rafId = window.requestAnimationFrame(tickProgress);
  }

  els.heroPrevSlide.addEventListener("click", () => goToSlide(currentSlide - 1));
  els.heroNextSlide.addEventListener("click", () => goToSlide(currentSlide + 1));

  els.heroVideoToggle.addEventListener("click", () => {
    isPlaying = !isPlaying;
    updateToggleUI(isPlaying);
    syncActiveVideoPlayback();
  });

  els.heroSlideOrderBtn.addEventListener("click", () => {
    const activeMeta = HERO_VIDEO_SLIDES[currentSlide];
    if (activeMeta && activeMeta.linkedItemId) {
      addToCart(activeMeta.linkedItemId);
    }
  });

  // Pause auto-slide while hovering or focusing inside carousel
  els.heroCarousel.addEventListener("mouseenter", () => {
    isHovered = true;
  });
  els.heroCarousel.addEventListener("mouseleave", () => {
    isHovered = false;
    lastTick = performance.now();
  });

  // Keyboard Left/Right navigation
  els.heroCarousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToSlide(currentSlide - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToSlide(currentSlide + 1);
    }
  });

  // Touch swipe support
  let touchStartX = 0;
  els.heroSlidesTrack.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  els.heroSlidesTrack.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        goToSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
      }
    },
    { passive: true }
  );

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", (event) => {
      isPlaying = !event.matches;
      updateToggleUI(isPlaying);
      goToSlide(currentSlide);
    });
  }

  updateToggleUI(isPlaying);
  goToSlide(0);
  if (rafId) window.cancelAnimationFrame(rafId);
  rafId = window.requestAnimationFrame(tickProgress);
}

/* ==========================================================================
   Navigation & Quick Category Jumpers
   ========================================================================== */
function setMobileNavOpen(open) {
  els.mobileNavPanel.hidden = !open;
  els.mobileMenuToggle.setAttribute("aria-expanded", String(open));
  els.mobileMenuToggle.setAttribute(
    "aria-label",
    open ? "Close navigation menu" : "Open navigation menu"
  );
}

function initNavigation() {
  els.mobileMenuToggle.addEventListener("click", () => {
    const isExpanded = els.mobileMenuToggle.getAttribute("aria-expanded") === "true";
    setMobileNavOpen(!isExpanded);
  });

  els.mobileNavPanel.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMobileNavOpen(false));
  });

  els.mobileOrderBtn.addEventListener("click", () => {
    setMobileNavOpen(false);
    openCartDrawer();
  });

  els.mobileAuthBtn.addEventListener("click", () => {
    setMobileNavOpen(false);
    openAuthModal();
  });

  els.headerAuthBtn.addEventListener("click", () => openAuthModal());
  els.footerAuthBtn.addEventListener("click", () => openAuthModal());
  els.headerCartBtn.addEventListener("click", () => openCartDrawer());
  els.headerOrderBtn.addEventListener("click", () => openCartDrawer());
  els.heroOrderBtn.addEventListener("click", () => openCartDrawer());
  els.mobileCartBarBtn.addEventListener("click", () => openCartDrawer());
  els.footerOpenCartBtn.addEventListener("click", () => openCartDrawer());

  // Hero quick-jump category pills
  document.querySelectorAll("[data-jump-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const catId = btn.dataset.jumpCategory;
      if (catId) {
        state.activeCategory = catId;
        state.searchQuery = "";
        if (els.menuSearchInput) els.menuSearchInput.value = "";
        renderMenuTabs();
        renderMenuGrid();
        document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  if (els.menuSearchInput) {
    els.menuSearchInput.addEventListener("input", (event) => {
      state.searchQuery = event.target.value.trim().toLowerCase();
      renderMenuGrid();
    });
  }
}

/* ==========================================================================
   Demo Member Login / Logout Modal & Sync
   ========================================================================== */
function syncAuthUI() {
  if (state.user) {
    els.headerAuthBtn.classList.add("is-signed-in");
    els.headerAuthLabel.textContent = `${state.user.name} · Logout`;
    els.mobileAuthBtn.textContent = `Demo Member: ${state.user.name} (Account / Logout)`;
    els.footerAuthStatus.textContent = `Signed in as ${state.user.name} (Demo)`;
    els.footerAuthBtn.textContent = "Account / Logout";
  } else {
    els.headerAuthBtn.classList.remove("is-signed-in");
    els.headerAuthLabel.textContent = "Demo Login";
    els.mobileAuthBtn.textContent = "Demo Login";
    els.footerAuthStatus.textContent = "Browsing as Guest";
    els.footerAuthBtn.textContent = "Demo Login";
  }
}

function signInDemoUser(name, favorite = "") {
  const trimmed = name.trim();
  if (!trimmed) return;
  state.user = {
    name: trimmed.slice(0, 32),
    favorite: favorite.trim().slice(0, 48)
  };
  saveUserToStorage();
  syncAuthUI();
  renderCartDrawer();
  closeAuthModal();
  showToast(`Signed in to demo account as ${state.user.name}.`);
}

function signOutDemoUser() {
  const prevName = state.user ? state.user.name : "Guest";
  state.user = null;
  saveUserToStorage();
  syncAuthUI();
  renderCartDrawer();
  closeAuthModal();
  showToast(`Signed out (${prevName}).`);
}

function renderAuthModal() {
  if (state.user) {
    const initial = state.user.name.charAt(0).toUpperCase();
    els.authModalBody.innerHTML = `
      <div class="auth-profile-card">
        <div class="auth-profile-top">
          <div class="auth-avatar" aria-hidden="true">${escapeHtml(initial)}</div>
          <div>
            <h3>${escapeHtml(state.user.name)}</h3>
            <p>Active Demo Member Session</p>
          </div>
        </div>
        <p class="auth-perk-note">
          ${
            state.user.favorite
              ? `Saved sample favourite: <strong>${escapeHtml(state.user.favorite)}</strong><br />`
              : ""
          }
          Your demo cart greets you by name during pickup or delivery preview.
        </p>
      </div>
      <div class="auth-actions-stack">
        <button type="button" class="btn btn-primary btn-block" id="auth-open-cart-btn">
          Continue to Demo Cart
        </button>
        <button type="button" class="btn btn-outline btn-block" id="auth-logout-btn">
          Log out of demo account
        </button>
      </div>
    `;

    document.getElementById("auth-open-cart-btn").addEventListener("click", () => {
      closeAuthModal();
      openCartDrawer();
    });

    document.getElementById("auth-logout-btn").addEventListener("click", signOutDemoUser);
    return;
  }

  els.authModalBody.innerHTML = `
    <p class="auth-demo-note">
      <strong>Portfolio Demo Notice:</strong> No real passwords, emails, or personal data are
      collected or sent to any server. Choose a quick sample profile or enter any display name.
    </p>

    <div class="auth-quick-row">
      <button type="button" class="btn btn-secondary btn-sm" id="quick-login-meera">
        Demo: Meera
      </button>
      <button type="button" class="btn btn-secondary btn-sm" id="quick-login-aarav">
        Demo: Aarav
      </button>
    </div>

    <form class="auth-form" id="demo-auth-form">
      <div class="auth-field">
        <label for="demo-login-name">Sample Display Name</label>
        <input
          id="demo-login-name"
          type="text"
          maxlength="32"
          required
          placeholder="e.g., Priya"
        />
      </div>
      <div class="auth-field">
        <label for="demo-login-fav">Favourite Order Note (Optional)</label>
        <input
          id="demo-login-fav"
          type="text"
          maxlength="48"
          placeholder="e.g., Velvet Berry Cheesecake"
        />
      </div>
      <button type="submit" class="btn btn-primary btn-block">
        Sign in to Demo Account
      </button>
    </form>
  `;

  document.getElementById("quick-login-meera").addEventListener("click", () => {
    signInDemoUser("Meera", "Velvet Berry Cheesecake");
  });

  document.getElementById("quick-login-aarav").addEventListener("click", () => {
    signInDemoUser("Aarav", "Velvet Cappuccino");
  });

  document.getElementById("demo-auth-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const nameInput = document.getElementById("demo-login-name");
    const favInput = document.getElementById("demo-login-fav");
    signInDemoUser(nameInput.value, favInput.value);
  });
}

function openAuthModal() {
  if (!els.cartDrawer.hidden) {
    closeCartDrawer();
  }
  clearToasts();
  state.lastFocusedBeforeOverlay = document.activeElement;
  renderAuthModal();
  els.authBackdrop.hidden = false;
  els.authModal.hidden = false;
  els.headerAuthBtn.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  els.authCloseBtn.focus();
}

function closeAuthModal() {
  els.authBackdrop.hidden = true;
  els.authModal.hidden = true;
  els.headerAuthBtn.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
  if (
    state.lastFocusedBeforeOverlay &&
    typeof state.lastFocusedBeforeOverlay.focus === "function"
  ) {
    state.lastFocusedBeforeOverlay.focus();
  }
}

/* ==========================================================================
   Product Cards, Favourites & 5-Category Menu
   ========================================================================== */
function createQuantityControl(itemId, itemName, labelText = "+ Add") {
  const qty = state.cart[itemId] || 0;
  if (qty > 0) {
    const stepper = document.createElement("div");
    stepper.className = "card-stepper";
    stepper.setAttribute("role", "group");
    stepper.setAttribute("aria-label", `Quantity for ${itemName}`);

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "stepper-btn";
    decBtn.setAttribute("aria-label", `Decrease quantity of ${itemName}`);
    decBtn.textContent = "−";
    decBtn.addEventListener("click", () => updateItemQuantity(itemId, -1));

    const qtySpan = document.createElement("span");
    qtySpan.className = "stepper-qty";
    qtySpan.textContent = String(qty);

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "stepper-btn";
    incBtn.setAttribute("aria-label", `Increase quantity of ${itemName}`);
    incBtn.textContent = "+";
    incBtn.addEventListener("click", () => updateItemQuantity(itemId, 1));

    stepper.append(decBtn, qtySpan, incBtn);
    return stepper;
  }

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "btn btn-primary btn-sm";
  addBtn.textContent = labelText;
  addBtn.setAttribute("aria-label", `Add ${itemName} to demo cart`);
  addBtn.addEventListener("click", () => addToCart(itemId));
  return addBtn;
}

function buildProductCard(item, { showCategory = true } = {}) {
  const card = document.createElement("article");
  card.className = "product-card";

  const media = document.createElement("div");
  media.className = "product-card__media";

  const img = document.createElement("img");
  img.className = "product-card__img";
  img.src = item.image;
  img.alt = item.alt;
  img.loading = "lazy";
  img.decoding = "async";
  applyImageFallback(img, item.category);
  media.appendChild(img);

  if (item.tag) {
    const tag = document.createElement("span");
    const toneClass = item.tone ? ` product-card__tag--${item.tone}` : "";
    tag.className = `product-card__tag${toneClass}`;
    tag.textContent = item.tag;
    media.appendChild(tag);
  }

  if (item.diet) {
    const diet = document.createElement("span");
    diet.className = "product-card__diet";
    diet.textContent = item.diet;
    media.appendChild(diet);
  }

  const body = document.createElement("div");
  body.className = "product-card__body";

  if (showCategory) {
    const cat = document.createElement("span");
    cat.className = "product-card__category";
    cat.textContent = getCategoryLabel(item.category);
    body.appendChild(cat);
  }

  const title = document.createElement("h3");
  title.className = "product-card__title";
  title.textContent = item.name;

  const desc = document.createElement("p");
  desc.className = "product-card__desc";
  desc.textContent = item.description;

  const footer = document.createElement("div");
  footer.className = "product-card__footer";

  const priceWrap = document.createElement("div");
  priceWrap.className = "product-card__price-wrap";

  const price = document.createElement("span");
  price.className = "product-card__price";
  price.textContent = formatMoney(item.price);

  const sampleLabel = document.createElement("span");
  sampleLabel.className = "product-card__sample-label";
  sampleLabel.textContent = "Sample price";

  priceWrap.append(price, sampleLabel);

  const actionEl = createQuantityControl(item.id, item.name, "+ Add");
  footer.append(priceWrap, actionEl);

  body.append(title, desc, footer);
  card.append(media, body);
  return card;
}

function renderFavourites() {
  const favItems = MENU_ITEMS.filter((item) => item.favourite);
  els.favouritesGrid.innerHTML = "";
  favItems.forEach((item) => {
    els.favouritesGrid.appendChild(buildProductCard(item));
  });
}

function renderMenuTabs() {
  els.menuTabs.innerHTML = "";

  MENU_CATEGORIES.forEach((category, idx) => {
    const count =
      category.id === "all"
        ? MENU_ITEMS.length
        : MENU_ITEMS.filter((item) => item.category === category.id).length;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "menu-tab";
    btn.role = "tab";
    btn.id = `tab-${category.id}`;
    btn.dataset.tone = category.tone || "emerald";
    btn.setAttribute("aria-selected", String(state.activeCategory === category.id));
    btn.setAttribute("tabindex", state.activeCategory === category.id ? "0" : "-1");
    btn.innerHTML = `
      <span aria-hidden="true">${category.icon || ""}</span>
      <span>${category.label}</span>
      <span class="menu-tab__count">(${count})</span>
    `;

    btn.addEventListener("click", () => {
      state.activeCategory = category.id;
      renderMenuTabs();
      renderMenuGrid();
    });

    btn.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const dir = event.key === "ArrowRight" ? 1 : -1;
      const nextIdx = (idx + dir + MENU_CATEGORIES.length) % MENU_CATEGORIES.length;
      const nextCat = MENU_CATEGORIES[nextIdx];
      state.activeCategory = nextCat.id;
      renderMenuTabs();
      renderMenuGrid();
      const nextBtn = document.getElementById(`tab-${nextCat.id}`);
      if (nextBtn) nextBtn.focus();
    });

    els.menuTabs.appendChild(btn);
  });
}

function renderMenuGrid() {
  let items =
    state.activeCategory === "all"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === state.activeCategory);

  if (state.searchQuery) {
    const q = state.searchQuery;
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.tag && item.tag.toLowerCase().includes(q))
    );
  }

  els.menuGrid.innerHTML = "";
  els.menuGrid.setAttribute("aria-labelledby", `tab-${state.activeCategory}`);

  if (items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "menu-empty-state";
    empty.innerHTML = `
      <p><strong>No dishes matched "${escapeHtml(state.searchQuery)}"</strong> in this category.</p>
      <button type="button" class="btn btn-outline btn-sm" id="reset-menu-filter-btn">Show all items</button>
    `;
    els.menuGrid.appendChild(empty);
    document.getElementById("reset-menu-filter-btn").addEventListener("click", () => {
      state.activeCategory = "all";
      state.searchQuery = "";
      if (els.menuSearchInput) els.menuSearchInput.value = "";
      renderMenuTabs();
      renderMenuGrid();
    });
  } else {
    items.forEach((item) => {
      els.menuGrid.appendChild(
        buildProductCard(item, { showCategory: state.activeCategory === "all" })
      );
    });
  }

  const label = getCategoryLabel(state.activeCategory);
  els.menuCountPill.textContent =
    state.activeCategory === "all"
      ? `Showing ${items.length} items`
      : `Showing ${items.length} in ${label}`;
}

/* ==========================================================================
   NEW INTERACTIVE FEATURE — Build Your Craving Box
   ========================================================================== */
function renderCravingBoxBuilder() {
  if (!els.boxOptionsCake || !els.boxTrayCard) return;

  // 1. Mood preset pills
  els.moodPresets.innerHTML = "";
  BOX_MOODS.forEach((mood) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `mood-btn${state.boxSelection.moodId === mood.id ? " is-active" : ""}`;
    btn.textContent = mood.label;
    btn.title = mood.note;
    btn.addEventListener("click", () => {
      state.boxSelection = {
        moodId: mood.id,
        cakeId: mood.cakeId,
        savoryId: mood.savoryId,
        drinkId: mood.drinkId
      };
      renderCravingBoxBuilder();
      showToast(`Applied "${mood.label}" box pairing!`);
    });
    els.moodPresets.appendChild(btn);
  });

  // 2. Choice groups
  const cakes = MENU_ITEMS.filter((item) => item.category === "cakes");
  const savories = MENU_ITEMS.filter(
    (item) => item.category === "burgers" || item.id === "truffle-fries"
  );
  const drinks = MENU_ITEMS.filter(
    (item) => item.category === "drinks" || item.id === "cappuccino"
  );

  function renderChoiceGroup(container, items, selectionKey) {
    container.innerHTML = "";
    items.forEach((item) => {
      const isSelected = state.boxSelection[selectionKey] === item.id;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "box-choice-card";
      btn.setAttribute("aria-pressed", String(isSelected));

      const img = document.createElement("img");
      img.className = "box-choice-card__img";
      img.src = item.image;
      img.alt = item.name;
      applyImageFallback(img, item.category);

      const info = document.createElement("div");
      info.className = "box-choice-card__info";
      info.innerHTML = `
        <span class="box-choice-card__name">${escapeHtml(item.name)}</span>
        <span class="box-choice-card__price">${formatMoney(item.price)}</span>
      `;

      btn.append(img, info);
      btn.addEventListener("click", () => {
        state.boxSelection[selectionKey] = item.id;
        state.boxSelection.moodId = "custom";
        renderCravingBoxBuilder();
      });
      container.appendChild(btn);
    });
  }

  renderChoiceGroup(els.boxOptionsCake, cakes, "cakeId");
  renderChoiceGroup(els.boxOptionsSavory, savories, "savoryId");
  renderChoiceGroup(els.boxOptionsDrink, drinks, "drinkId");

  // 3. Live Tray Summary
  const chosenCake = getCatalogItem(state.boxSelection.cakeId) || cakes[0];
  const chosenSavory = getCatalogItem(state.boxSelection.savoryId) || savories[0];
  const chosenDrink = getCatalogItem(state.boxSelection.drinkId) || drinks[0];

  const rawTotal = chosenCake.price + chosenSavory.price + chosenDrink.price;
  const savings = Math.round(rawTotal * 0.15);
  const boxPrice = rawTotal - savings;

  els.boxTrayCard.innerHTML = `
    <div class="box-tray-head">
      <h3>Your Custom Tray</h3>
      <span class="box-discount-pill">15% Bundle Off</span>
    </div>

    <div class="box-tray-slots">
      <div class="box-tray-slot">
        <img src="${escapeHtml(chosenCake.image)}" alt="${escapeHtml(chosenCake.name)}" />
        <div class="box-tray-slot__meta">
          <span class="box-tray-slot__role">Cake</span>
          <span class="box-tray-slot__name">${escapeHtml(chosenCake.name)}</span>
        </div>
        <span class="box-tray-slot__price">${formatMoney(chosenCake.price)}</span>
      </div>

      <div class="box-tray-slot">
        <img src="${escapeHtml(chosenSavory.image)}" alt="${escapeHtml(chosenSavory.name)}" />
        <div class="box-tray-slot__meta">
          <span class="box-tray-slot__role">Burger / Snack</span>
          <span class="box-tray-slot__name">${escapeHtml(chosenSavory.name)}</span>
        </div>
        <span class="box-tray-slot__price">${formatMoney(chosenSavory.price)}</span>
      </div>

      <div class="box-tray-slot">
        <img src="${escapeHtml(chosenDrink.image)}" alt="${escapeHtml(chosenDrink.name)}" />
        <div class="box-tray-slot__meta">
          <span class="box-tray-slot__role">Drink</span>
          <span class="box-tray-slot__name">${escapeHtml(chosenDrink.name)}</span>
        </div>
        <span class="box-tray-slot__price">${formatMoney(chosenDrink.price)}</span>
      </div>
    </div>

    <div class="box-tray-pricing">
      <div class="box-price-row">
        <span>Individual items total</span>
        <span>${formatMoney(rawTotal)}</span>
      </div>
      <div class="box-price-row box-price-row--save">
        <span>Craving Box Savings (15%)</span>
        <span>−${formatMoney(savings)}</span>
      </div>
      <div class="box-price-row box-price-row--final">
        <span>Custom Box Price</span>
        <span>${formatMoney(boxPrice)}</span>
      </div>
    </div>

    <button type="button" class="btn btn-coral btn-lg btn-block" id="add-custom-box-btn">
      Add Custom Box · ${formatMoney(boxPrice)}
    </button>
  `;

  document.getElementById("add-custom-box-btn").addEventListener("click", () => {
    const boxId = `box-${chosenCake.id}-${chosenSavory.id}-${chosenDrink.id}`;
    state.customBoxes[boxId] = {
      id: boxId,
      name: "Custom Craving Box (15% Off)",
      subtitle: `${chosenCake.name} + ${chosenSavory.name} + ${chosenDrink.name}`,
      price: boxPrice,
      image: chosenCake.image,
      category: "cakes",
      kind: "custom-box"
    };
    saveCustomBoxesToStorage();
    addToCart(boxId);
  });
}

/* ==========================================================================
   Offers Section
   ========================================================================== */
function renderOffers() {
  els.offersGrid.innerHTML = "";

  OFFERS.forEach((offer) => {
    const card = document.createElement("article");
    const toneClass = !offer.featured && offer.tone ? ` offer-card--${offer.tone}` : "";
    card.className = offer.featured
      ? "offer-card offer-card--featured"
      : `offer-card${toneClass}`;

    const media = document.createElement("div");
    media.className = "offer-card__media";
    const img = document.createElement("img");
    img.src = offer.image;
    img.alt = offer.alt;
    img.loading = "lazy";
    img.decoding = "async";
    applyImageFallback(img, "cakes");
    media.appendChild(img);

    const body = document.createElement("div");
    body.className = "offer-card__body";

    const top = document.createElement("div");
    const badges = document.createElement("div");
    badges.className = "offer-card__badges";

    const badge = document.createElement("span");
    badge.className =
      offer.tone === "amber"
        ? "sample-pill sample-pill--amber"
        : offer.tone === "coral"
        ? "sample-pill sample-pill--coral"
        : "sample-pill";
    badge.textContent = offer.badge;

    const savings = document.createElement("span");
    savings.className = "offer-savings-pill";
    savings.textContent = offer.savingsText;

    badges.append(badge, savings);

    const title = document.createElement("h3");
    title.className = "offer-card__title";
    title.textContent = offer.title;

    const desc = document.createElement("p");
    desc.className = "offer-card__desc";
    desc.textContent = offer.description;

    const avail = document.createElement("p");
    avail.className = "offer-card__avail";
    avail.textContent = offer.availability;

    top.append(badges, title, desc, avail);

    const footer = document.createElement("div");
    footer.className = "offer-card__footer";

    const prices = document.createElement("div");
    prices.className = "offer-price-group";

    const nowPrice = document.createElement("span");
    nowPrice.className = "offer-price-now";
    nowPrice.textContent = formatMoney(offer.price);

    const wasPrice = document.createElement("span");
    wasPrice.className = "offer-price-was";
    wasPrice.textContent = formatMoney(offer.originalPrice);

    prices.append(nowPrice, wasPrice);

    const cta = createQuantityControl(offer.id, offer.title, "Add combo");
    if (cta.classList.contains("btn")) {
      cta.classList.add("btn-offer");
    }

    footer.append(prices, cta);
    body.append(top, footer);
    card.append(media, body);
    els.offersGrid.appendChild(card);
  });
}

/* ==========================================================================
   Visit Us & Fulfillment Buttons
   ========================================================================== */
function renderVisitDetails() {
  els.hoursList.innerHTML = "";
  CAFE_INFO.hours.forEach((row) => {
    const rowEl = document.createElement("div");
    rowEl.className = "hours-row";

    const dt = document.createElement("dt");
    dt.textContent = row.days;

    const dd = document.createElement("dd");
    dd.textContent = row.time;

    rowEl.append(dt, dd);
    els.hoursList.appendChild(rowEl);
  });

  const c = CAFE_INFO.contact;
  els.visitAddress.innerHTML = `
    <strong>${CAFE_INFO.name} (Sample Location)</strong><br />
    ${c.addressLine1}<br />
    ${c.addressLine2}<br />
    <span>${c.neighborhoodNote}</span><br />
    <span>Email: ${c.email} · Phone: ${c.phoneDisplay}</span>
  `;

  els.copyAddressBtn.addEventListener("click", async () => {
    const text = `${c.addressLine1}, ${c.addressLine2}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied sample address: ${text}`);
    } catch {
      showToast(`Sample address: ${text}`);
    }
  });

  els.directionsNoteBtn.addEventListener("click", () => {
    showToast("Sample map placeholder — embed Google Maps or Mapbox when going live.");
  });

  document.querySelectorAll(".fulfillment-select-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.fulfillment = btn.dataset.fulfillment === "delivery" ? "delivery" : "pickup";
      state.submittedOrder = null;
      openCartDrawer();
      showToast(
        state.fulfillment === "delivery"
          ? "Switched demo order to Local Delivery."
          : "Switched demo order to Counter Pickup."
      );
    });
  });
}

/* ==========================================================================
   Cart State Mutations & Drawer UI
   ========================================================================== */
function addToCart(itemId) {
  const item = getCatalogItem(itemId);
  if (!item) return;

  state.submittedOrder = null;
  state.cart[itemId] = (state.cart[itemId] || 0) + 1;
  saveCartToStorage();
  syncAllViews();
  showToast(`Added ${item.name} (${formatMoney(item.price)}) to cart.`);
}

function updateItemQuantity(itemId, delta) {
  const current = state.cart[itemId] || 0;
  const next = current + delta;
  if (next <= 0) {
    delete state.cart[itemId];
  } else {
    state.cart[itemId] = Math.min(next, 99);
  }
  state.submittedOrder = null;
  saveCartToStorage();
  syncAllViews();
}

function removeFromCart(itemId) {
  delete state.cart[itemId];
  saveCartToStorage();
  syncAllViews();
}

function placeDemoOrder() {
  const totals = getCartTotals();
  if (totals.itemCount === 0) return;

  const orderCode = `CC-${Math.floor(1000 + Math.random() * 9000)}`;
  state.submittedOrder = {
    orderCode,
    customerName: state.user ? state.user.name : "Guest",
    fulfillment: state.fulfillment,
    note: state.note.trim(),
    entries: totals.entries.map((entry) => ({
      name: entry.item.name,
      qty: entry.qty,
      lineTotal: entry.lineTotal
    })),
    subtotal: totals.subtotal,
    deliveryFee: totals.deliveryFee,
    total: totals.total
  };

  state.cart = {};
  state.note = "";
  saveCartToStorage();
  syncAllViews();
  showToast(`Demo order #${orderCode} created.`);
}

function renderCartDrawer() {
  const totals = getCartTotals();

  els.headerCartCount.textContent = String(totals.itemCount);
  els.mobileCartCount.textContent =
    totals.itemCount === 1 ? "1 item" : `${totals.itemCount} items`;
  els.mobileCartSubtotal.textContent = formatMoney(totals.subtotal);
  els.mobileCartBar.hidden = totals.itemCount === 0;

  if (state.submittedOrder) {
    const order = state.submittedOrder;
    const modeLabel =
      order.fulfillment === "delivery"
        ? `Local Delivery (${CAFE_INFO.fulfillment.deliveryWindow})`
        : `Counter Pickup (${CAFE_INFO.fulfillment.pickupLeadTime})`;

    els.cartDrawerBody.innerHTML = `
      <div class="demo-confirmation">
        <div class="demo-confirmation__check" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4">
            <path d="M5 13l4 4L19 7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
        <span class="sample-pill">Sample Demo Order Placed</span>
        <h3>Order #${order.orderCode}</h3>
        <p class="demo-confirmation__meta">
          <strong>${escapeHtml(order.customerName)} · ${modeLabel}</strong><br />
          This is a portfolio demonstration—no real payment was taken and no personal info was stored.
        </p>
        <div class="demo-confirmation__items">
          ${order.entries
            .map(
              (entry) =>
                `<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
                  <span>${entry.qty} × ${escapeHtml(entry.name)}</span>
                  <strong>${formatMoney(entry.lineTotal)}</strong>
                </div>`
            )
            .join("")}
          ${
            order.note
              ? `<p style="margin:8px 0 0;padding-top:8px;border-top:1px dashed #C3D5C9;"><strong>Demo note:</strong> ${escapeHtml(
                  order.note
                )}</p>`
              : ""
          }
          <div style="display:flex;justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px solid #C3D5C9;font-weight:700;">
            <span>Demo Total</span>
            <span>${formatMoney(order.total)}</span>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-block" id="start-new-demo-btn">
          Start another demo order
        </button>
      </div>
    `;
    els.cartDrawerFooter.innerHTML = "";

    document.getElementById("start-new-demo-btn").addEventListener("click", () => {
      state.submittedOrder = null;
      renderCartDrawer();
    });
    return;
  }

  const memberBannerHtml = state.user
    ? `<div class="cart-member-banner">
        <span>Ordering as <strong>${escapeHtml(state.user.name)}</strong> (Demo)</span>
        <button type="button" class="text-link-btn" id="cart-manage-auth-btn">Account</button>
      </div>`
    : `<div class="cart-member-banner" style="background-color:var(--amber-soft);border-color:var(--amber-border);color:var(--ink-secondary);">
        <span>Ordering as Guest</span>
        <button type="button" class="text-link-btn" id="cart-manage-auth-btn">Demo Login</button>
      </div>`;

  if (totals.itemCount === 0) {
    const quickItems = ["berry-cheesecake", "chocolate-cake", "classic-cheeseburger", "lemonade"]
      .map((id) => getCatalogItem(id))
      .filter(Boolean);

    els.cartDrawerBody.innerHTML = `
      ${memberBannerHtml}
      <div class="cart-empty">
        <h3>Your demo cart is empty</h3>
        <p>
          Add freshly baked cakes, burgers, or craft drinks from our 5 categories—or build a custom
          Craving Box for 15% off!
        </p>
        <div class="quick-add-box">
          <p class="quick-add-title">Quick-add sample favourites</p>
          <div class="quick-add-list" id="quick-add-list"></div>
        </div>
        <button type="button" class="btn btn-outline btn-block" id="empty-browse-menu-btn">
          Browse full menu
        </button>
      </div>
    `;

    document.getElementById("cart-manage-auth-btn").addEventListener("click", openAuthModal);

    const quickList = document.getElementById("quick-add-list");
    quickItems.forEach((item) => {
      const row = document.createElement("div");
      row.className = "quick-add-row";

      const label = document.createElement("span");
      label.innerHTML = `<strong>${escapeHtml(item.name)}</strong> · ${formatMoney(item.price)}`;

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-primary btn-sm";
      addBtn.textContent = "+ Add";
      addBtn.addEventListener("click", () => addToCart(item.id));

      row.append(label, addBtn);
      quickList.appendChild(row);
    });

    document.getElementById("empty-browse-menu-btn").addEventListener("click", () => {
      closeCartDrawer();
      document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
    });

    els.cartDrawerFooter.innerHTML = `
      <div class="cart-summary-rows">
        <div class="cart-summary-row cart-summary-row--total">
          <span>Subtotal</span>
          <span>₹0</span>
        </div>
      </div>
      <button type="button" class="btn btn-secondary btn-block" disabled>
        Add items to place demo order
      </button>
    `;
    return;
  }

  const body = els.cartDrawerBody;
  body.innerHTML = memberBannerHtml;
  document.getElementById("cart-manage-auth-btn").addEventListener("click", openAuthModal);

  const toggleWrap = document.createElement("div");
  toggleWrap.className = "fulfillment-toggle";
  toggleWrap.setAttribute("role", "group");
  toggleWrap.setAttribute("aria-label", "Choose demo fulfillment method");

  const pickupBtn = document.createElement("button");
  pickupBtn.type = "button";
  pickupBtn.className = "fulfillment-toggle__btn";
  pickupBtn.setAttribute("aria-pressed", String(state.fulfillment === "pickup"));
  pickupBtn.textContent = "Counter Pickup (Free)";
  pickupBtn.addEventListener("click", () => {
    state.fulfillment = "pickup";
    renderCartDrawer();
  });

  const deliveryBtn = document.createElement("button");
  deliveryBtn.type = "button";
  deliveryBtn.className = "fulfillment-toggle__btn";
  deliveryBtn.setAttribute("aria-pressed", String(state.fulfillment === "delivery"));
  deliveryBtn.textContent = "Local Delivery";
  deliveryBtn.addEventListener("click", () => {
    state.fulfillment = "delivery";
    renderCartDrawer();
  });

  toggleWrap.append(pickupBtn, deliveryBtn);
  body.appendChild(toggleWrap);

  const list = document.createElement("ul");
  list.className = "cart-items-list";

  totals.entries.forEach(({ item, lineTotal }) => {
    const li = document.createElement("li");
    li.className = "cart-item";

    const img = document.createElement("img");
    img.className = "cart-item__img";
    img.src = item.image;
    img.alt = item.name;
    applyImageFallback(img, item.category);

    const info = document.createElement("div");
    info.className = "cart-item__info";

    const top = document.createElement("div");
    top.className = "cart-item__top";

    const titleWrap = document.createElement("div");
    const name = document.createElement("h3");
    name.className = "cart-item__name";
    name.textContent = item.name;
    titleWrap.appendChild(name);

    if (item.subtitle) {
      const sub = document.createElement("span");
      sub.className = "cart-item__sub";
      sub.textContent = item.subtitle;
      titleWrap.appendChild(sub);
    }

    const price = document.createElement("span");
    price.className = "cart-item__price";
    price.textContent = formatMoney(lineTotal);

    top.append(titleWrap, price);

    const controls = document.createElement("div");
    controls.className = "cart-item__controls";

    const stepper = createQuantityControl(item.id, item.name);
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "cart-remove-btn";
    removeBtn.textContent = "Remove";
    removeBtn.setAttribute("aria-label", `Remove ${item.name} from cart`);
    removeBtn.addEventListener("click", () => removeFromCart(item.id));

    controls.append(stepper, removeBtn);
    info.append(top, controls);
    li.append(img, info);
    list.appendChild(li);
  });

  body.appendChild(list);

  const noteWrap = document.createElement("div");
  noteWrap.className = "cart-note-wrap";
  noteWrap.innerHTML = `
    <label for="demo-order-note">Optional order note (demo only — no personal info)</label>
    <textarea
      id="demo-order-note"
      class="cart-note-input"
      rows="2"
      maxlength="120"
      placeholder="e.g., Less ice or oat milk preference"
    ></textarea>
  `;
  const noteInput = noteWrap.querySelector("#demo-order-note");
  noteInput.value = state.note;
  noteInput.addEventListener("input", (event) => {
    state.note = event.target.value;
  });
  body.appendChild(noteWrap);

  const freeThresholdText = formatMoney(CAFE_INFO.fulfillment.freeDeliveryThreshold);
  const deliveryLine =
    state.fulfillment === "delivery"
      ? totals.qualifiesFreeDelivery
        ? `<div class="cart-summary-row"><span>Sample Delivery (${freeThresholdText}+ free)</span><span>Free</span></div>`
        : `<div class="cart-summary-row"><span>Sample Delivery Fee</span><span>${formatMoney(
            totals.deliveryFee
          )}</span></div>`
      : `<div class="cart-summary-row"><span>Counter Pickup (${CAFE_INFO.fulfillment.pickupLeadTime})</span><span>Free</span></div>`;

  els.cartDrawerFooter.innerHTML = `
    <div class="cart-summary-rows">
      <div class="cart-summary-row">
        <span>Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"})</span>
        <span>${formatMoney(totals.subtotal)}</span>
      </div>
      ${deliveryLine}
      <div class="cart-summary-row cart-summary-row--total">
        <span>Estimated Demo Total</span>
        <span>${formatMoney(totals.total)}</span>
      </div>
    </div>
    <button type="button" class="btn btn-primary btn-lg btn-block" id="place-demo-order-btn">
      Place demo order
    </button>
  `;

  document.getElementById("place-demo-order-btn").addEventListener("click", placeDemoOrder);
}

function openCartDrawer() {
  if (!els.authModal.hidden) {
    closeAuthModal();
  }
  clearToasts();
  state.lastFocusedBeforeOverlay = document.activeElement;
  renderCartDrawer();
  els.cartBackdrop.hidden = false;
  els.cartDrawer.hidden = false;
  els.headerCartBtn.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  els.cartCloseBtn.focus();
}

function closeCartDrawer() {
  els.cartBackdrop.hidden = true;
  els.cartDrawer.hidden = true;
  els.headerCartBtn.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
  if (
    state.lastFocusedBeforeOverlay &&
    typeof state.lastFocusedBeforeOverlay.focus === "function"
  ) {
    state.lastFocusedBeforeOverlay.focus();
  }
}

function initOverlays() {
  els.cartCloseBtn.addEventListener("click", closeCartDrawer);
  els.cartBackdrop.addEventListener("click", closeCartDrawer);
  els.authCloseBtn.addEventListener("click", closeAuthModal);
  els.authBackdrop.addEventListener("click", closeAuthModal);

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!els.authModal.hidden) {
      closeAuthModal();
    } else if (!els.cartDrawer.hidden) {
      closeCartDrawer();
    } else if (!els.mobileNavPanel.hidden) {
      setMobileNavOpen(false);
      els.mobileMenuToggle.focus();
    }
  });
}

/* ==========================================================================
   Unified Re-render & Boot
   ========================================================================== */
function syncAllViews() {
  syncAuthUI();
  renderFavourites();
  renderMenuGrid();
  renderOffers();
  renderCartDrawer();
}

function init() {
  initHeroVideoCarousel();
  initNavigation();
  initOverlays();
  initScrollAnimations();
  renderMenuTabs();
  renderCravingBoxBuilder();
  renderVisitDetails();
  syncAllViews();
}

init();
