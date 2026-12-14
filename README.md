# Tienda Jhess Cosméticos — Catálogo Online con Pedido por WhatsApp

Catálogo web sin sistema de registro/login, diseñado con estética candy-pink para mostrar tus productos, filtrar por categorías, armar una lista en el carrito y enviarla directamente a tu WhatsApp.

## Cómo personalizar tu tienda

Abre el archivo [`data/catalog.js`](data/catalog.js):

1. **Tu número de WhatsApp:**
   Cambia `whatsappNumber` dentro de `STORE_CONFIG` (código de país + número, sin `+` ni espacios, por ejemplo `"51987654321"`).
2. **Tus redes sociales:**
   Actualiza las URLs de `instagram`, `facebook` y `tiktok` en `STORE_CONFIG.social`.
3. **Agregar, rotar o pausar productos:**
   Edita el arreglo `PRODUCTS`:
   - **Si un producto se agota:** cambia `inStock: false` (aparecerá con etiqueta `AGOTADO` y deshabilitado) o `visible: false` para ocultarlo temporalmente sin perder sus datos.
   - **Para agregar un producto nuevo:** copia cualquier bloque dentro de `PRODUCTS`, cambia su `id` (único), `name`, `category`, `price`, `shades` y `description`.
   - **Para usar fotos reales:** guarda tus imágenes en una carpeta `img/` y coloca la ruta en `image: "img/nombre-foto.jpg"`. Si dejas `image: ""`, se mostrará una ilustración vectorial automática.

## Cómo abrir la página

Puedes abrir `index.html` directamente en tu navegador o publicarlo gratis en GitHub Pages, Netlify o Vercel sin necesidad de compilación.

Firebase acount: sergiosoego2001@gmail.com
