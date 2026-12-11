/**
 * ============================================================================
 * LÓGICA DEL PANEL DE ADMINISTRADOR (FIREBASE AUTH + FIRESTORE)
 * ============================================================================
 */
(function () {
  const fbConfig = window.FIREBASE_CONFIG || {};
  const isFirebaseConfigured = Boolean(fbConfig.apiKey && fbConfig.projectId);
  let db = null;
  let auth = null;
  let previewMode = false;
  let products = [...(window.PRODUCTS || [])];
  const VIEW_STORAGE_KEY = "quya_admin_view_v1";
  let currentView = localStorage.getItem(VIEW_STORAGE_KEY) || "list";

  function applyAdminView(view) {
    currentView = ["details", "list", "grid-md", "grid-lg"].includes(view) ? view : "list";
    localStorage.setItem(VIEW_STORAGE_KEY, currentView);
    const listEl = document.getElementById("adminProdList");
    if (listEl) {
      listEl.classList.remove("view-details", "view-list", "view-grid-md", "view-grid-lg");
      listEl.classList.add(`view-${currentView}`);
    }
    document.querySelectorAll("[data-admin-view]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.adminView === currentView);
    });
  }

  const loginSection = document.getElementById("loginSection");
  const dashboardSection = document.getElementById("dashboardSection");
  const logoutBtn = document.getElementById("logoutBtn");
  const loginError = document.getElementById("loginError");
  const firebaseNotice = document.getElementById("firebaseNotice");
  const previewModeBtn = document.getElementById("previewModeBtn");
  const prodImageInput = document.getElementById("prodImage");
  const prodImageFile = document.getElementById("prodImageFile");
  const prodImagePreview = document.getElementById("prodImagePreview");
  const clearImageBtn = document.getElementById("clearImageBtn");

  function updateImagePreview(src) {
    if (src) {
      prodImagePreview.innerHTML = `<img src="${escapeHtml(src)}" alt="Vista previa" />`;
      clearImageBtn.hidden = false;
    } else {
      prodImagePreview.innerHTML = `<span>Sin imagen seleccionada</span>`;
      clearImageBtn.hidden = true;
    }
  }

  function compressImageToDataUrl(file, maxSize = 600, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Formato de imagen no válido."));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxSize || height > maxSize) {
            if (width >= height) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            } else {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  prodImageFile.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      prodImageInput.value = dataUrl;
      updateImagePreview(dataUrl);
    } catch (err) {
      alert(err.message);
    }
  });

  prodImageInput.addEventListener("input", (e) => {
    updateImagePreview(e.target.value.trim());
  });

  clearImageBtn.addEventListener("click", () => {
    prodImageFile.value = "";
    prodImageInput.value = "";
    updateImagePreview("");
  });

  if (isFirebaseConfigured && window.firebase) {
    firebase.initializeApp(fbConfig);
    auth = firebase.auth();
    db = firebase.firestore();

    auth.onAuthStateChanged((user) => {
      if (user) {
        showDashboard(`Sesión iniciada: ${user.email}`);
        loadFirestoreProducts();
        loadSiteSettings();
      } else {
        showLogin();
      }
    });
  } else {
    firebaseNotice.hidden = false;
    previewModeBtn.hidden = false;
  }

  function showLogin() {
    loginSection.hidden = false;
    dashboardSection.hidden = true;
    logoutBtn.hidden = true;
  }

  function showDashboard(statusText) {
    loginSection.hidden = true;
    dashboardSection.hidden = false;
    logoutBtn.hidden = false;
    document.getElementById("adminStatusText").textContent = statusText;
    renderBannerPreviews();
    renderCategoryImageSlots();
    renderProductList();
  }

  // Login form
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    if (!auth) {
      loginError.textContent = "Primero pega tu firebaseConfig en firebase-config.js (o usa Vista Previa).";
      loginError.hidden = false;
      return;
    }
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    try {
      await auth.signInWithEmailAndPassword(email, password);
    } catch (err) {
      loginError.textContent = "Correo o contraseña incorrectos: " + err.message;
      loginError.hidden = false;
    }
  });

  previewModeBtn.addEventListener("click", () => {
    previewMode = true;
    showDashboard("Modo vista previa local (los cambios no se guardan en la nube)");
  });

  logoutBtn.addEventListener("click", async () => {
    if (auth) await auth.signOut();
    previewMode = false;
    showLogin();
  });

  async function loadFirestoreProducts() {
    if (!db) return;
    const snap = await db.collection("products").get();
    if (!snap.empty) {
      products = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    }
    renderProductList();
  }

  function renderProductList() {
    const q = document.getElementById("adminSearch").value.trim().toLowerCase();
    const cat = document.getElementById("adminCatFilter").value;
    const filtered = products.filter((p) => {
      const matchCat =
        cat === "todos" ||
        (cat === "__novedades" ? Boolean(p.isNew) : p.category === cat);
      const matchQ = !q || p.name.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    const novCount = products.filter((p) => p.isNew && p.inStock && p.visible !== false).length;
    const novBadge = document.getElementById("adminNovedadesCount");
    if (novBadge) novBadge.textContent = `⭐ En Novedades (Inicio): ${novCount}`;

    document.getElementById("adminProdCount").textContent = filtered.length;
    const listEl = document.getElementById("adminProdList");
    listEl.innerHTML = filtered
      .map(
        (p) => `
      <div class="prod-row">
        <div class="prod-thumb">
          ${p.image ? `<img src="${escapeHtml(p.image)}" alt="" loading="lazy" />` : `<span>—</span>`}
        </div>
        <div class="prod-main">
          <h3 title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</h3>
          <div class="prod-meta">
            <span class="pill-tag">${escapeHtml(p.category.toUpperCase())}</span>
            <strong>S/ ${Number(p.price).toFixed(2)}</strong>
            ${p.isNew ? `<span class="pill-tag pill-tag--new">★ Novedad</span>` : ""}
            <span class="pill-tag ${p.inStock ? "" : "pill-tag--off"}">${p.inStock ? "Activo" : "Agotado"}</span>
            ${p.visible === false ? `<span class="pill-tag pill-tag--off">Oculto</span>` : ""}
          </div>
        </div>
        <div class="row-actions">
          <button type="button" class="btn btn-xs ${p.isNew ? "btn-star-active" : "btn-outline"}" data-toggle-new="${escapeHtml(p.id)}" title="${p.isNew ? "Quitar de Novedades" : "Mostrar en Novedades"}">
            ${p.isNew ? "★" : "☆"}
          </button>
          <button type="button" class="btn btn-xs btn-outline" data-toggle-stock="${escapeHtml(p.id)}" title="${p.inStock ? "Marcar agotado" : "Reactivar"}">
            ${p.inStock ? "Pausar" : "Activar"}
          </button>
          <button type="button" class="btn btn-xs btn-primary" data-edit-id="${escapeHtml(p.id)}">Editar</button>
          <button type="button" class="btn btn-xs btn-danger" data-delete-id="${escapeHtml(p.id)}">✕</button>
        </div>
      </div>`
      )
      .join("");
    applyAdminView(currentView);
  }

  // Save product
  document.getElementById("productForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = document.getElementById("editProdId").value;
    const id = editId || "prod-" + Date.now();
    const shadesRaw = document.getElementById("prodShades").value.trim();

    const payload = {
      id,
      name: document.getElementById("prodName").value.trim(),
      category: document.getElementById("prodCategory").value,
      price: Number(document.getElementById("prodPrice").value),
      shades: shadesRaw ? shadesRaw.split(",").map((s) => s.trim()).filter(Boolean) : [],
      image: document.getElementById("prodImage").value.trim(),
      description: document.getElementById("prodDesc").value.trim(),
      inStock: document.getElementById("prodInStock").checked,
      visible: document.getElementById("prodVisible").checked,
      isNew: document.getElementById("prodIsNew").checked,
      isBestSeller: document.getElementById("prodBestSeller").checked,
      type: "lipstick",
      palette: ["#ff5fa5", "#f5b3d7"],
    };

    if (db && !previewMode) {
      await db.collection("products").doc(id).set(payload, { merge: true });
      await loadFirestoreProducts();
    } else {
      const idx = products.findIndex((p) => p.id === id);
      if (idx >= 0) products[idx] = payload;
      else products.unshift(payload);
      renderProductList();
    }
    resetForm();
  });

  function resetForm() {
    document.getElementById("productForm").reset();
    document.getElementById("editProdId").value = "";
    document.getElementById("formTitle").textContent = "Agregar producto";
    document.getElementById("cancelEditBtn").hidden = true;
    document.getElementById("prodInStock").checked = true;
    document.getElementById("prodVisible").checked = true;
    prodImageFile.value = "";
    updateImagePreview("");
  }

  document.getElementById("cancelEditBtn").addEventListener("click", resetForm);
  document.getElementById("adminSearch").addEventListener("input", renderProductList);
  document.getElementById("adminCatFilter").addEventListener("change", renderProductList);

  // ================= PESTAÑAS DEL PANEL =================
  const tabBtns = document.querySelectorAll("[data-admin-tab]");
  const tabPanelProductos = document.getElementById("tabPanelProductos");
  const tabPanelPortada = document.getElementById("tabPanelPortada");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.adminTab;
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (tabPanelProductos) tabPanelProductos.hidden = target !== "productos";
      if (tabPanelPortada) tabPanelPortada.hidden = target !== "portada";
    });
  });

  document.getElementById("adminProdList").addEventListener("click", async (e) => {
    const editBtn = e.target.closest("[data-edit-id]");
    if (editBtn) {
      const p = products.find((item) => item.id === editBtn.dataset.editId);
      if (!p) return;
      document.getElementById("editProdId").value = p.id;
      document.getElementById("prodName").value = p.name;
      document.getElementById("prodCategory").value = p.category;
      document.getElementById("prodPrice").value = p.price;
      document.getElementById("prodShades").value = (p.shades || []).join(", ");
      document.getElementById("prodImage").value = p.image || "";
      updateImagePreview(p.image || "");
      document.getElementById("prodDesc").value = p.description || "";
      document.getElementById("prodInStock").checked = p.inStock !== false;
      document.getElementById("prodVisible").checked = p.visible !== false;
      document.getElementById("prodIsNew").checked = Boolean(p.isNew);
      document.getElementById("prodBestSeller").checked = Boolean(p.isBestSeller);
      document.getElementById("formTitle").textContent = "Editar producto";
      document.getElementById("cancelEditBtn").hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const newBtn = e.target.closest("[data-toggle-new]");
    if (newBtn) {
      const p = products.find((item) => item.id === newBtn.dataset.toggleNew);
      if (!p) return;
      p.isNew = !p.isNew;
      if (db && !previewMode) {
        await db.collection("products").doc(p.id).update({ isNew: p.isNew });
      }
      renderProductList();
      return;
    }

    const stockBtn = e.target.closest("[data-toggle-stock]");
    if (stockBtn) {
      const p = products.find((item) => item.id === stockBtn.dataset.toggleStock);
      if (!p) return;
      p.inStock = !p.inStock;
      if (db && !previewMode) {
        await db.collection("products").doc(p.id).update({ inStock: p.inStock });
      }
      renderProductList();
      return;
    }

    const delBtn = e.target.closest("[data-delete-id]");
    if (delBtn) {
      const id = delBtn.dataset.deleteId;
      if (!confirm("¿Eliminar este producto del catálogo?")) return;
      if (db && !previewMode) {
        await db.collection("products").doc(id).delete();
      }
      products = products.filter((item) => item.id !== id);
      renderProductList();
    }
  });

  // ================= BANNERS DEL CARRUSEL & IMÁGENES DE CATEGORÍAS =================
  const LINEA_CATEGORIES = (window.CATEGORIES || []).filter((c) => c.illustration);
  let heroBanners = { slide1: "", slide2: "", slide3: "" };
  let categoryImages = {};

  function renderBannerPreviews() {
    [1, 2, 3].forEach((n) => {
      const src = heroBanners[`slide${n}`] || "";
      const prev = document.getElementById(`bannerPreview${n}`);
      const clearBtn = document.getElementById(`clearBanner${n}`);
      if (!prev) return;
      if (src) {
        prev.innerHTML = `<img src="${escapeHtml(src)}" alt="Banner ${n}" />`;
        if (clearBtn) clearBtn.hidden = false;
      } else {
        prev.innerHTML = `<span>Diseño por defecto</span>`;
        if (clearBtn) clearBtn.hidden = true;
      }
    });
  }

  function renderCategoryImageSlots() {
    const grid = document.getElementById("adminCatImagesGrid");
    if (!grid) return;
    grid.innerHTML = LINEA_CATEGORIES.map((cat) => {
      const src = categoryImages[cat.id] || "";
      return `
        <div class="banner-slot">
          <div class="banner-slot-title"><span>${escapeHtml(cat.name)}</span></div>
          <div class="cat-img-preview">
            ${src ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(cat.name)}" />` : `<span>Ilustración por defecto</span>`}
          </div>
          <div class="upload-btn-row">
            <label for="catFile_${escapeHtml(cat.id)}" class="btn btn-mint" style="margin:0; cursor:pointer; font-size:0.78rem;">📷 Subir</label>
            <button type="button" class="btn btn-outline" data-clear-catimg="${escapeHtml(cat.id)}" ${src ? "" : "hidden"} style="font-size:0.78rem;">Quitar</button>
          </div>
          <input type="file" id="catFile_${escapeHtml(cat.id)}" data-cat-file="${escapeHtml(cat.id)}" accept="image/*" hidden />
        </div>`;
    }).join("");
  }

  async function loadSiteSettings() {
    if (!db) return;
    try {
      const [heroDoc, catDoc] = await Promise.all([
        db.collection("settings").doc("hero").get(),
        db.collection("settings").doc("categories").get(),
      ]);
      if (heroDoc.exists) {
        heroBanners = { slide1: "", slide2: "", slide3: "", ...heroDoc.data() };
      }
      if (catDoc.exists) {
        categoryImages = { ...catDoc.data() };
      }
      renderBannerPreviews();
      renderCategoryImageSlots();
    } catch {
      // Ignore if docs do not exist yet
    }
  }

  // Banner file inputs & clear buttons
  document.querySelectorAll("[data-banner-file]").forEach((input) => {
    input.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      const slot = input.dataset.bannerFile;
      if (!file) return;
      try {
        heroBanners[`slide${slot}`] = await compressImageToDataUrl(file, 1100, 0.75);
        renderBannerPreviews();
      } catch (err) {
        alert(err.message);
      }
    });
  });

  document.querySelectorAll("[data-clear-banner]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const slot = btn.dataset.clearBanner;
      heroBanners[`slide${slot}`] = "";
      const fileInput = document.getElementById(`bannerFile${slot}`);
      if (fileInput) fileInput.value = "";
      renderBannerPreviews();
    });
  });

  document.getElementById("saveBannersBtn").addEventListener("click", async () => {
    if (db && !previewMode) {
      try {
        await db.collection("settings").doc("hero").set(heroBanners);
        alert("¡Banners del carrusel guardados! Ya se ven en tu tienda.");
      } catch (err) {
        alert("Error al guardar banners: " + err.message);
      }
    } else {
      alert("Banners actualizados en modo vista previa local.");
    }
  });

  // Category image file inputs & clear buttons (event delegation)
  const catGridEl = document.getElementById("adminCatImagesGrid");
  catGridEl.addEventListener("change", async (e) => {
    const input = e.target.closest("[data-cat-file]");
    if (!input) return;
    const file = input.files?.[0];
    const catId = input.dataset.catFile;
    if (!file) return;
    try {
      categoryImages[catId] = await compressImageToDataUrl(file, 480, 0.78);
      renderCategoryImageSlots();
    } catch (err) {
      alert(err.message);
    }
  });

  catGridEl.addEventListener("click", (e) => {
    const clearBtn = e.target.closest("[data-clear-catimg]");
    if (!clearBtn) return;
    const catId = clearBtn.dataset.clearCatimg;
    categoryImages[catId] = "";
    renderCategoryImageSlots();
  });

  document.getElementById("saveCatImagesBtn").addEventListener("click", async () => {
    if (db && !previewMode) {
      try {
        await db.collection("settings").doc("categories").set(categoryImages);
        alert("¡Imágenes de Nuestra Línea guardadas! Ya se ven en tu tienda.");
      } catch (err) {
        alert("Error al guardar categorías: " + err.message);
      }
    } else {
      alert("Imágenes de categorías actualizadas en modo vista previa local.");
    }
  });

  const viewSwitcherEl = document.getElementById("adminViewSwitcher");
  if (viewSwitcherEl) {
    viewSwitcherEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-admin-view]");
      if (!btn) return;
      applyAdminView(btn.dataset.adminView);
    });
    applyAdminView(currentView);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();
