# Manual de mantenimiento del portafolio

Guía práctica para actualizar proyectos, diagramas, CV, experiencia, stack, colores y publicar cambios en GitHub Pages sin depender de herramientas externas.

---

## 1. Mapa de archivos del proyecto

| Archivo / Carpeta | Qué controla |
| --- | --- |
| `index.html` | Estructura de toda la página: navegación, Hero (`profile.tf`), Experiencia, Stack, contenedores de Proyectos, Formación, Contacto, Footer y el modal de zoom (`#lightbox`). |
| `data/projects.json` | **Fuente única de proyectos.** Aquí agregas, editas o eliminas proyectos y enlazas sus diagramas/imágenes. |
| `assets/diagrams/` | Diagramas e imágenes de los proyectos (formato recomendado **16:9**, en `.svg`, `.webp` o `.png`). |
| `assets/img/favicon.svg` | Ícono de la pestaña del navegador (`NC`). |
| `docs/cv_nc.pdf` | Archivo PDF del currículum descargable. |
| `css/styles.css` | Paleta de colores (tema oscuro y claro), tipografía, grilla responsive y animaciones (incluido el visor de zoom). |
| `js/main.js` | Lógica interactiva: cambio de tema claro/oscuro, filtros del stack, renderizado seguro de `data/projects.json` y visor de zoom (`lightbox`). |
| `.nojekyll` | Archivo vacío para que GitHub Pages sirva el sitio estático directamente sin procesar Jekyll. |
| `.gitignore` | Archivos locales que Git ignora para no subirlos al repositorio público. |

> **Regla importante para GitHub Pages:** todas las rutas internas deben empezar con `./` (por ejemplo `./docs/cv_nc.pdf` o `./assets/diagrams/mi-diagrama.svg`). Nunca uses `/` al inicio, porque se romperán cuando el sitio viva en `/Portafolio/`.

---

## 2. Cómo agregar o editar un proyecto (con su imagen/diagrama)

No necesitas tocar `index.html` ni `js/main.js`. Todo se controla desde `assets/diagrams/` y `data/projects.json`.

### Paso 1: Guardar la imagen o diagrama
1. Coloca tu archivo en `assets/diagrams/` con un nombre en minúsculas y guiones (sin espacios ni tildes), por ejemplo:
   `assets/diagrams/mi-nuevo-proyecto.svg` (o `.webp` / `.png`).
2. Usa proporción **16:9** (ej. `800×450` o `1600×900`) para que encaje limpio sin recortes.
3. Todas las imágenes que agregues aquí tendrán **zoom interactivo automático** al hacer clic (con botón `Acercar +` y cierre con `Esc`).

### Paso 2: Agregar el objeto en `data/projects.json`
Abre `data/projects.json` y añade un bloque dentro del arreglo `[ ... ]` (recuerda separar los objetos con coma `,`):

```json
{
  "featured": false,
  "status": "En producción",
  "category": "DevOps · Cloud",
  "title": "Nombre del proyecto",
  "summary": "Descripción breve y concreta de qué resuelve y cómo está construido.",
  "image": "./assets/diagrams/mi-nuevo-proyecto.svg",
  "stack": ["Terraform", "AWS", "Docker"],
  "repoUrl": "https://github.com/niccisternam/mi-repo",
  "demoUrl": ""
}
```

**Qué hace cada campo:**
- `featured`: pon `true` solo en **un** proyecto (el que quieras mostrar arriba a ancho completo como destacado). El resto lleva `false`.
- `status`: etiqueta corta que aparece sobre la imagen del proyecto destacado (`"En desarrollo"`, `"Repositorio"`, `"Caso documentado"`, etc.).
- `category`: texto pequeño arriba del título.
- `title` y `summary`: título y descripción de la tarjeta.
- `image`: ruta relativa a `assets/diagrams/...`. Si todavía no tienes imagen, déjalo en `""` (se mostrará sin error 404).
- `stack`: arreglo de etiquetas de tecnologías.
- `repoUrl` y `demoUrl`: URLs completas (`https://...`). Si un proyecto no tiene demo o repo público, deja `""` y el enlace se oculta automáticamente.

---

## 3. Cómo actualizar tu CV (PDF)

### Opción rápida (recomendada)
Reemplaza el archivo `docs/cv_nc.pdf` por tu nuevo PDF manteniendo exactamente el mismo nombre `cv_nc.pdf`. No necesitas editar ningún código.

### Si cambias el nombre del archivo PDF
Si decides guardarlo con otro nombre (por ejemplo `docs/cv_2027.pdf`), actualiza **ambos** enlaces en `index.html`:
1. **Botón del Hero** (dentro de `<section class="hero-grid">`, busca `Descargar CV`):
   ```html
   <a class="btn ghost" href="./docs/cv_nc.pdf" download="Nicolas_Cisterna_Mena_CV.pdf">
   ```
2. **Botón de Contacto** (dentro de `<section id="contacto">`, busca `Descargar CV (PDF)`):
   ```html
   <a class="btn ghost" href="./docs/cv_nc.pdf" download="Nicolas_Cisterna_Mena_CV.pdf">
   ```
   El atributo `download="..."` controla el nombre con el que se guarda el archivo en el computador de quien lo descarga.

---

## 4. Dónde editar cada sección en `index.html`

| Qué quieres cambiar | Sección en `index.html` | Qué buscar |
| --- | --- | --- |
| Título de pestaña, descripción SEO y vista previa en LinkedIn | `<head>` (inicio del archivo) | `<title>`, `meta name="description"`, `og:title`, `og:description` |
| Menú superior y nombre de marca | `<header class="site-header">` | `.brand` y `.nav-links` |
| Disponibilidad laboral, presentación y enlaces GitHub/LinkedIn | `<section class="hero-grid">` | `.status-pill`, `<h1>`, `.subtitle`, `.lead`, `.hero-meta` |
| Bloque de código Terraform (`profile.tf`) | `<aside class="code-card">` | `profile.tf` y el bloque `locals { engineer = { ... } }` |
| Experiencia laboral | `<section id="experiencia">` | Cada cargo es un `<article class="bento-card">`. El cargo principal lleva la clase extra `bento-card--featured` para ocupar todo el ancho. |
| Stack tecnológico y filtros | `<section id="stack">` | Cada tecnología es un `<span class="pill" data-scopes="...">`. |
| Formación, certificaciones e idiomas | `<section id="formacion">` | Dos tarjetas `<article class="bento-card">` dentro de `.bento-grid--2`. |
| Correo hacia Gmail y tarjetas de contacto | `<section id="contacto">` | Enlace `https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=nic.cisternam@gmail.com` y tarjetas `.link-card`. |
| Pie de página | `<footer class="site-footer">` | Texto de ubicación y enlace `Volver arriba ↑`. |

### Cómo funcionan los filtros en `#stack`
Cada etiqueta del stack tiene el atributo `data-scopes` con uno o más valores separados por coma (sin espacios):
- `work` → Experiencia laboral
- `lab` → Proyectos / Lab
- `edu` → Formación y base

Ejemplo de tecnología usada tanto en trabajo como en laboratorio:
```html
<span class="pill" data-scopes="work,lab">Terraform</span>
```

---

## 5. Cómo cambiar colores y tema claro/oscuro (`css/styles.css`)

Al principio de `css/styles.css` están definidas todas las variables de color:
- **Tema oscuro (por defecto):** bloque `:root, [data-theme="dark"]` (líneas 1–23).
- **Tema claro:** bloque `[data-theme="light"]` (líneas 25–44).

Variables principales:
- `--bg`: color de fondo general de la página.
- `--surface`: color de fondo de las tarjetas.
- `--surface-sub`: color secundario (etiquetas, barra de código, tarjetas internas).
- `--text` / `--muted`: texto principal y texto secundario.
- `--accent` / `--accent-ink`: color principal de acento (botones, enlaces, fechas) y color del texto sobre ese acento.
- `--border`: color de los bordes.
- `--code-k`, `--code-v`, `--code-s`, `--code-c`: colores de sintaxis del bloque `profile.tf`.

> Si cambias `--bg`, actualiza también los dos valores hexadecimales de `theme-color` (`#0b0f14` y `#f8fafc`) en el `<script>` del `<head>` de `index.html` y en `syncThemeButton()` dentro de `js/main.js` para que la barra del navegador móvil combine con tu fondo.

---

## 6. Dónde está cada funcionalidad en `js/main.js`

- **Cambio de tema claro/oscuro (`syncThemeButton` y `#theme-toggle`)**: guarda la elección en `localStorage` bajo la clave `"theme"`.
- **Filtros del stack (`#stack-filters`)**: atenúa las tecnologías que no coinciden con el botón seleccionado (`.is-dimmed`).
- **Visor de zoom / Lightbox (`openLightbox`, `closeLightbox`, `setLightboxZoom`)**: abre cualquier diagrama de proyecto al hacer clic, permite acercar/ajustar y cerrar con clic afuera o tecla `Escape`.
- **Render de proyectos (`loadProjects`, `buildFeaturedCard`, `buildProjectCard`)**: lee `./data/projects.json`, valida URLs (`http`/`https`) y construye el HTML de forma segura con `textContent` para prevenir XSS.

---

## 7. Cómo probar localmente y publicar en GitHub Pages

### 1. Probar en tu computador antes de subir
Desde la raíz del repositorio (`Portafolio`):
```bash
python3 -m http.server 8000
```
Abre `http://localhost:8000` en tu navegador y revisa:
- Tema **Claro** y **Oscuro**.
- Que los diagramas abran bien con el zoom al hacer clic.
- Que el botón **Descargar CV** baje tu PDF actualizado.
- En DevTools (`F12` → pestaña **Network / Red**), que no aparezca ningún recurso en rojo (`404`).

### 2. Subir los cambios a GitHub (`main`)
```bash
git status
git add .
git commit -m "Describe brevemente tu cambio"
git push origin main
```
Al hacer `push` a `main`, GitHub Pages vuelve a publicar el sitio automáticamente en ~1 minuto. Si el navegador muestra la versión anterior, recarga forzando caché con `Ctrl + Shift + R`.
