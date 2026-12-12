// Renders project cards and an accessible screenshot lightbox for Projects.
const CONTENT_URL = new URL("../data/content.json", import.meta.url);
const INTRO_TEXT = "Browse class work, Hour of Code, and Robotics projects.";
const GAME_LINK_TEXT = "Play the game version";
const EMPTY_PROJECTS_MESSAGE = "Project details are not available yet.";

async function init() {
  let main = null;
  try {
    main = document.querySelector("[data-projects-page]");
    if (!main) return;
    const response = await fetch(CONTENT_URL);
    if (!response.ok) throw new Error(`Could not load portfolio content (${response.status}).`);
    const content = await response.json();
    renderProjects(main, Array.isArray(content.projects) ? content.projects : []);
  } catch (error) {
    console.error("Projects page initialization failed.", error);
    if (main) showContentError(main);
  }
}

function renderProjects(main, projects) {
  const page = createElement("div", "projects-page-content");
  const heading = createElement("header", "projects-heading");
  heading.append(
    createElement("p", "portfolio-eyebrow", "PORTFOLIO / SELECTED WORK"),
    createElement("h1", "", "Projects"),
    createElement("p", "projects-intro", INTRO_TEXT),
    makeLink(GAME_LINK_TEXT, "index.html", "portfolio-button portfolio-button-primary"),
  );

  const grid = createElement("div", "projects-grid");
  if (projects.length === 0) {
    grid.append(createElement("p", "projects-empty portfolio-card", EMPTY_PROJECTS_MESSAGE));
  } else {
    const lightbox = createLightbox();
    projects.forEach((project) => grid.append(createProjectCard(project, lightbox.open)));
    page.append(heading, grid, lightbox.element);
    main.replaceChildren(page);
    return;
  }
  page.append(heading, grid);
  main.replaceChildren(page);
}

function createProjectCard(project, openScreenshot) {
  const card = createElement("article", "portfolio-card classic-project-card");
  card.append(
    createElement("h2", "project-card-title", project.title || "Project"),
    createElement("p", "project-short-description", project.shortDescription || ""),
    createElement("p", "project-description", project.description || ""),
  );
  appendTags(card, project.tags);
  appendLinks(card, project.links);
  appendScreenshots(card, project.screenshots, openScreenshot);
  return card;
}

function appendTags(card, tags) {
  const entries = Array.isArray(tags) ? tags : [];
  if (entries.length === 0) return;
  const list = createElement("ul", "classic-project-tags");
  entries.forEach((tag) => list.append(createElement("li", "", tag)));
  card.append(list);
}

function appendLinks(card, links) {
  const entries = Array.isArray(links) ? links : [];
  if (entries.length === 0) return;
  const list = createElement("div", "classic-project-links");
  entries.forEach((entry) => list.append(createProjectLink(entry)));
  card.append(list);
}

function createProjectLink(entry) {
  const label = entry?.label || "Project link";
  const url = typeof entry?.url === "string" ? entry.url.trim() : "";
  if (!url || url.startsWith("TODO:") || /^[a-z][a-z0-9+.-]*:/i.test(url) && !/^https?:\/\//i.test(url)) {
    const placeholder = createElement("span", "portfolio-button portfolio-button-secondary is-disabled", label);
    placeholder.setAttribute("aria-disabled", "true");
    return placeholder;
  }
  const link = makeLink(label, url, "portfolio-button portfolio-button-secondary");
  if (/^https?:\/\//i.test(url)) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function appendScreenshots(card, screenshots, openScreenshot) {
  const entries = Array.isArray(screenshots) ? screenshots : [];
  if (entries.length === 0) return;
  const gallery = createElement("div", "classic-project-gallery");
  entries.forEach((screenshot) => {
    const alt = typeof screenshot?.alt === "string" && screenshot.alt
      ? screenshot.alt
      : "Project screenshot";
    const source = typeof screenshot?.src === "string" ? screenshot.src : "";
    const button = createElement("button", "project-thumbnail");
    button.type = "button";
    button.setAttribute("aria-label", `Open screenshot: ${alt}`);
    const image = createElement("img", "project-thumbnail-image");
    image.alt = alt;
    image.loading = "lazy";
    image.decoding = "async";
    if (source) image.src = new URL(source, CONTENT_URL).href;
    image.addEventListener("error", () => showThumbnailFallback(button, alt), { once: true });
    button.append(image);
    button.addEventListener("click", () => {
      openScreenshot(source ? new URL(source, CONTENT_URL).href : "", alt, button);
    });
    gallery.append(button);
  });
  card.append(gallery);
}

function showThumbnailFallback(button, alt) {
  button.replaceChildren(createElement("span", "project-image-fallback", alt));
}

function createLightbox() {
  const overlay = createElement("div", "project-lightbox");
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "project-lightbox-title");
  const panel = createElement("div", "project-lightbox-panel");
  const header = createElement("div", "project-lightbox-header");
  header.append(createElement("h2", "", "Project screenshot"));
  header.firstElementChild.id = "project-lightbox-title";
  const close = createElement("button", "project-lightbox-close", "Close");
  close.type = "button";
  header.append(close);
  const image = createElement("img", "project-lightbox-image");
  const fallback = createElement("p", "project-image-fallback project-lightbox-fallback");
  fallback.hidden = true;
  panel.append(header, image, fallback);
  overlay.append(panel);

  let returnFocus = null;
  function closeLightbox() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    image.removeAttribute("src");
    returnFocus?.focus();
    returnFocus = null;
  }
  function openLightbox(source, alt, trigger) {
    returnFocus = trigger;
    image.alt = alt;
    image.hidden = !source;
    fallback.textContent = alt;
    fallback.hidden = Boolean(source);
    if (source) {
      image.onload = () => { image.hidden = false; fallback.hidden = true; };
      image.onerror = () => { image.hidden = true; fallback.hidden = false; };
      image.src = source;
    }
    overlay.hidden = false;
    close.focus();
  }
  close.addEventListener("click", closeLightbox);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeLightbox();
  });
  window.addEventListener("keydown", (event) => {
    if (overlay.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === "Tab") {
      event.preventDefault();
      close.focus();
    }
  });
  return { element: overlay, open: openLightbox };
}

function showContentError(main) {
  const message = createElement(
    "section",
    "content-error portfolio-card",
    "Project details could not be loaded. Please refresh the page or try again later.",
  );
  main.replaceChildren(message);
}

function createElement(tagName, className = "", text = "") {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = String(text);
  return element;
}

function makeLink(text, href, className) {
  const link = createElement("a", className, text);
  link.href = href;
  return link;
}

init();
