/**
 * ============================================================================
 * LÓGICA PRINCIPAL DE CATÁLOGO, CARRITO Y LISTA PARA WHATSAPP
 * ============================================================================
 */
(function () {
  const CONFIG = window.STORE_CONFIG;
  const CATEGORIES = window.CATEGORIES;
  let PRODUCTS = (window.PRODUCTS || []).filter((p) => p.visible !== false);
  let CUSTOM_CATEGORY_IMAGES = {};
  const CART_STORAGE_KEY = "tienda_jhess_cart_v1";
  const IS_CATALOG_PAGE = Boolean(document.getElementById("catalogGrid"));

  const state = {
    activeCategory: "todos",
    searchQuery: "",
    onlyInStock: false,
    maxPrice: 100,
    sortBy: "featured",
    heroIndex: 0,
    bestsellerIndex: 0,
    activeLocationId: CONFIG.locations[0]?.id || "",
    cart: loadCart(),
    modalProductId: null,
    modalSelectedShade: "",
  };

  // ================= HELPERS =================
  function formatMoney(amount) {
    return `${CONFIG.currency} ${Number(amount).toFixed(2)}`;
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage errors in private browsing
    }
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function getCategoryLabel(catId) {
    return CATEGORIES.find((c) => c.id === catId)?.name || catId;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ================= SVG COSMETICS ARTWORK =================
  function renderProductVisual(product, extraClass = "product-svg-art") {
    if (product.image) {
      return `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />`;
    }

    const [c1, c2, c3, c4] = product.palette || ["#ff5fa5", "#f5b3d7", "#ffd54f", "#89cac0"];

    const shapes = {
      lipstick: `
        <rect x="44" y="64" width="32" height="44" rx="5" fill="#fff" stroke="#ff5fa5" stroke-width="3"/>
        <rect x="44" y="84" width="32" height="24" rx="4" fill="#bd4286"/>
        <rect x="48" y="42" width="24" height="24" rx="3" fill="${c2}"/>
        <path d="M50 42 L50 18 C50 11 70 8 70 24 L70 42 Z" fill="${c1}"/>
        <circle cx="30" cy="36" r="4" fill="#ffd5ec"/>
        <circle cx="90" cy="52" r="5" fill="#89cac0"/>`,
      gloss: `
        <rect x="46" y="46" width="28" height="62" rx="10" fill="${c2}" stroke="#ff5fa5" stroke-width="3"/>
        <rect x="49" y="54" width="22" height="44" rx="7" fill="${c1}" opacity="0.82"/>
        <rect x="49" y="18" width="22" height="28" rx="6" fill="#ff5fa5"/>
        <path d="M55 62 L55 90" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`,
      tint: `
        <path d="M40 52 C40 42 80 42 80 52 L77 98 C77 104 43 104 43 98 Z" fill="${c1}" stroke="#fff" stroke-width="3"/>
        <rect x="48" y="20" width="24" height="26" rx="6" fill="${c2}" stroke="#ff5fa5" stroke-width="2.5"/>
        <circle cx="60" cy="76" r="9" fill="#fff" opacity="0.4"/>`,
      serum: `
        <rect x="52" y="14" width="16" height="22" rx="8" fill="#ff5fa5"/>
        <rect x="46" y="34" width="28" height="14" rx="4" fill="#fff" stroke="${c1}" stroke-width="2.5"/>
        <rect x="38" y="48" width="44" height="58" rx="12" fill="${c1}" stroke="#fff" stroke-width="3"/>
        <rect x="44" y="62" width="32" height="30" rx="6" fill="#fff"/>
        <circle cx="60" cy="77" r="7" fill="${c2}"/>`,
      pencil: `
        <g transform="rotate(28 60 60)">
          <rect x="53" y="22" width="14" height="78" rx="4" fill="${c1}"/>
          <polygon points="53,22 67,22 60,8" fill="${c2}"/>
          <rect x="53" y="86" width="14" height="14" rx="3" fill="#ff5fa5"/>
        </g>`,
      palette: `
        <rect x="16" y="28" width="88" height="64" rx="12" fill="#ff5fa5" stroke="#fff" stroke-width="3"/>
        <rect x="23" y="35" width="74" height="50" rx="8" fill="#fff1f1"/>
        <circle cx="37" cy="49" r="9" fill="${c1}"/>
        <circle cx="60" cy="49" r="9" fill="${c2}"/>
        <circle cx="83" cy="49" r="9" fill="${c3 || "#ffd54f"}"/>
        <circle cx="37" cy="71" r="9" fill="${c4 || "#89cac0"}"/>
        <circle cx="60" cy="71" r="9" fill="#d83289"/>
        <circle cx="83" cy="71" r="9" fill="#a680ac"/>`,
      mascara: `
        <rect x="28" y="42" width="24" height="64" rx="8" fill="${c1}" stroke="#ff5fa5" stroke-width="2.5"/>
        <rect x="30" y="18" width="20" height="24" rx="4" fill="${c2}"/>
        <line x1="76" y1="26" x2="76" y2="96" stroke="#ff5fa5" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="76" cy="34" rx="9" ry="15" fill="${c1}"/>
        <rect x="68" y="76" width="16" height="24" rx="5" fill="#ff5fa5"/>`,
      liner: `
        <g transform="rotate(-24 60 60)">
          <rect x="52" y="28" width="16" height="72" rx="6" fill="${c1}"/>
          <polygon points="55,28 65,28 60,10" fill="${c2}"/>
          <rect x="52" y="54" width="16" height="8" fill="#fff" opacity="0.7"/>
        </g>`,
      compact: `
        <circle cx="60" cy="62" r="36" fill="#fff" stroke="#ff5fa5" stroke-width="4"/>
        <circle cx="60" cy="62" r="25" fill="${c1}"/>
        <path d="M46 54 Q60 44 74 54" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.65"/>`,
      bottle: `
        <rect x="49" y="14" width="22" height="14" rx="4" fill="#ff5fa5"/>
        <rect x="44" y="28" width="32" height="12" rx="4" fill="#fff" stroke="#ff80b7" stroke-width="2.5"/>
        <rect x="36" y="40" width="48" height="66" rx="14" fill="${c1}" stroke="#fff" stroke-width="3"/>
        <rect x="44" y="56" width="32" height="32" rx="6" fill="#fff" opacity="0.9"/>
        <circle cx="60" cy="72" r="7" fill="${c2}"/>`,
      jar: `
        <rect x="26" y="46" width="68" height="48" rx="14" fill="${c1}" stroke="#fff" stroke-width="3"/>
        <rect x="22" y="32" width="76" height="18" rx="8" fill="${c2}" stroke="#fff" stroke-width="2.5"/>
        <rect x="38" y="60" width="44" height="20" rx="6" fill="#fff"/>`,
      spray: `
        <rect x="50" y="16" width="20" height="18" rx="4" fill="#ff5fa5"/>
        <rect x="38" y="38" width="44" height="66" rx="14" fill="${c1}" stroke="#fff" stroke-width="3"/>
        <rect x="45" y="54" width="30" height="32" rx="6" fill="#fff"/>
        <circle cx="60" cy="70" r="8" fill="${c2}"/>`,
      nail: `
        <rect x="48" y="16" width="24" height="32" rx="5" fill="#fff" stroke="#ff5fa5" stroke-width="2.5"/>
        <path d="M34 52 C34 46 86 46 86 52 L82 98 C82 104 38 104 38 98 Z" fill="${c1}" stroke="#fff" stroke-width="3"/>
        <rect x="44" y="62" width="12" height="26" rx="6" fill="#fff" opacity="0.5"/>`,
      brush: `
        <g transform="rotate(24 60 60)">
          <rect x="54" y="48" width="12" height="58" rx="6" fill="${c1}"/>
          <rect x="52" y="38" width="16" height="14" rx="3" fill="#fff" stroke="#ff5fa5" stroke-width="2"/>
          <path d="M46 38 C46 14 74 14 74 38 Z" fill="${c2}"/>
        </g>`,
      sponge: `
        <path d="M60 22 C74 42 88 58 88 76 C88 92 75 102 60 102 C45 102 32 92 32 76 C32 58 46 42 60 22 Z" fill="${c1}" stroke="#fff" stroke-width="3"/>
        <path d="M46 66 Q50 56 58 48" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.6"/>`,
      pack: `
        <rect x="24" y="42" width="72" height="58" rx="12" fill="#fff" stroke="#ff5fa5" stroke-width="3"/>
        <rect x="20" y="30" width="80" height="18" rx="7" fill="${c1}"/>
        <rect x="54" y="30" width="12" height="70" fill="${c2}"/>
        <circle cx="38" cy="70" r="9" fill="#ffd5ec"/>
        <circle cx="82" cy="70" r="9" fill="#89cac0"/>`,
    };

    return `
      <svg class="${extraClass}" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="50" fill="#fff1f1"/>
        ${shapes[product.type] || shapes.lipstick}
      </svg>`;
  }

  function renderCategoryIllustration(kind) {
    const map = {
      eyes: `
        <svg class="linea-illustration" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="52" fill="#ffd5ec"/>
          <path d="M22 62 Q60 30 98 62 Q60 92 22 62 Z" fill="#fff" stroke="#ff5fa5" stroke-width="4"/>
          <circle cx="60" cy="61" r="16" fill="#7771d6"/>
          <circle cx="60" cy="61" r="8" fill="#56213f"/>
          <circle cx="65" cy="56" r="3.5" fill="#fff"/>
          <path d="M36 42 L30 30 M52 36 L50 24 M68 36 L70 24 M84 42 L90 30" stroke="#ff5fa5" stroke-width="4" stroke-linecap="round"/>
        </svg>`,
      lips: `
        <svg class="linea-illustration" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="52" fill="#ffd5ec"/>
          <path d="M22 60 C34 42 50 42 60 50 C70 42 86 42 98 60 C84 82 36 82 22 60 Z" fill="#ff5fa5" stroke="#fff" stroke-width="3"/>
          <path d="M28 60 Q60 66 92 60" stroke="#bd4286" stroke-width="3" stroke-linecap="round"/>
          <path d="M44 68 Q60 74 74 68" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
        </svg>`,
      face: `
        <svg class="linea-illustration" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="52" fill="#ffd5ec"/>
          <circle cx="60" cy="62" r="32" fill="#fff" stroke="#ff5fa5" stroke-width="4"/>
          <circle cx="60" cy="62" r="22" fill="#ff80b7"/>
          <path d="M48 54 Q60 44 72 54" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
        </svg>`,
      skincare: `
        <svg class="linea-illustration" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="52" fill="#e7edeb"/>
          <rect x="52" y="18" width="16" height="20" rx="8" fill="#ff5fa5"/>
          <rect x="38" y="42" width="44" height="56" rx="12" fill="#89cac0" stroke="#fff" stroke-width="3.5"/>
          <rect x="46" y="56" width="28" height="26" rx="6" fill="#fff"/>
          <circle cx="60" cy="69" r="6" fill="#ff5fa5"/>
        </svg>`,
      nails: `
        <svg class="linea-illustration" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="52" fill="#ffd5ec"/>
          <rect x="48" y="18" width="24" height="30" rx="5" fill="#fff" stroke="#ff5fa5" stroke-width="3"/>
          <path d="M35 50 C35 45 85 45 85 50 L81 94 C81 100 39 100 39 94 Z" fill="#d83289" stroke="#fff" stroke-width="3"/>
        </svg>`,
      accessories: `
        <svg class="linea-illustration" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="52" fill="#ffd5ec"/>
          <g transform="rotate(24 60 60)">
            <rect x="54" y="48" width="12" height="52" rx="6" fill="#7771d6"/>
            <rect x="52" y="38" width="16" height="14" rx="3" fill="#fff" stroke="#ff5fa5" stroke-width="2.5"/>
            <path d="M44 38 C44 14 76 14 76 38 Z" fill="#ff5fa5"/>
          </g>
        </svg>`,
    };
    return map[kind] || map.lips;
  }

  // ================= SOCIAL MEDIA ICONS =================
  function renderSocialIconsHtml() {
    const { instagram, facebook, tiktok } = CONFIG.social;
    const links = [
      {
        name: "Facebook",
        url: facebook,
        svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 9H16V6h-2.5C11.6 6 10 7.6 10 9.5V11H8v3h2v7h3v-7h2.3l.7-3H13v-1.5c0-.3.2-.5.5-.5z"/></svg>`,
      },
      {
        name: "Instagram",
        url: instagram,
        svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`,
      },
      {
        name: "TikTok",
        url: tiktok,
        svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.2 4.2 0 0 0 19 7v3a7.2 7.2 0 0 1-3-.7v5.5a5.3 5.3 0 1 1-4.6-5.2v3a2.4 2.4 0 1 0 1.6 2.2V3h3a4.2 4.2 0 0 0 .6 2.8z"/></svg>`,
      },
    ];

    return links
      .map(
        (s) => `
        <a class="social-circle" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${s.name}" title="${s.name}">
          ${s.svg}
        </a>`
      )
      .join("");
  }

  // ================= BRAND & CONFIG INIT =================
  function initBrandingAndConfig() {
    document.title = IS_CATALOG_PAGE ? `Catálogo — ${CONFIG.fullBrandTitle}` : CONFIG.fullBrandTitle;
    const logoImg = document.getElementById("brandLogoImg");
    if (logoImg && CONFIG.logoImage) {
      logoImg.src = CONFIG.logoImage;
      logoImg.alt = CONFIG.fullBrandTitle;
    }
    const heroBadge = document.getElementById("heroBadgeName");
    if (heroBadge) heroBadge.textContent = CONFIG.brandName;
    const marqueeA = document.getElementById("marqueeTextA");
    const marqueeB = document.getElementById("marqueeTextB");
    if (marqueeA) marqueeA.textContent = CONFIG.marqueeText;
    if (marqueeB) marqueeB.textContent = CONFIG.marqueeText;
    document.getElementById("footerEmailText").textContent = CONFIG.email;
    document.getElementById("footerEmailLink").href = `mailto:${CONFIG.email}`;
    document.getElementById("footerBrandCopy").textContent = `© ${new Date().getFullYear()} ${CONFIG.fullBrandTitle}`;

    const socialsHtml = renderSocialIconsHtml();
    document.getElementById("headerSocials").innerHTML = socialsHtml;
    document.getElementById("drawerSocials").innerHTML = socialsHtml;
    document.getElementById("footerSocials").innerHTML = socialsHtml;

    const waFab = document.getElementById("whatsappFab");
    waFab.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(
      `¡Hola ${CONFIG.fullBrandTitle}! Quisiera hacer una consulta sobre su catálogo.`
    )}`;

    // Delivery & payment dropdowns inside cart
    document.getElementById("deliverySelect").innerHTML = CONFIG.deliveryOptions
      .map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`)
      .join("");
    document.getElementById("paymentSelect").innerHTML = CONFIG.paymentMethods
      .map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`)
      .join("");
  }

  // ================= NAVIGATION & FILTERS =================
  function selectCategory(catId, shouldScroll = true) {
    if (!IS_CATALOG_PAGE) {
      const target = catId && catId !== "todos" ? `catalogo.html?cat=${encodeURIComponent(catId)}` : "catalogo.html";
      window.location.href = target;
      return;
    }
    state.activeCategory = catId;
    renderNavigation();
    renderCatalog();

    if (window.history && window.history.replaceState) {
      const params = new URLSearchParams(window.location.search);
      if (catId && catId !== "todos") params.set("cat", catId);
      else params.delete("cat");
      const qs = params.toString();
      window.history.replaceState(null, "", qs ? `catalogo.html?${qs}` : "catalogo.html");
    }

    if (shouldScroll) {
      document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
    }
  }

  function renderNavigation() {
    const desktopNav = document.getElementById("desktopCategoryNav");
    const mainCats = CATEGORIES.filter((c) => c.id !== "packs");
    if (desktopNav) {
      desktopNav.innerHTML =
        mainCats
          .map(
            (cat) => `
          <button type="button" class="nav-cat-btn ${IS_CATALOG_PAGE && state.activeCategory === cat.id ? "is-active" : ""}" data-filter-cat="${cat.id}">
            ${escapeHtml(cat.navLabel)}
          </button>`
          )
          .join("") +
        `<button type="button" class="nav-packs-pill ${IS_CATALOG_PAGE && state.activeCategory === "packs" ? "is-active" : ""}" data-filter-cat="packs">PACKS</button>`;
    }

    // Mobile drawer list
    const mobileList = document.getElementById("mobileCategoryList");
    if (mobileList) {
      mobileList.innerHTML = mainCats
        .map(
          (cat) => `
        <li>
          <button type="button" class="drawer-cat-btn" data-filter-cat="${cat.id}" data-close-drawer>
            <span>${escapeHtml(cat.navLabel)}</span>
            <span>›</span>
          </button>
        </li>`
        )
        .join("");
    }

    // Sidebar radio filters (catalog page only)
    const sidebarList = document.getElementById("sidebarCategoryList");
    if (sidebarList) {
      sidebarList.innerHTML = CATEGORIES.map((cat) => {
        const count =
          cat.id === "todos"
            ? PRODUCTS.length
            : PRODUCTS.filter((p) => p.category === cat.id).length;
        return `
          <li>
            <button type="button" class="filter-radio-btn ${state.activeCategory === cat.id ? "is-active" : ""}" data-filter-cat="${cat.id}">
              <span class="filter-radio-left">
                <span class="radio-ring"></span>
                <span>${escapeHtml(cat.name)}</span>
              </span>
              <span class="filter-count">${count}</span>
            </button>
          </li>`;
      }).join("");
    }

    // Mobile horizontal category pills (catalog page only)
    const mobilePills = document.getElementById("mobileCatPills");
    if (mobilePills) {
      mobilePills.innerHTML = CATEGORIES.map(
        (cat) => `
        <button type="button" class="mobile-cat-pill ${state.activeCategory === cat.id ? "is-active" : ""}" data-filter-cat="${cat.id}">
          ${escapeHtml(cat.name)}
        </button>`
      ).join("");
    }
  }

  // ================= HERO CAROUSEL =================
  function initHeroSlider() {
    const slides = document.querySelectorAll(".hero-slide");
    const dotsContainer = document.getElementById("heroDots");
    if (!slides.length || !dotsContainer) return;
    dotsContainer.innerHTML = Array.from(slides)
      .map(
        (_, i) =>
          `<button type="button" class="hero-dot ${i === 0 ? "is-active" : ""}" data-hero-dot="${i}" aria-label="Banner ${i + 1}"></button>`
      )
      .join("");

    function goToSlide(index) {
      state.heroIndex = (index + slides.length) % slides.length;
      document.getElementById("heroSlides").style.transform = `translateX(-${state.heroIndex * 100}%)`;
      dotsContainer.querySelectorAll(".hero-dot").forEach((dot, idx) => {
        dot.classList.toggle("is-active", idx === state.heroIndex);
      });
    }

    document.getElementById("heroPrev").addEventListener("click", () => goToSlide(state.heroIndex - 1));
    document.getElementById("heroNext").addEventListener("click", () => goToSlide(state.heroIndex + 1));
    dotsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-hero-dot]");
      if (btn) goToSlide(Number(btn.dataset.heroDot));
    });

    setInterval(() => goToSlide(state.heroIndex + 1), 6500);
  }

  // ================= PRODUCT CARD TEMPLATE =================
  function renderProductCard(product) {
    const badgeHtml = !product.inStock
      ? `<span class="starburst-badge starburst-badge--soldout">Agotado</span>`
      : product.isNew
      ? `<span class="starburst-badge">Nuevo</span>`
      : "";

    const categoryTag = `<span class="product-shades-preview">${escapeHtml(
      getCategoryLabel(product.category)
    )}</span>`;

    return `
      <article class="product-card ${product.inStock ? "" : "is-out-of-stock"}">
        <div class="product-media" data-open-modal="${escapeHtml(product.id)}" title="Ver detalle">
          ${badgeHtml}
          ${renderProductVisual(product)}
          ${categoryTag}
        </div>
        <div class="product-info">
          <h3 class="product-title" data-open-modal="${escapeHtml(product.id)}">${escapeHtml(product.name)}</h3>
          <span class="product-price-tag">${formatMoney(product.price)}</span>
          <button
            type="button"
            class="product-buy-btn"
            data-add-cart="${escapeHtml(product.id)}"
            ${product.inStock ? "" : "disabled"}
          >
            ${product.inStock ? "AGREGAR" : "AGOTADO"}
          </button>
        </div>
      </article>`;
  }

  // ================= NOVEDADES & NUESTRA LÍNEA =================
  function renderNovedades() {
    const grid = document.getElementById("novedadesGrid");
    if (!grid) return;
    let newProducts = PRODUCTS.filter((p) => p.isNew && p.inStock);
    if (newProducts.length === 0) {
      newProducts = PRODUCTS.filter((p) => p.inStock).slice(0, 3);
    }
    grid.innerHTML = newProducts.map(renderProductCard).join("");
  }

  function renderNuestraLinea() {
    const grid = document.getElementById("nuestraLineaGrid");
    if (!grid) return;
    const lineaCats = CATEGORIES.filter((c) => c.illustration);
    grid.innerHTML = lineaCats
      .map((cat) => {
        const productImg = (PRODUCTS.find((p) => p.category === cat.id && p.image && p.visible !== false) || {}).image;
        const customImg = CUSTOM_CATEGORY_IMAGES[cat.id] || productImg;
        if (customImg) {
          return `
          <article class="linea-card linea-card--photo" data-filter-cat="${cat.id}" role="button" tabindex="0">
            <div class="linea-photo-wrap">
              <img class="linea-custom-img" src="${escapeHtml(customImg)}" alt="${escapeHtml(cat.name)}" loading="lazy" />
            </div>
            <span class="linea-title">${escapeHtml(cat.name)}</span>
            <span class="linea-cta">Comprar</span>
          </article>`;
        }
        return `
        <article class="linea-card" data-filter-cat="${cat.id}" role="button" tabindex="0">
          ${renderCategoryIllustration(cat.illustration)}
          <span class="linea-title">${escapeHtml(cat.name)}</span>
          <span class="linea-cta">Comprar</span>
        </article>`;
      })
      .join("");
  }

  // ================= MAIN CATALOG FILTER & SORT =================
  function getFilteredProducts() {
    let list = [...PRODUCTS];

    if (state.activeCategory !== "todos") {
      list = list.filter((p) => p.category === state.activeCategory);
    }

    if (state.onlyInStock) {
      list = list.filter((p) => p.inStock);
    }

    if (state.maxPrice < 100) {
      list = list.filter((p) => Number(p.price) <= state.maxPrice);
    }

    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          getCategoryLabel(p.category).toLowerCase().includes(q) ||
          (p.shades || []).some((s) => s.toLowerCase().includes(q))
      );
    }

    switch (state.sortBy) {
      case "bestseller":
        list.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
        break;
      case "newest":
        list.sort((a, b) => Number(b.isNew) - Number(a.isNew));
        break;
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "alpha":
        list.sort((a, b) => a.name.localeCompare(b.name, "es"));
        break;
      default:
        // Put in-stock first, then best sellers
        list.sort((a, b) => Number(b.inStock) - Number(a.inStock) || Number(b.isBestSeller) - Number(a.isBestSeller));
    }

    return list;
  }

  function renderCatalog() {
    const grid = document.getElementById("catalogGrid");
    if (!grid) return;
    const items = getFilteredProducts();
    const empty = document.getElementById("emptyCatalogState");
    const heading = document.getElementById("activeCategoryHeading");
    const countEl = document.getElementById("catalogItemCount");
    const searchBanner = document.getElementById("activeSearchBanner");

    heading.textContent = getCategoryLabel(state.activeCategory);
    countEl.textContent = `${items.length} ${items.length === 1 ? "artículo" : "artículos"}`;

    if (state.searchQuery.trim()) {
      searchBanner.hidden = false;
      document.getElementById("activeSearchTerm").textContent = `"${state.searchQuery.trim()}"`;
    } else {
      searchBanner.hidden = true;
    }

    if (items.length === 0) {
      grid.innerHTML = "";
      empty.hidden = false;
    } else {
      empty.hidden = true;
      grid.innerHTML = items.map(renderProductCard).join("");
    }
  }

  // ================= LO MÁS VENDIDO CAROUSEL =================
  function renderBestSellers() {
    const slideEl = document.getElementById("bestsellerSlide");
    const dotsEl = document.getElementById("bestsellerDots");
    if (!slideEl || !dotsEl) return;
    const best = PRODUCTS.filter((p) => p.isBestSeller && p.inStock);
    if (!best.length) return;

    const current = best[state.bestsellerIndex % best.length];
    slideEl.innerHTML = `
      <div class="bestseller-visual" data-open-modal="${escapeHtml(current.id)}" style="cursor:pointer;">
        ${renderProductVisual(current)}
      </div>
      <div class="bestseller-info">
        <span class="bestseller-tag">Favorito de nuestras clientas</span>
        <h3>${escapeHtml(current.name)}</h3>
        <p>${escapeHtml(current.description)}</p>
        <div class="bestseller-price">${formatMoney(current.price)}</div>
        <button type="button" class="pill-btn pill-btn--primary pill-btn--lg" data-add-cart="${escapeHtml(current.id)}">
          AGREGAR A MI LISTA
        </button>
      </div>`;

    document.getElementById("bestsellerDots").innerHTML = best
      .map(
        (_, i) =>
          `<button type="button" class="hero-dot ${i === state.bestsellerIndex % best.length ? "is-active" : ""}" data-best-dot="${i}" aria-label="Favorito ${i + 1}"></button>`
      )
      .join("");
  }

  // ================= VISÍTANOS ACCORDION =================
  function renderLocations() {
    const container = document.getElementById("locationTabs");
    if (!container) return;
    container.innerHTML = CONFIG.locations
      .map((loc) => {
        const isActive = loc.id === state.activeLocationId;
        return `
          <div class="location-item">
            <button type="button" class="location-tab-btn ${isActive ? "is-active" : ""}" data-loc-id="${escapeHtml(loc.id)}">
              <span>${escapeHtml(loc.name)}</span>
              <span>${isActive ? "−" : "+"}</span>
            </button>
            ${
              isActive
                ? `<div class="location-panel">
                    <p><strong>Detalle:</strong> ${escapeHtml(loc.address)}</p>
                    <p><strong>Horario:</strong> ${escapeHtml(loc.hours)}</p>
                    ${
                      loc.mapsUrl
                        ? `<a href="${escapeHtml(loc.mapsUrl)}" target="_blank" rel="noopener noreferrer">VER EN GOOGLE MAPS</a>`
                        : ""
                    }
                  </div>`
                : ""
            }
          </div>`;
      })
      .join("");
  }

  // ================= CART & WHATSAPP LIST BUILDER =================
  function addToCart(productId, chosenShade) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product || !product.inStock) return;

    const shade = chosenShade || (product.shades && product.shades[0]) || "";
    const existing = state.cart.find((item) => item.id === productId && item.shade === shade);

    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id: productId, shade, qty: 1 });
    }

    saveCart();
    renderCart();
    showToast(`✓ Agregado: ${product.name}`);
  }

  function updateCartQty(index, delta) {
    const item = state.cart[index];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      state.cart.splice(index, 1);
    }
    saveCart();
    renderCart();
  }

  function removeCartItem(index) {
    state.cart.splice(index, 1);
    saveCart();
    renderCart();
  }

  function getCartDetails() {
    let totalItems = 0;
    let totalPrice = 0;
    const enriched = [];

    state.cart.forEach((entry, index) => {
      const product = PRODUCTS.find((p) => p.id === entry.id);
      if (!product) return;
      const lineTotal = product.price * entry.qty;
      totalItems += entry.qty;
      totalPrice += lineTotal;
      enriched.push({ ...entry, index, product, lineTotal });
    });

    return { items: enriched, totalItems, totalPrice };
  }

  function renderCart() {
    const { items, totalItems, totalPrice } = getCartDetails();

    document.getElementById("headerCartCount").textContent = totalItems;
    document.getElementById("cartHeaderSubtitle").textContent = `${totalItems} ${
      totalItems === 1 ? "producto seleccionado" : "productos seleccionados"
    }`;
    document.getElementById("cartTotalValue").textContent = formatMoney(totalPrice);

    const floatingBar = document.getElementById("floatingCartBar");
    if (totalItems > 0) {
      floatingBar.hidden = false;
      document.getElementById("floatingCartCount").textContent = totalItems;
      document.getElementById("floatingCartTotal").textContent = formatMoney(totalPrice);
    } else {
      floatingBar.hidden = true;
    }

    const body = document.getElementById("cartBody");
    const footer = document.getElementById("cartFooter");

    if (items.length === 0) {
      footer.style.display = "none";
      body.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛍️</div>
          <h4>Tu lista está vacía</h4>
          <p>Elige tus cosméticos favoritos del catálogo y agrégalos aquí para armar tu pedido de WhatsApp.</p>
        </div>`;
      return;
    }

    footer.style.display = "block";
    body.innerHTML = items
      .map(
        ({ index, product, shade, qty, lineTotal }) => `
        <div class="cart-item">
          <div class="cart-item-thumb">${renderProductVisual(product, "")}</div>
          <div class="cart-item-info">
            <h4>${escapeHtml(product.name)}</h4>
            ${shade ? `<p class="cart-item-shade">Opción: ${escapeHtml(shade)}</p>` : ""}
            <span class="cart-item-price">${formatMoney(lineTotal)}</span>
          </div>
          <div class="cart-item-controls">
            <div class="qty-stepper">
              <button type="button" data-qty-minus="${index}" aria-label="Disminuir cantidad">−</button>
              <span>${qty}</span>
              <button type="button" data-qty-plus="${index}" aria-label="Aumentar cantidad">+</button>
            </div>
            <button type="button" class="remove-item-btn" data-remove-item="${index}">Quitar</button>
          </div>
        </div>`
      )
      .join("");
  }

  function buildWhatsAppMessage() {
    const { items, totalItems, totalPrice } = getCartDetails();
    if (items.length === 0) return "";

    const customerName = document.getElementById("customerNameInput").value.trim();
    const delivery = document.getElementById("deliverySelect").value;
    const payment = document.getElementById("paymentSelect").value;
    const note = document.getElementById("customerNoteInput").value.trim();

    const lines = [
      `¡Hola *${CONFIG.fullBrandTitle}*! ✨`,
      `Quiero hacer el siguiente pedido:`,
      ``,
    ];

    items.forEach(({ product, shade, qty, lineTotal }, idx) => {
      const shadeTxt = shade ? ` (${shade})` : "";
      lines.push(
        `${idx + 1}. *${qty}x* ${product.name}${shadeTxt} — ${formatMoney(lineTotal)}`
      );
    });

    lines.push(``);
    lines.push(`🛍️ *Cantidad total:* ${totalItems} producto(s)`);
    lines.push(`💖 *Total estimado:* ${formatMoney(totalPrice)}`);
    lines.push(``);
    if (customerName) lines.push(`👤 *Nombre:* ${customerName}`);
    lines.push(`🚚 *Entrega:* ${delivery}`);
    lines.push(`💳 *Pago:* ${payment}`);
    if (note) lines.push(`📍 *Dirección / Nota:* ${note}`);
    lines.push(``);
    lines.push(`¿Me confirmas disponibilidad para coordinar? ¡Gracias! 💕`);

    return lines.join("\n");
  }

  function sendCartToWhatsApp() {
    const msg = buildWhatsAppMessage();
    if (!msg) {
      showToast("Primero agrega al menos un producto");
      return;
    }
    const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function copyOrderList() {
    const msg = buildWhatsAppMessage();
    if (!msg) return;
    try {
      await navigator.clipboard.writeText(msg);
      showToast("✓ Lista copiada al portapapeles");
    } catch {
      showToast("No se pudo copiar automáticamente");
    }
  }

  // ================= DRAWERS & QUICK VIEW MODAL =================
  function toggleCartDrawer(open) {
    document.getElementById("cartDrawer").classList.toggle("is-open", open);
    document.getElementById("cartBackdrop").classList.toggle("is-open", open);
  }

  function toggleMobileDrawer(open) {
    const drawer = document.getElementById("mobileDrawer");
    const backdrop = document.getElementById("mobileMenuBackdrop");
    const btn = document.getElementById("mobileMenuToggle");
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    btn.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
  }

  function openProductModal(productId) {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    state.modalProductId = product.id;
    state.modalSelectedShade = (product.shades && product.shades[0]) || "";

    const shadesHtml =
      product.shades && product.shades.length
        ? `<div class="shade-pills" id="modalShadePills">
            ${product.shades
              .map(
                (shade, i) => `
                <button type="button" class="shade-pill ${i === 0 ? "is-selected" : ""}" data-select-shade="${escapeHtml(shade)}">
                  ${escapeHtml(shade)}
                </button>`
              )
              .join("")}
          </div>`
        : "";

    document.getElementById("modalContent").innerHTML = `
      <div class="modal-art-box">${renderProductVisual(product)}</div>
      <div>
        <span class="modal-category-pill">${escapeHtml(getCategoryLabel(product.category))}</span>
        <h3 class="modal-title" id="modalProductTitle">${escapeHtml(product.name)}</h3>
        <div class="modal-price">${formatMoney(product.price)}</div>
        <p class="modal-desc">${escapeHtml(product.description)}</p>
        ${shadesHtml}
        <button
          type="button"
          class="pill-btn pill-btn--primary pill-btn--lg"
          id="modalAddBtn"
          ${product.inStock ? "" : "disabled"}
        >
          ${product.inStock ? "AGREGAR A MI LISTA" : "PRODUCTO AGOTADO"}
        </button>
      </div>`;

    document.getElementById("productModalBackdrop").hidden = false;
  }

  function closeProductModal() {
    document.getElementById("productModalBackdrop").hidden = true;
    state.modalProductId = null;
  }

  // ================= EVENT BINDINGS =================
  function bindEvents() {
    // Global click delegation
    document.addEventListener("click", (e) => {
      const catBtn = e.target.closest("[data-filter-cat]");
      if (catBtn) {
        selectCategory(catBtn.dataset.filterCat, true);
        if (catBtn.hasAttribute("data-close-drawer")) {
          toggleMobileDrawer(false);
        }
        return;
      }

      if (e.target.closest("[data-close-drawer]")) {
        toggleMobileDrawer(false);
      }

      const addBtn = e.target.closest("[data-add-cart]");
      if (addBtn) {
        addToCart(addBtn.dataset.addCart);
        return;
      }

      const modalTrigger = e.target.closest("[data-open-modal]");
      if (modalTrigger) {
        openProductModal(modalTrigger.dataset.openModal);
        return;
      }

      const bestDot = e.target.closest("[data-best-dot]");
      if (bestDot) {
        state.bestsellerIndex = Number(bestDot.dataset.bestDot);
        renderBestSellers();
        return;
      }

      const locBtn = e.target.closest("[data-loc-id]");
      if (locBtn) {
        const id = locBtn.dataset.locId;
        state.activeLocationId = state.activeLocationId === id ? "" : id;
        renderLocations();
        return;
      }

      const minusBtn = e.target.closest("[data-qty-minus]");
      if (minusBtn) {
        updateCartQty(Number(minusBtn.dataset.qtyMinus), -1);
        return;
      }

      const plusBtn = e.target.closest("[data-qty-plus]");
      if (plusBtn) {
        updateCartQty(Number(plusBtn.dataset.qtyPlus), 1);
        return;
      }

      const removeBtn = e.target.closest("[data-remove-item]");
      if (removeBtn) {
        removeCartItem(Number(removeBtn.dataset.removeItem));
        return;
      }

      const shadeBtn = e.target.closest("[data-select-shade]");
      if (shadeBtn) {
        state.modalSelectedShade = shadeBtn.dataset.selectShade;
        document.querySelectorAll("#modalShadePills .shade-pill").forEach((el) => {
          el.classList.toggle("is-selected", el === shadeBtn);
        });
        return;
      }

      if (e.target.id === "modalAddBtn" && state.modalProductId) {
        addToCart(state.modalProductId, state.modalSelectedShade);
        closeProductModal();
      }
    });

    // Search forms (Desktop & Mobile)
    function handleSearchSubmit(inputId) {
      return (e) => {
        e.preventDefault();
        const q = document.getElementById(inputId).value.trim();
        if (q.toLowerCase() === "/admin") {
          window.location.href = "admin.html";
          return;
        }
        if (!IS_CATALOG_PAGE) {
          window.location.href = q ? `catalogo.html?q=${encodeURIComponent(q)}` : "catalogo.html";
          return;
        }
        state.searchQuery = q;
        renderCatalog();
        document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
      };
    }

    document.getElementById("desktopSearchForm")?.addEventListener("submit", handleSearchSubmit("desktopSearchInput"));
    document.getElementById("mobileSearchForm")?.addEventListener("submit", handleSearchSubmit("mobileSearchInput"));
    document.getElementById("desktopSearchInput")?.addEventListener("input", (e) => {
      if (!IS_CATALOG_PAGE) return;
      state.searchQuery = e.target.value;
      renderCatalog();
    });
    document.getElementById("mobileSearchInput")?.addEventListener("input", (e) => {
      if (!IS_CATALOG_PAGE) return;
      state.searchQuery = e.target.value;
      renderCatalog();
    });

    document.getElementById("clearSearchBtn")?.addEventListener("click", () => {
      state.searchQuery = "";
      document.getElementById("desktopSearchInput").value = "";
      document.getElementById("mobileSearchInput").value = "";
      renderCatalog();
    });

    document.getElementById("resetFiltersBtn")?.addEventListener("click", () => {
      state.activeCategory = "todos";
      state.onlyInStock = false;
      state.maxPrice = 100;
      state.searchQuery = "";
      const stockCb = document.getElementById("onlyInStockCheckbox");
      if (stockCb) stockCb.checked = false;
      const priceRange = document.getElementById("maxPriceRange");
      const priceLabel = document.getElementById("maxPriceLabel");
      if (priceRange) priceRange.value = 100;
      if (priceLabel) priceLabel.textContent = "Todos";
      document.getElementById("desktopSearchInput").value = "";
      document.getElementById("mobileSearchInput").value = "";
      renderNavigation();
      renderCatalog();
    });

    document.getElementById("maxPriceRange")?.addEventListener("input", (e) => {
      const val = Number(e.target.value);
      state.maxPrice = val;
      const label = document.getElementById("maxPriceLabel");
      if (label) label.textContent = val >= 100 ? "Todos" : formatMoney(val);
      renderCatalog();
    });

    document.getElementById("onlyInStockCheckbox")?.addEventListener("change", (e) => {
      state.onlyInStock = e.target.checked;
      renderCatalog();
    });

    document.getElementById("sortSelect")?.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });

    // Mobile drawer & search toggle
    document.getElementById("mobileMenuToggle").addEventListener("click", () => {
      const isOpen = document.getElementById("mobileDrawer").classList.contains("is-open");
      toggleMobileDrawer(!isOpen);
    });
    document.getElementById("mobileMenuBackdrop").addEventListener("click", () => toggleMobileDrawer(false));
    document.getElementById("mobileSearchToggle").addEventListener("click", () => {
      document.getElementById("mobileSearchBar").classList.toggle("is-open");
    });

    // Cart drawer toggles
    document.getElementById("openCartBtn").addEventListener("click", () => toggleCartDrawer(true));
    document.getElementById("floatingCartBar").addEventListener("click", () => toggleCartDrawer(true));
    document.getElementById("footerOpenCartLink").addEventListener("click", (e) => {
      e.preventDefault();
      toggleCartDrawer(true);
    });
    document.getElementById("closeCartBtn").addEventListener("click", () => toggleCartDrawer(false));
    document.getElementById("cartBackdrop").addEventListener("click", () => toggleCartDrawer(false));

    // Cart actions
    document.getElementById("sendWhatsappBtn").addEventListener("click", sendCartToWhatsApp);
    document.getElementById("copyListBtn").addEventListener("click", copyOrderList);
    document.getElementById("clearCartBtn").addEventListener("click", () => {
      state.cart = [];
      saveCart();
      renderCart();
      showToast("Lista vaciada");
    });

    // Modal close
    document.getElementById("closeModalBtn").addEventListener("click", closeProductModal);
    document.getElementById("productModalBackdrop").addEventListener("click", (e) => {
      if (e.target.id === "productModalBackdrop") closeProductModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeProductModal();
        toggleCartDrawer(false);
        toggleMobileDrawer(false);
      }
    });
  }

  // ================= OPTIONAL FIRESTORE SYNC =================
  function parseFirestoreValue(val) {
    if (!val) return undefined;
    if ("stringValue" in val) return val.stringValue;
    if ("booleanValue" in val) return val.booleanValue;
    if ("doubleValue" in val) return Number(val.doubleValue);
    if ("integerValue" in val) return Number(val.integerValue);
    if ("arrayValue" in val) {
      return (val.arrayValue.values || []).map(parseFirestoreValue);
    }
    return undefined;
  }

  async function syncProductsFromFirestore() {
    const fb = window.FIREBASE_CONFIG;
    if (!fb || !fb.projectId || !fb.apiKey) return;

    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        fb.projectId
      )}/databases/(default)/documents/products?key=${encodeURIComponent(fb.apiKey)}&pageSize=200`;
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data.documents) || data.documents.length === 0) return;

      const remoteProducts = data.documents
        .map((doc) => {
          const f = doc.fields || {};
          const docId = doc.name.split("/").pop();
          return {
            id: parseFirestoreValue(f.id) || docId,
            name: parseFirestoreValue(f.name) || "",
            category: parseFirestoreValue(f.category) || "ojos",
            price: Number(parseFirestoreValue(f.price) ?? 0),
            isNew: Boolean(parseFirestoreValue(f.isNew)),
            isBestSeller: Boolean(parseFirestoreValue(f.isBestSeller)),
            inStock: parseFirestoreValue(f.inStock) !== false,
            visible: parseFirestoreValue(f.visible) !== false,
            type: parseFirestoreValue(f.type) || "lipstick",
            palette: parseFirestoreValue(f.palette) || ["#ff5fa5", "#f5b3d7"],
            shades: parseFirestoreValue(f.shades) || [],
            description: parseFirestoreValue(f.description) || "",
            image: parseFirestoreValue(f.image) || "",
          };
        })
        .filter((p) => p.visible !== false && p.name);

      if (remoteProducts.length > 0) {
        PRODUCTS = remoteProducts;
        renderNavigation();
        renderNovedades();
        renderNuestraLinea();
        renderCatalog();
        renderBestSellers();
        renderCart();
      }
    } catch {
      // Fallback silencioso al catálogo local
    }
  }

  function initUrlParams() {
    if (!IS_CATALOG_PAGE) return;
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("cat");
    const q = params.get("q");
    if (cat && CATEGORIES.some((c) => c.id === cat)) {
      state.activeCategory = cat;
    }
    if (q) {
      state.searchQuery = q;
      const dInput = document.getElementById("desktopSearchInput");
      const mInput = document.getElementById("mobileSearchInput");
      if (dInput) dInput.value = q;
      if (mInput) mInput.value = q;
    }
  }

  async function syncSiteSettingsFromFirestore() {
    const fb = window.FIREBASE_CONFIG;
    if (!fb || !fb.projectId || !fb.apiKey || IS_CATALOG_PAGE) return;

    const base = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      fb.projectId
    )}/databases/(default)/documents/settings`;
    const keyParam = `?key=${encodeURIComponent(fb.apiKey)}`;

    try {
      const [heroRes, catRes] = await Promise.all([
        fetch(`${base}/hero${keyParam}`),
        fetch(`${base}/categories${keyParam}`),
      ]);

      if (heroRes.ok) {
        const heroData = await heroRes.json();
        const f = heroData.fields || {};
        const slides = document.querySelectorAll(".hero-slide");
        [1, 2, 3].forEach((n, idx) => {
          const imgSrc = parseFirestoreValue(f[`slide${n}`]);
          const slideEl = slides[idx];
          if (imgSrc && slideEl) {
            slideEl.classList.add("hero-slide--custom");
            slideEl.style.backgroundImage = `linear-gradient(90deg, rgba(245, 245, 245, 0.92) 0%, rgba(245, 245, 245, 0.6) 45%, rgba(245, 245, 245, 0) 70%), url("${imgSrc.replace(/"/g, '\\"')}")`;
          }
        });
      }

      if (catRes.ok) {
        const catData = await catRes.json();
        const f = catData.fields || {};
        const parsed = {};
        Object.keys(f).forEach((k) => {
          const val = parseFirestoreValue(f[k]);
          if (val) parsed[k] = val;
        });
        if (Object.keys(parsed).length > 0) {
          CUSTOM_CATEGORY_IMAGES = parsed;
          renderNuestraLinea();
        }
      }
    } catch {
      // Fallback silencioso a los diseños por defecto
    }
  }

  // ================= BOOTSTRAP =================
  function init() {
    initUrlParams();
    initBrandingAndConfig();
    initHeroSlider();
    renderNavigation();
    renderNovedades();
    renderNuestraLinea();
    renderCatalog();
    renderBestSellers();
    renderLocations();
    renderCart();
    bindEvents();
    syncProductsFromFirestore();
    syncSiteSettingsFromFirestore();
  }

  init();
})();
