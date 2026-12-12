// Accessible HTML card overlay for portfolio info spots.
export function createInfoCard({ onOpen = () => {}, onClose = () => {} } = {}) {
  const host = document.querySelector(".game-shell");
  if (!host) throw new Error("The info card needs a .game-shell container.");

  const overlay = document.createElement("div");
  overlay.className = "info-card-overlay";
  overlay.hidden = true;
  overlay.setAttribute("aria-hidden", "true");

  const card = document.createElement("section");
  card.className = "info-card";
  card.setAttribute("role", "dialog");
  card.setAttribute("aria-modal", "true");

  const header = document.createElement("header");
  header.className = "info-card-header";
  const title = document.createElement("h2");
  title.id = "info-card-title";
  card.setAttribute("aria-labelledby", title.id);

  const closeButton = document.createElement("button");
  closeButton.className = "info-card-close";
  closeButton.type = "button";
  closeButton.textContent = "Close";
  closeButton.setAttribute("aria-label", "Close info card");

  const level = document.createElement("p");
  level.className = "info-card-level";
  level.hidden = true;
  const body = document.createElement("p");
  body.className = "info-card-body";

  const actionLink = document.createElement("a");
  actionLink.className = "info-card-action";
  actionLink.target = "_blank";
  actionLink.rel = "noopener noreferrer";
  actionLink.hidden = true;
  let actionHandler = null;
  actionLink.addEventListener("click", () => actionHandler?.());
  const actionButtons = document.createElement("div");
  actionButtons.className = "info-card-actions";

  header.append(title, closeButton);
  card.append(header, level, body, actionLink, actionButtons);
  overlay.append(card);
  host.append(overlay);

  let previouslyFocused = null;
  const close = () => {
    if (overlay.hidden) return;
    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");
    onClose();
    if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
      previouslyFocused.focus();
    }
  };

  const open = (entry) => {
    if (!entry || overlay.hidden === false) return;
    title.textContent = entry.title ?? "";
    body.textContent = entry.blurb ?? "";
    const action = entry.action;
    const secureLink = typeof action?.href === "string" && action.href.startsWith("https://");
    actionLink.hidden = !secureLink;
    actionLink.textContent = secureLink ? action.label ?? "Open link" : "";
    actionLink.href = secureLink ? action.href : "#";
    actionHandler = secureLink && typeof action.onClick === "function" ? action.onClick : null;
    const buttons = Array.isArray(entry.actions) ? entry.actions : [];
    actionButtons.replaceChildren(...buttons.map(({ label, onClick }) => {
      const button = document.createElement("button");
      button.className = "info-card-choice";
      button.type = "button";
      button.textContent = label ?? "Continue";
      button.addEventListener("click", () => onClick?.());
      return button;
    }));
    actionButtons.hidden = buttons.length === 0;
    closeButton.hidden = buttons.length > 0;
    const meta = entry.label ?? (entry.level ? `Level: ${entry.level}` : "");
    level.textContent = meta;
    level.hidden = !meta;
    previouslyFocused = document.activeElement;
    overlay.hidden = false;
    overlay.setAttribute("aria-hidden", "false");
    onOpen();
    (buttons.length > 0 ? actionButtons.querySelector("button") : closeButton)?.focus();
  };

  closeButton.addEventListener("click", close);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !overlay.hidden) {
      event.preventDefault();
      close();
    }
  });

  return {
    open,
    close,
    isOpen: () => !overlay.hidden,
  };
}
