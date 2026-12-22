const themeToggle = document.querySelector("#theme-toggle");
const stackFilters = document.querySelector("#stack-filters");
const featuredEl = document.querySelector("#featured-project");
const gridEl = document.querySelector("#projects-grid");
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

function createLinks(project) {
  const repoUrl = sanitizeHttpUrl(project.repoUrl);
  const demoUrl = sanitizeHttpUrl(project.demoUrl);
  if (!repoUrl && !demoUrl) return null;

  const links = document.createElement("div");
  links.className = "links";

  if (repoUrl) {
    const a = document.createElement("a");
    a.href = repoUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Código / GitHub";
    links.appendChild(a);
  }

  if (demoUrl) {
    const a = document.createElement("a");
    a.href = demoUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Demo";
    links.appendChild(a);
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

  body.append(eyebrow, heading, summary, createPills(project.stack));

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

  article.append(eyebrow, heading, summary, createPills(project.stack));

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

loadProjects();
