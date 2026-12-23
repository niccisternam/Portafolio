const themeToggle = document.querySelector("#theme-toggle");
const stackFilters = document.querySelector("#stack-filters");
const featuredEl = document.querySelector("#featured-project");
const gridEl = document.querySelector("#projects-grid");
const copyEmailBtn = document.querySelector("#copy-email-btn");
const lightbox = document.querySelector("#lightbox");
const lightboxImg = document.querySelector("#lightbox-img");
const lightboxTitle = document.querySelector("#lightbox-title");
const lightboxStage = document.querySelector("#lightbox-stage");
const lightboxZoomBtn = document.querySelector("#lightbox-zoom");
const lightboxCloseBtn = document.querySelector("#lightbox-close");

let lastFocusedTrigger = null;

function syncThemeButton() {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", isLight ? "#f8fafc" : "#0b0f14");
  }
  if (!themeToggle) return;
  const label = isLight ? "Cambiar a modo oscuro" : "Cambiar a modo claro";
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("title", label);
}

themeToggle?.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  syncThemeButton();
});
syncThemeButton();

stackFilters?.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  const scope = btn.dataset.scope;
  stackFilters.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
  document.querySelectorAll(".stack-card .pill").forEach((pill) => {
    const scopes = (pill.dataset.scopes || "").split(",");
    pill.classList.toggle("is-dimmed", scope !== "all" && !scopes.includes(scope));
  });
});

function sanitizeHttpUrl(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
  } catch {
    return "";
  }
}

function sanitizeImagePath(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (trimmed.startsWith("./")) return trimmed;
  return sanitizeHttpUrl(trimmed);
}

function createVisualPlaceholder(project) {
  const box = document.createElement("div");
  box.className = "visual-placeholder";

  const label = document.createElement("span");
  label.className = "visual-placeholder-label";
  label.textContent = project.category || "Proyecto";

  const title = document.createElement("span");
  title.className = "visual-placeholder-title";
  title.textContent = project.title || "";

  const meta = document.createElement("span");
  meta.className = "visual-placeholder-meta";
  meta.textContent = (project.stack || []).slice(0, 4).join(" · ");

  box.append(label, title, meta);
  return box;
}

function createPills(stack) {
  const wrap = document.createElement("div");
  wrap.className = "pills";
  for (const item of stack || []) {
    const pill = document.createElement("span");
    pill.className = "pill";
    pill.textContent = item;
    wrap.appendChild(pill);
  }
  return wrap;
}

function createHighlights(highlights) {
  if (!Array.isArray(highlights) || highlights.length === 0) return null;
  const list = document.createElement("ul");
  list.className = "project-highlights";
  for (const item of highlights) {
    if (typeof item !== "string" || !item.trim()) continue;
    const li = document.createElement("li");
    li.textContent = item;
    list.appendChild(li);
  }
  return list.childElementCount ? list : null;
}

function createSvgIcon(pathD) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", "ico");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("fill", "currentColor");
  path.setAttribute("d", pathD);
  svg.appendChild(path);
  return svg;
}

const ICON_PATHS = {
  github:
    "M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2.16c-3.22.7-3.9-1.37-3.9-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.2 1.77 1.2 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.57-.29-5.27-1.28-5.27-5.72 0-1.26.45-2.3 1.2-3.11-.12-.29-.52-1.47.11-3.07 0 0 .98-.31 3.2 1.19a11.1 11.1 0 0 1 5.83 0c2.22-1.5 3.2-1.19 3.2-1.19.63 1.6.23 2.78.11 3.07.75.81 1.2 1.85 1.2 3.11 0 4.45-2.71 5.43-5.29 5.72.41.36.78 1.07.78 2.15v3.19c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z",
  external:
    "M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42 9.3-9.29H14V3ZM5 5h6v2H7v10h10v-4h2v6H5V5Z",
  lock:
    "M17 10h-1V7a4 4 0 0 0-8 0v3H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2Zm-7-3a2 2 0 1 1 4 0v3h-4V7Z",
};

function createRepoAnchor(href, label, iconPath) {
  const a = document.createElement("a");
  a.className = "repo-link";
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";

  const text = document.createElement("span");
  text.textContent = label;

  const arrow = document.createElement("span");
  arrow.className = "ext-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";

  a.append(createSvgIcon(iconPath), text, arrow);
  return a;
}

function createLinks(project) {
  const repoUrl = sanitizeHttpUrl(project.repoUrl);
  const demoUrl = sanitizeHttpUrl(project.demoUrl);

  const links = document.createElement("div");
  links.className = "links";

  if (repoUrl) {
    links.appendChild(createRepoAnchor(repoUrl, "Ver repositorio en GitHub", ICON_PATHS.github));
  }

  if (demoUrl) {
    links.appendChild(createRepoAnchor(demoUrl, "Ver demo en vivo", ICON_PATHS.external));
  }

  if (!repoUrl && !demoUrl) {
    const note = document.createElement("span");
    note.className = "repo-private";
    const text = document.createElement("span");
    text.textContent = "Caso productivo · Repositorio privado";
    note.append(createSvgIcon(ICON_PATHS.lock), text);
    links.appendChild(note);
  }

  return links;
}

function setLightboxZoom(zoomed) {
  if (!lightboxStage || !lightboxZoomBtn) return;
  lightboxStage.classList.toggle("is-zoomed", zoomed);
  lightboxZoomBtn.textContent = zoomed ? "Ajustar −" : "Acercar +";
  lightboxZoomBtn.setAttribute("aria-pressed", String(zoomed));
}

function openLightbox(src, title, triggerEl) {
  if (!lightbox || !lightboxImg || !lightboxTitle) return;
  lastFocusedTrigger = triggerEl || null;
  lightboxImg.src = src;
  lightboxImg.alt = title || "Diagrama ampliado";
  lightboxTitle.textContent = title || "Vista ampliada";
  setLightboxZoom(false);
  if (lightboxStage) {
    lightboxStage.scrollTop = 0;
    lightboxStage.scrollLeft = 0;
  }
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lightboxCloseBtn?.focus();
}

function closeLightbox() {
  if (!lightbox || !lightbox.classList.contains("is-open")) return;
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  setLightboxZoom(false);
  document.body.style.overflow = "";
  lastFocusedTrigger?.focus();
  lastFocusedTrigger = null;
}

lightboxCloseBtn?.addEventListener("click", closeLightbox);
lightboxZoomBtn?.addEventListener("click", () => {
  const isZoomed = lightboxStage?.classList.contains("is-zoomed");
  setLightboxZoom(!isZoomed);
});
lightboxImg?.addEventListener("click", () => {
  const isZoomed = lightboxStage?.classList.contains("is-zoomed");
  setLightboxZoom(!isZoomed);
});
lightbox?.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});

function createZoomableImage(img, title, onError) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "zoom-trigger";
  btn.setAttribute("aria-label", `Ampliar diagrama: ${title || "Proyecto"}`);

  const hint = document.createElement("span");
  hint.className = "zoom-hint";
  hint.setAttribute("aria-hidden", "true");
  hint.textContent = "Ampliar";

  img.addEventListener("error", () => onError(btn));
  btn.addEventListener("click", () => openLightbox(img.src, title, btn));
  btn.append(img, hint);
  return btn;
}

function buildFeaturedCard(project) {
  const article = document.createElement("article");
  article.className = "featured-card";

  const visual = document.createElement("div");
  visual.className = "featured-visual";

  const badge = document.createElement("span");
  badge.className = "badge-status";
  badge.textContent = project.status || "Destacado";
  visual.appendChild(badge);

  const imgSrc = sanitizeImagePath(project.image);
  if (imgSrc) {
    const img = document.createElement("img");
    img.src = imgSrc;
    img.alt = project.title || "Diagrama del proyecto";
    const trigger = createZoomableImage(img, project.title, (el) => {
      el.replaceWith(createVisualPlaceholder(project));
    });
    visual.appendChild(trigger);
  } else {
    visual.appendChild(createVisualPlaceholder(project));
  }

  const body = document.createElement("div");
  body.className = "featured-body";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = project.category || "";

  const heading = document.createElement("h3");
  heading.textContent = project.title || "";

  const summary = document.createElement("p");
  summary.className = "card-summary";
  summary.textContent = project.summary || "";

  body.append(eyebrow, heading, summary);

  const highlights = createHighlights(project.highlights);
  if (highlights) body.appendChild(highlights);

  body.appendChild(createPills(project.stack));

  const links = createLinks(project);
  if (links) body.appendChild(links);

  article.append(visual, body);
  return article;
}

function buildProjectCard(project) {
  const article = document.createElement("article");
  article.className = "card";

  const imgSrc = sanitizeImagePath(project.image);
  if (imgSrc) {
    const media = document.createElement("div");
    media.className = "card-media";
    const img = document.createElement("img");
    img.className = "card-img";
    img.src = imgSrc;
    img.alt = project.title || "Imagen del proyecto";
    img.loading = "lazy";
    const trigger = createZoomableImage(img, project.title, () => media.remove());
    media.appendChild(trigger);
    article.appendChild(media);
  }

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = project.category || "";

  const heading = document.createElement("h3");
  heading.textContent = project.title || "";

  const summary = document.createElement("p");
  summary.className = "card-summary";
  summary.textContent = project.summary || "";

  article.append(eyebrow, heading, summary);

  const highlights = createHighlights(project.highlights);
  if (highlights) article.appendChild(highlights);

  article.appendChild(createPills(project.stack));

  const links = createLinks(project);
  if (links) article.appendChild(links);

  return article;
}

async function loadProjects() {
  try {
    const res = await fetch("./data/projects.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = await res.json();
    if (!Array.isArray(items) || items.length === 0) return;

    const featured = items.find((p) => p.featured) || items[0];
    const rest = items.filter((p) => p !== featured);

    if (featured && featuredEl) {
      featuredEl.replaceChildren(buildFeaturedCard(featured));
    }

    if (gridEl) {
      gridEl.replaceChildren(...rest.map(buildProjectCard));
    }
  } catch {
    if (gridEl) {
      const msg = document.createElement("p");
      msg.className = "projects-error";
      msg.textContent = "No se pudieron cargar los proyectos desde ./data/projects.json.";
      gridEl.replaceChildren(msg);
    }
  }
}

function initNavScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (!navLinks.length || typeof IntersectionObserver === "undefined") return;

  const linkById = new Map();
  const sections = [];
  for (const link of navLinks) {
    const id = link.getAttribute("href").slice(1);
    const section = document.getElementById(id);
    if (section) {
      linkById.set(id, link);
      sections.push(section);
    }
  }

  const setActive = (id) => {
    for (const [key, link] of linkById.entries()) {
      link.classList.toggle("is-active", key === id);
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length > 0) {
        setActive(visible[0].target.id);
      }
    },
    { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
  );

  sections.forEach((s) => observer.observe(s));
}

let copyTimer = null;
copyEmailBtn?.addEventListener("click", async () => {
  const email = copyEmailBtn.dataset.email || "nic.cisternam@gmail.com";
  const labelEl = copyEmailBtn.querySelector(".copy-label");
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(email);
    } else {
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    copyEmailBtn.classList.add("is-copied");
    if (labelEl) labelEl.textContent = "Copiado ✓";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyEmailBtn.classList.remove("is-copied");
      if (labelEl) labelEl.textContent = "Copiar correo";
    }, 1800);
  } catch {
    window.location.href = `mailto:${email}`;
  }
});

initNavScrollSpy();
loadProjects();
