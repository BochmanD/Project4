// Badge definitions, earned state, queued toasts, and the badge panel.
const STORAGE_KEY = "ocean-explorer-earned-badges";
const TOAST_DURATION = 3;
const EXPECTED_SPOT_COUNT = 13;
const EXPECTED_CHEST_COUNT = 10;

export const BADGES = [
  {
    id: "reef-explorer",
    name: "Reef Explorer",
    description: "Found every reef info spot.",
    hint: "Look around the reef for all four fish markers.",
    howEarned: "Discover all four reef info spots.",
    zoneId: "reef",
  },
  {
    id: "kelp-explorer",
    name: "Kelp Explorer",
    description: "Found every kelp forest info spot.",
    hint: "Search the kelp forest for all four hidden objects.",
    howEarned: "Discover all four kelp forest info spots.",
    zoneId: "kelp",
  },
  {
    id: "twilight-explorer",
    name: "Twilight Explorer",
    description: "Found every twilight info spot.",
    hint: "Follow the lanterns through the twilight zone.",
    howEarned: "Discover all four twilight info spots.",
    zoneId: "twilight",
  },
  {
    id: "explorer",
    name: "Explorer",
    description: "Found all 13 info spots.",
    hint: "Discover every info spot in the world.",
    howEarned: "Discover all 13 info spots.",
  },
  {
    id: "treasure-hunter",
    name: "Treasure Hunter",
    description: "Opened every treasure chest.",
    hint: "Open all ten treasure chests.",
    howEarned: "Open all ten treasure chests.",
  },
  {
    id: "lucky-find",
    name: "Lucky Find",
    description: "Opened the legendary chest.",
    hint: "Search the trench for a legendary chest.",
    howEarned: "Open the legendary chest.",
  },
  {
    id: "friend-of-the-turtle",
    name: "Friend of the Turtle",
    description: "Talked to the sea turtle guide.",
    hint: "Find the sea turtle near the beach.",
    howEarned: "Open the sea turtle guide.",
  },
  {
    id: "ship-1",
    name: "Ship 1",
    description: "Discovered the first project ship.",
    hint: "Visit the first sunken ship.",
    howEarned: "Visit Ship 1.",
  },
  {
    id: "ship-2",
    name: "Ship 2",
    description: "Restored the second project ship's cargo blocks.",
    hint: "Arrange the blocks aboard Ship 2.",
    howEarned: "Solve Ship 2's block puzzle.",
  },
  {
    id: "ship-3",
    name: "Ship 3",
    description: "Repaired the gears aboard the third project ship.",
    hint: "Reconnect the gear chain on Ship 3.",
    howEarned: "Solve Ship 3's gear puzzle.",
  },
  {
    id: "lantern-keeper",
    name: "Lantern Keeper",
    description: "Followed the friendly lure to the project repository.",
    hint: "Find the anglerfish lure in the Deep Trench.",
    howEarned: "Open the anglerfish card or its GitHub link.",
  },
  {
    id: "champion",
    name: "Champion",
    description: "Not yet earnable.",
    hint: "Win a chess match on the island.",
    howEarned: "Not yet earnable.",
    earnable: false,
  },
];

const BADGES_BY_ID = new Map(BADGES.map((badge) => [badge.id, badge]));
const EARNABLE_BADGES = BADGES.filter((badge) => badge.earnable !== false);

export function createBadges({ onOpen = () => {}, onClose = () => {}, canOpen = () => true } = {}) {
  const host = document.querySelector(".game-shell");
  if (!host) throw new Error("The badge panel needs a .game-shell container.");

  const earned = new Set(readEarnedIds().filter((id) => BADGES_BY_ID.has(id)));
  const toastQueue = [];
  let toastRemaining = 0;
  let previouslyFocused = null;
  const panel = createPanel(host, earned, {
    onOpen: () => {
      previouslyFocused = document.activeElement;
      onOpen();
    },
    onClose: () => {
      onClose();
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    },
    canOpen,
  });
  const toast = document.createElement("div");
  toast.className = "badge-toast";
  toast.hidden = true;
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  host.append(toast);

  function awardBadge(id) {
    const badge = BADGES_BY_ID.get(id);
    if (!badge) throw new Error(`Unknown badge: ${id}`);
    if (badge.earnable === false || earned.has(id)) return false;
    earned.add(id);
    saveEarnedIds(earned);
    if (panel.isOpen()) panel.refresh();
    toastQueue.push(badge);
    showNextToast();
    return true;
  }

  function syncProgress(infoProgress, chestProgress) {
    const discovered = new Set(infoProgress.discoveredSpotIds);
    const completedZones = new Set(infoProgress.completedZoneIds);
    for (const badge of EARNABLE_BADGES) {
      if (badge.zoneId && completedZones.has(badge.zoneId)) awardBadge(badge.id);
    }
    if (discovered.size >= EXPECTED_SPOT_COUNT) awardBadge("explorer");
    if (discovered.has("beach-turtle-guide")) awardBadge("friend-of-the-turtle");
    const opened = new Set(chestProgress.openedChestIds);
    if (opened.size >= EXPECTED_CHEST_COUNT) awardBadge("treasure-hunter");
    if (opened.has("trench-legendary")) awardBadge("lucky-find");
  }

  function update(deltaTime) {
    if (toastRemaining <= 0) return;
    toastRemaining = Math.max(0, toastRemaining - deltaTime);
    if (toastRemaining === 0) {
      toast.hidden = true;
      showNextToast();
    }
  }

  function showNextToast() {
    if (!toast.hidden || toastQueue.length === 0) return;
    const badge = toastQueue.shift();
    toast.textContent = `BADGE EARNED: ${badge.name}`;
    toast.hidden = false;
    toastRemaining = TOAST_DURATION;
  }

  return {
    awardBadge,
    syncProgress,
    update,
    togglePanel: panel.toggle,
    isPanelOpen: panel.isOpen,
    getEarnedIds: () => [...earned],
  };
}

function createPanel(host, earned, { onOpen, onClose, canOpen }) {
  const toggleButton = document.createElement("button");
  toggleButton.className = "badge-toggle";
  toggleButton.type = "button";
  toggleButton.textContent = "Badges";
  toggleButton.setAttribute("aria-label", "Open badge collection");

  const overlay = document.createElement("div");
  overlay.className = "badge-panel-overlay";
  overlay.hidden = true;
  overlay.setAttribute("aria-hidden", "true");

  const panel = document.createElement("section");
  panel.className = "badge-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "badge-panel-title");

  const header = document.createElement("header");
  header.className = "badge-panel-header";
  const title = document.createElement("h2");
  title.id = "badge-panel-title";
  title.textContent = "Badges";
  const closeButton = document.createElement("button");
  closeButton.className = "badge-panel-close";
  closeButton.type = "button";
  closeButton.textContent = "Close";
  const count = document.createElement("p");
  count.className = "badge-panel-count";
  const list = document.createElement("ul");
  list.className = "badge-list";

  header.append(title, closeButton);
  panel.append(header, count, list);
  overlay.append(panel);
  host.append(toggleButton, overlay);

  function render() {
    const earnedCount = EARNABLE_BADGES.filter(({ id }) => earned.has(id)).length;
    count.textContent = `Earned ${earnedCount}/${EARNABLE_BADGES.length}`;
    list.replaceChildren(...BADGES.map((badge) => {
      const unlocked = earned.has(badge.id);
      const item = document.createElement("li");
      item.className = unlocked ? "badge-entry" : "badge-entry is-locked";
      const icon = document.createElement("span");
      icon.className = "badge-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = unlocked ? "◆" : "·";
      const text = document.createElement("div");
      const name = document.createElement("h3");
      name.textContent = badge.name;
      const description = document.createElement("p");
      description.textContent = unlocked ? badge.description : `Hint: ${badge.hint}`;
      text.append(name, description);
      item.append(icon, text);
      return item;
    }));
  }

  function open() {
    if (!overlay.hidden || !canOpen()) return;
    render();
    overlay.hidden = false;
    overlay.setAttribute("aria-hidden", "false");
    onOpen();
    closeButton.focus();
  }

  function close() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");
    onClose();
    toggleButton.focus();
  }

  function toggle() {
    if (overlay.hidden) open();
    else close();
  }

  toggleButton.addEventListener("click", toggle);
  closeButton.addEventListener("click", close);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !overlay.hidden) {
      event.preventDefault();
      close();
    } else if (event.key.toLowerCase() === "b" && !event.repeat) {
      if (!overlay.hidden) {
        event.preventDefault();
        close();
      } else if (canOpen()) {
        event.preventDefault();
        open();
      }
    }
  });

  return { toggle, refresh: render, isOpen: () => !overlay.hidden };
}

function readEarnedIds() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveEarnedIds(earned) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...earned]));
  } catch {
    // Earned state remains available for this page if storage is blocked.
  }
}
