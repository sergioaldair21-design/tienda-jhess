/**
 * ============================================================================
 * CONFIGURACIÓN DE LA TIENDA Y CATÁLOGO DE PRODUCTOS - QUYA COSMÉTICOS
 * ============================================================================
 * Guía rápida:
 * 1. Cambia tu número de WhatsApp en STORE_CONFIG.whatsappNumber.
 * 2. Si conectas Firebase en `firebase-config.js`, los productos se cargarán
 *    desde Firestore y podrás editarlos desde `admin.html`.
 *    Mientras tanto, la tienda usa esta lista local automáticamente.
 * ============================================================================
 */

window.STORE_CONFIG = {
  brandName: "QUYA",
  brandTagline: "Cosméticos",
  fullBrandTitle: "QUYA Cosméticos",
  logoImage: "img/logo-quya.png",
  currency: "S/",
  whatsappNumber: "51933861563",
  email: "contacto@quyacosmeticos.com",
  marqueeText:
    "Delivery a nivel nacional 🚚 ¡Arma tu lista y envíala directo a nuestro WhatsApp! · Brilla todos los días ✨ · Catálogo actualizado",
  social: {
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
    tiktok: "https://www.tiktok.com/",
  },
  deliveryOptions: [
    "Delivery a domicilio",
    "Contraentrega en punto acordado",
    "Envío por agencia (Provincia)",
  ],
  paymentMethods: [
    "Yape / Plin",
    "Transferencia bancaria",
    "Pago contraentrega",
  ],
  locations: [
    {
      id: "loc-1",
      name: "DELIVERY EXPRESS",
      address: "Envíos el mismo día en toda la ciudad (previa coordinación por WhatsApp).",
      hours: "Lun a Sáb: 9:00 am - 7:00 pm",
      mapsUrl: "",
    },
    {
      id: "loc-2",
      name: "CONTRAENTREGA SEGURA",
      address: "Puntos céntricos y estaciones principales a coordinar al confirmar tu lista.",
      hours: "Horarios flexibles previa cita",
      mapsUrl: "",
    },
    {
      id: "loc-3",
      name: "ENVÍOS A PROVINCIA",
      address: "Despachos por Shalom u Olva Courier a todo el país con seguimiento.",
      hours: "Despachos diarios hasta las 4:00 pm",
      mapsUrl: "",
    },
  ],
};

window.CATEGORIES = [
  { id: "todos", name: "Todo el Catálogo", navLabel: "VER TODO" },
  { id: "ojos", name: "Ojos", navLabel: "OJOS", illustration: "eyes" },
  { id: "labios", name: "Labios", navLabel: "LABIOS", illustration: "lips" },
  { id: "rostro", name: "Rostro", navLabel: "ROSTRO", illustration: "face" },
  { id: "skincare", name: "Skincare", navLabel: "SKINCARE", illustration: "skincare" },
  { id: "unas", name: "Uñas y Esmaltes", navLabel: "UÑAS Y ESMALTES", illustration: "nails" },
  { id: "accesorios", name: "Accesorios", navLabel: "ACCESORIOS", illustration: "accessories" },
  { id: "packs", name: "Packs", navLabel: "PACKS" },
];

/**
 * CATÁLOGO LIMPIO (22 PRODUCTOS, SIN CÓDIGOS DE PROVEEDOR)
 */
window.PRODUCTS = [
  // ================= OJOS (7) =================
  {
    id: "prod-01",
    name: "Pestañas 1x1 Natural Nossa (x12 pcs)",
    category: "ojos",
    price: 6.5,
    isNew: true,
    isBestSeller: true,
    inStock: true,
    visible: true,
    type: "mascara",
    palette: ["#2d1b28", "#ff5fa5"],
    shades: [],
    description:
      "Pestañas individuales 1x1 de acabado natural marca Nossa, presentación por caja de 12 piezas.",
    image: "img/mspa-110.jpg",
  },
  {
    id: "prod-02",
    name: "Pestañas 1x1 Linda Jhade Surtido",
    category: "ojos",
    price: 14.9,
    isNew: true,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "mascara",
    palette: ["#ff5fa5", "#f5b3d7"],
    shades: [],
    description:
      "Pestañas 1x1 Linda Jhade en tamaños surtidos para una mirada definida y ligera.",
    image: "img/ad-2811.jpg",
  },
  {
    id: "prod-03",
    name: "Pestaña Libro Eyelash Volumen Natural",
    category: "ojos",
    price: 10.9,
    isNew: false,
    isBestSeller: true,
    inStock: true,
    visible: true,
    type: "mascara",
    palette: ["#ff80b7", "#56213f"],
    shades: [],
    description:
      "Práctico libro de pestañas postizas reutilizables con acabado esponjoso y natural.",
    image: "img/23959-ns108.jpg",
  },
  {
    id: "prod-04",
    name: "Pestaña Libro Eyelash Efecto Wispy",
    category: "ojos",
    price: 10.9,
    isNew: false,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "mascara",
    palette: ["#a680ac", "#ffd5ec"],
    shades: [],
    description:
      "Libro de pestañas postizas ligeras de fácil colocación para uso diario o eventos.",
    image: "img/23960-ns107.jpg",
  },
  {
    id: "prod-05",
    name: "Pestañas en Libro Eyelash Newshomo",
    category: "ojos",
    price: 10.9,
    isNew: false,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "mascara",
    palette: ["#d83289", "#f5b3d7"],
    shades: [],
    description:
      "Set de pestañas en libro marca Newshomo con variedad de largos para un volumen glam.",
    image: "",
  },
  {
    id: "prod-06",
    name: "Sombra de Ojos 70 Color Revel",
    category: "ojos",
    price: 10.9,
    isNew: true,
    isBestSeller: true,
    inStock: true,
    visible: true,
    type: "palette",
    palette: ["#ff5fa5", "#7771d6", "#ffd54f", "#89cac0"],
    shades: [],
    description:
      "Megapaleta de 70 sombras Color Revel que combina tonos mate, satinados y glitter de alta pigmentación.",
    image: "img/sh-490.jpg",
  },
  {
    id: "prod-07",
    name: "Sombra de Ceja Romántic Color (x24 pzs)",
    category: "ojos",
    price: 66.0,
    isNew: false,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "compact",
    palette: ["#56213f", "#a680ac"],
    shades: [],
    description:
      "Dúo compacto de sombras para cejas Romántic Color con textura suave y acabado natural (presentación por caja de 24 piezas).",
    image: "img/rc5188.jpg",
  },

  // ================= LABIOS (3) =================
  {
    id: "prod-08",
    name: "Tinta Caramelo Candy (x24 pzs)",
    category: "labios",
    price: 42.0,
    isNew: true,
    isBestSeller: true,
    inStock: true,
    visible: true,
    type: "tint",
    palette: ["#d83289", "#ff80b7"],
    shades: ["Fresa", "Cereza", "Sandía"],
    description:
      "Tinta de labios estilo caramelo de larga duración y pigmentación jugosa (presentación por caja de 24 piezas).",
    image: "img/yr-5206.jpg",
  },
  {
    id: "prod-09",
    name: "Labial Efecto Velvet Soy Feliz (x30 pzs)",
    category: "labios",
    price: 54.0,
    isNew: false,
    isBestSeller: true,
    inStock: true,
    visible: true,
    type: "lipstick",
    palette: ["#c2185b", "#ff80b7"],
    shades: [],
    description:
      "Labial efecto terciopelo Soy Feliz, textura cremosa mate que no reseca (display de 30 piezas).",
    image: "",
  },
  {
    id: "prod-10",
    name: "Lipstick Watermelon (x24 pcs)",
    category: "labios",
    price: 55.0,
    isNew: true,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "lipstick",
    palette: ["#ff4d9a", "#89cac0"],
    shades: [],
    description:
      "Labiales hidratantes edición Watermelon con diseño frutal y tonos vibrantes (caja de 24 piezas).",
    image: "",
  },

  // ================= ROSTRO (1) =================
  {
    id: "prod-11",
    name: "Base de Maquillaje Súper Stay Rimocoo (x24 pzs)",
    category: "rostro",
    price: 39.9,
    isNew: false,
    isBestSeller: true,
    inStock: true,
    visible: true,
    type: "bottle",
    palette: ["#f3c6a5", "#ff80b7"],
    shades: [],
    description:
      "Base líquida Súper Stay Rimocoo de alta cobertura y larga duración (presentación de 24 piezas).",
    image: "",
  },

  // ================= SKINCARE (6) =================
  {
    id: "prod-12",
    name: "Parche de Ojera Cherimoya Eye Mask (x Docena)",
    category: "skincare",
    price: 5.9,
    isNew: true,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "jar",
    palette: ["#ff80b7", "#ffd5ec"],
    shades: [],
    description:
      "Parches hidratantes de hidrogel para contorno de ojos marca Cherimoya, refrescan y atenúan ojeras.",
    image: "img/eye-mask.jpg",
  },
  {
    id: "prod-13",
    name: "Exfoliante Facial Vitamina C 3en1 Musa",
    category: "skincare",
    price: 4.9,
    isNew: false,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "jar",
    palette: ["#ffa726", "#fff1f1"],
    shades: [],
    description:
      "Exfoliante facial 3 en 1 con Vitamina C marca Musa para limpiar, iluminar y suavizar la piel.",
    image: "",
  },
  {
    id: "prod-14",
    name: "Exfoliante de Arroz Musa Rice",
    category: "skincare",
    price: 4.9,
    isNew: true,
    isBestSeller: true,
    inStock: true,
    visible: true,
    type: "jar",
    palette: ["#f5b3d7", "#fff5f8"],
    shades: [],
    description:
      "Exfoliante suave de arroz Musa Rice que ayuda a unificar el tono y retirar impurezas sin irritar.",
    image: "img/iex2-3.jpg",
  },
  {
    id: "prod-15",
    name: "Exfoliante de Leche Love Jojo",
    category: "skincare",
    price: 4.9,
    isNew: false,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "jar",
    palette: ["#ffd5ec", "#ff5fa5"],
    shades: [],
    description:
      "Exfoliante facial de leche Love Jojo con textura cremosa para dejar el rostro suave y nutrido.",
    image: "",
  },
  {
    id: "prod-16",
    name: "Sérum Facial Surtido Musa",
    category: "skincare",
    price: 4.0,
    isNew: false,
    isBestSeller: true,
    inStock: true,
    visible: true,
    type: "serum",
    palette: ["#89cac0", "#ff80b7"],
    shades: [],
    description:
      "Sérum facial hidratante con gotero marca Musa en variedades surtidas para tu rutina diaria.",
    image: "",
  },
  {
    id: "prod-17",
    name: "Espuma Facial Surtido Musa",
    category: "skincare",
    price: 5.0,
    isNew: false,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "spray",
    palette: ["#89cac0", "#f5b3d7"],
    shades: [],
    description:
      "Espuma limpiadora facial marca Musa para retirar suciedad y exceso de grasa suavemente.",
    image: "",
  },

  // ================= UÑAS Y ESMALTES (1) =================
  {
    id: "prod-18",
    name: "Uñas Postizas Nail Cat's Eye (x Docena)",
    category: "unas",
    price: 28.0,
    isNew: true,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "nail",
    palette: ["#d83289", "#c4b5e0"],
    shades: [],
    description:
      "Uñas postizas press-on con brillante efecto ojo de gato (Cat's Eye), presentación por docena.",
    image: "",
  },

  // ================= ACCESORIOS (3) =================
  {
    id: "prod-19",
    name: "Pegamento Salon Pro 30ml",
    category: "accesorios",
    price: 6.5,
    isNew: false,
    isBestSeller: true,
    inStock: true,
    visible: true,
    type: "bottle",
    palette: ["#2d1b28", "#ff5fa5"],
    shades: [],
    description:
      "Pegamento profesional Salon Pro de 30ml de alta fijación y secado rápido para pestañas.",
    image: "img/salonpro.jpg",
  },
  {
    id: "prod-20",
    name: "Dúo Perfume & Crema V.V. Love Rosa (x15 pcs)",
    category: "accesorios",
    price: 3.8,
    isNew: false,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "pack",
    palette: ["#ff5fa5", "#ffd5ec"],
    shades: [],
    description:
      "Práctico dúo de mini perfume y crema corporal perfumada V.V. Love ideal para llevar en la cartera.",
    image: "",
  },
  {
    id: "prod-21",
    name: "Dúo Perfume & Crema V.V. Love Vainilla",
    category: "accesorios",
    price: 3.8,
    isNew: false,
    isBestSeller: false,
    inStock: true,
    visible: true,
    type: "pack",
    palette: ["#a680ac", "#ffd5ec"],
    shades: [],
    description:
      "Set dúo de fragancia de bolsillo y crema hidratante V.V. Love con aroma dulce y duradero.",
    image: "",
  },

  // ================= PACKS (1) =================
  {
    id: "prod-22",
    name: "Calendario de Adviento Amate Minnie Kitty",
    category: "packs",
    price: 55.0,
    isNew: true,
    isBestSeller: true,
    inStock: true,
    visible: true,
    type: "pack",
    palette: ["#ff5fa5", "#7771d6"],
    shades: [],
    description:
      "Caja regalo Calendario de Adviento edición especial Minnie & Kitty con sorpresas de maquillaje.",
    image: "img/calendario-amate.jpg",
  },
];
