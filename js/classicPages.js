// Loads shared portfolio content for the classic Home and About pages.
const CONTENT_URL = new URL("../data/content.json", import.meta.url);
const LEVEL_SEGMENT_COUNT = 5;
const PLACEHOLDER_CONTACT_MESSAGE = "TODO: Add your email parts to data/content.json to enable contact.";
const LEVEL_RATINGS = [
  { pattern: /expert|fluent|proficient/, segments: 5 },
  { pattern: /upper[- ]intermediate|advanced/, segments: 4 },
  { pattern: /intermediate/, segments: 3 },
  { pattern: /elementary|basic/, segments: 2 },
  { pattern: /beginner|novice/, segments: 1 },
];

async function init() {
  const main = document.querySelector("[data-classic-page]");
  if (!main) return;
  try {
    const response = await fetch(CONTENT_URL);
    if (!response.ok) throw new Error(`Could not load portfolio content (${response.status}).`);
    const content = await response.json();
    if (main.dataset.classicPage === "home") renderHome(main, content);
    else renderAbout(main, content);
  } catch (error) {
    console.error("Classic portfolio page initialization failed.", error);
    showContentError(main);
  }
}

function renderHome(main, content) {
  const profile = content.profile || {};
  const hero = createElement("section", "home-hero");
  const photoFrame = createElement("div", "profile-frame");
  const photo = createElement("img", "profile-photo");
  photo.src = profile.photoSrc || "assets/profile.png";
  photo.alt = profile.photoAlt || "TODO: Describe the profile photo.";
  photo.width = 192;
  photo.height = 192;
  photoFrame.append(photo);

  const copy = createElement("div", "home-copy");
  copy.append(
    createElement("p", "portfolio-eyebrow", "PORTFOLIO / SITE 1101"),
    createElement("h1", "home-title", content.name || "TODO: name"),
    createElement("p", "home-role", content.title || "TODO: title"),
    createElement("p", "home-summary", profile.summary || "TODO: Write a short summary about yourself."),
  );
  const actions = createElement("div", "home-actions");
  actions.append(
    makeLink("Play the game", "index.html", "portfolio-button portfolio-button-primary"),
    makeLink("View projects", "projects.html", "portfolio-button portfolio-button-secondary"),
  );
  copy.append(actions);
  hero.append(photoFrame, copy);
  main.replaceChildren(hero);
}

function renderAbout(main, content) {
  const about = content.about || {};
  const page = createElement("div", "about-content");
  const title = createElement("header", "about-heading");
  title.append(
    createElement("p", "portfolio-eyebrow", "PROFILE / FIELD NOTES"),
    createElement("h1", "", `About ${content.name || "TODO: name"}`),
    createElement("p", "about-intro", about.background || "TODO: Write a short background introduction."),
  );
  page.append(title);

  const grid = createElement("div", "about-grid");
  grid.append(
    renderTextList("Qualifications", about.qualifications, "qualification-list"),
    renderTextList("Activities", about.activities, "activity-list"),
    renderLanguages(content.reefLanguages),
    renderHobbies(content.kelpHobbies),
  );
  page.append(grid, renderTimeline(content.twilightMilestones), renderContact(content.contactEmailParts));
  main.replaceChildren(page);
}

function renderTextList(title, values, className) {
  const section = createSection(title, `portfolio-card ${className}`);
  const list = createElement("ul", "detail-list");
  const items = Array.isArray(values) ? values : [];
  items.forEach((value) => list.append(createElement("li", "", value)));
  if (items.length === 0) list.append(createElement("li", "", "TODO: Add an entry."));
  section.append(list);
  return section;
}

function renderLanguages(languages) {
  const section = createSection("Programming languages", "portfolio-card language-card");
  const list = createElement("div", "language-list");
  const entries = Array.isArray(languages) ? languages : [];
  entries.forEach((language) => {
    const item = createElement("article", "language-entry");
    const heading = createElement("div", "language-heading");
    heading.append(
      createElement("h3", "", language.name || "TODO: language"),
      createElement("span", "language-level", language.level || "TODO: level"),
    );
    const meter = createElement("div", "language-meter");
    meter.setAttribute("aria-hidden", "true");
    const filledSegments = getLevelSegments(language.level);
    for (let index = 0; index < LEVEL_SEGMENT_COUNT; index += 1) {
      meter.append(createElement("span", index < filledSegments ? "is-filled" : ""));
    }
    item.append(heading, meter, createElement("p", "language-blurb", language.blurb || "TODO: Add a short language note."));
    list.append(item);
  });
  if (entries.length === 0) list.append(createElement("p", "", "TODO: Add programming language details."));
  section.append(list);
  return section;
}

function renderHobbies(hobbies) {
  const section = createSection("Hobbies", "portfolio-card hobbies-card");
  const list = createElement("ul", "hobby-list");
  const entries = Array.isArray(hobbies) ? hobbies : [];
  entries.forEach((hobby) => {
    const item = createElement("li", "hobby-entry");
    item.append(
      createElement("h3", "", hobby.name || "TODO: hobby"),
      createElement("p", "", hobby.blurb || "TODO: Add a short hobby note."),
    );
    list.append(item);
  });
  if (entries.length === 0) list.append(createElement("li", "", "TODO: Add a hobby."));
  section.append(list);
  return section;
}

function renderTimeline(milestones) {
  const section = createSection("Milestones", "portfolio-card timeline-card");
  const list = createElement("ol", "milestone-list");
  const entries = Array.isArray(milestones) ? milestones : [];
  entries.forEach((milestone) => {
    const item = createElement("li", "milestone-entry");
    item.append(
      createElement("span", "milestone-year", milestone.year || "TODO: year"),
      createElement("div", "milestone-copy"),
    );
    const copy = item.querySelector(".milestone-copy");
    copy.append(
      createElement("h3", "", milestone.title || "TODO: milestone"),
      createElement("p", "", milestone.blurb || "TODO: Add a short milestone note."),
    );
    list.append(item);
  });
  if (entries.length === 0) list.append(createElement("li", "", "TODO: Add a milestone."));
  section.append(list);
  return section;
}

function renderContact(parts) {
  const section = createSection("Contact", "portfolio-card contact-card");
  section.append(createElement("p", "", "Reach out about projects, learning, or collaboration."));
  const link = makeLink("Email me", "#contact", "portfolio-button portfolio-button-secondary");
  const status = createElement("p", "contact-status", "Your email address is assembled only when you select Email me.");
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const mailto = buildMailto(parts);
    if (!mailto) {
      status.textContent = PLACEHOLDER_CONTACT_MESSAGE;
      return;
    }
    window.location.href = mailto;
  });
  section.append(link, status);
  return section;
}

function buildMailto(parts) {
  if (!Array.isArray(parts) || parts.length !== 3) return null;
  if (!parts.every((part) => typeof part === "string" && part.trim() && !part.startsWith("TODO:"))) return null;
  return `mailto:${parts[0]}@${parts[1]}.${parts[2]}`;
}

function getLevelSegments(level) {
  if (typeof level !== "string") return 0;
  const normalized = level.toLowerCase();
  return LEVEL_RATINGS.find(({ pattern }) => pattern.test(normalized))?.segments ?? 0;
}

function renderContentError(main) {
  main.replaceChildren(
    createElement("section", "content-error portfolio-card",
      "Portfolio details could not be loaded. Please refresh the page or try again later."),
  );
}

function showContentError(main) {
  renderContentError(main);
}

function createSection(title, className) {
  const section = createElement("section", className);
  section.append(createElement("h2", "section-title", title));
  return section;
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
