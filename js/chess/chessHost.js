// Modal host for the two-player chess test board.
const HOST_TITLE = "Island Chess Table";
const LOAD_FAILURE_MESSAGE = "Chess could not load, you can skip it";

export function createChessHost({ onOpen = () => {}, onClose = () => {} } = {}) {
  const gameShell = document.querySelector(".game-shell");
  if (!gameShell) throw new Error("The chess overlay needs a .game-shell container.");

  const overlay = document.createElement("div");
  overlay.className = "chess-host-overlay";
  overlay.hidden = true;
  overlay.setAttribute("aria-hidden", "true");

  const panel = document.createElement("section");
  panel.className = "chess-host-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  panel.setAttribute("aria-labelledby", "chess-host-title");

  const header = document.createElement("header");
  header.className = "chess-host-header";
  const title = document.createElement("h2");
  title.id = "chess-host-title";
  title.textContent = HOST_TITLE;
  const closeButton = makeButton("Close", "chess-host-close");
  header.append(title, closeButton);

  const turn = document.createElement("p");
  turn.className = "chess-host-turn";
  turn.setAttribute("aria-live", "polite");
  turn.textContent = "Loading chess.js…";
  const content = document.createElement("div");
  content.className = "chess-host-content";
  const boardRegion = document.createElement("div");
  boardRegion.className = "chess-board-region";
  const boardMount = document.createElement("div");
  boardMount.className = "chess-board-mount";
  const promotionMount = document.createElement("div");
  promotionMount.className = "chess-promotion-mount";
  promotionMount.hidden = true;
  boardRegion.append(boardMount, promotionMount);

  const historyPanel = document.createElement("aside");
  historyPanel.className = "chess-history-panel";
  const historyTitle = document.createElement("h3");
  historyTitle.textContent = "Moves";
  const moveList = document.createElement("ol");
  moveList.className = "chess-move-list";
  moveList.setAttribute("aria-label", "Move list");
  historyPanel.append(historyTitle, moveList);
  content.append(boardRegion, historyPanel);

  const footer = document.createElement("footer");
  footer.className = "chess-host-footer";
  const newGameButton = makeButton("New game", "chess-host-button");
  const skipButton = makeButton("Skip", "chess-host-button chess-host-skip");
  footer.append(newGameButton, skipButton);
  panel.append(header, turn, content, footer);
  overlay.append(panel);
  gameShell.append(overlay);

  let board = null;
  let previouslyFocused = null;
  let loading = false;

  function isOpen() {
    return !overlay.hidden;
  }

  function open() {
    if (isOpen()) return false;
    previouslyFocused = document.activeElement;
    overlay.hidden = false;
    overlay.setAttribute("aria-hidden", "false");
    turn.textContent = "Loading chess.js…";
    onOpen();
    closeButton.focus();
    if (board) board.refresh();
    else loadBoard();
    return true;
  }

  function close() {
    if (!isOpen()) return;
    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");
    onClose();
    if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
      previouslyFocused.focus();
    }
  }

  async function loadBoard() {
    if (board || loading) return;
    loading = true;
    try {
      const { createChessBoard } = await import("./chessBoard.js");
      board = createChessBoard(boardMount, promotionMount, renderState);
      if (isOpen()) board.focus();
    } catch (error) {
      console.error("Chess board initialization failed; chess remains unavailable.", error);
      turn.textContent = LOAD_FAILURE_MESSAGE;
      boardMount.replaceChildren();
    } finally {
      loading = false;
    }
  }

  function renderState(state) {
    turn.textContent = state.statusText;
    moveList.replaceChildren(...state.history.map((san, index) => {
      const item = document.createElement("li");
      const moveNumber = Math.floor(index / 2) + 1;
      item.textContent = `${moveNumber}${index % 2 ? "..." : "."} ${san}`;
      return item;
    }));
    moveList.lastElementChild?.scrollIntoView({ block: "nearest" });
  }

  function startNewGame() {
    if (board) board.reset();
    else if (!loading) {
      turn.textContent = "Loading chess.js…";
      loadBoard();
    }
  }

  closeButton.addEventListener("click", close);
  skipButton.addEventListener("click", close);
  newGameButton.addEventListener("click", startNewGame);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      event.preventDefault();
      close();
    }
  });

  return { open, close, isOpen };
}

function makeButton(label, className) {
  const button = document.createElement("button");
  button.className = className;
  button.type = "button";
  button.textContent = label;
  return button;
}
