// Accessible pixel board; chess.js supplies every legal move and result rule.
import { Chess } from "../../assets/vendor/chess.js";
import { drawSprite } from "../sprites.js";
import { PALETTE } from "../palette.js";

const BOARD_SIZE = 8;
const MAX_CELL_SIZE = 44;
const MIN_CELL_SIZE = 24;
const FILES = "abcdefgh";
const PIECE_SPRITES = {
  w: { k: "chessWhiteKing", q: "chessWhiteQueen", r: "chessWhiteRook", b: "chessWhiteBishop", n: "chessWhiteKnight", p: "chessWhitePawn" },
  b: { k: "chessBlackKing", q: "chessBlackQueen", r: "chessBlackRook", b: "chessBlackBishop", n: "chessBlackKnight", p: "chessBlackPawn" },
};
const PROMOTIONS = [
  { type: "q", label: "Queen" },
  { type: "r", label: "Rook" },
  { type: "b", label: "Bishop" },
  { type: "n", label: "Knight" },
];
const SQUARE_COLORS = [PALETTE.sand, PALETTE.sandLight];

export function createChessBoard(mount, promotionMount, onState = () => {}) {
  const game = new Chess();
  const canvas = document.createElement("canvas");
  canvas.className = "chess-board-canvas";
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "grid");
  canvas.setAttribute("aria-label", "Chess board. Use arrow keys to move the cursor; Enter or Space selects a square.");
  canvas.setAttribute("aria-rowcount", String(BOARD_SIZE));
  canvas.setAttribute("aria-colcount", String(BOARD_SIZE));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The browser does not support the chess board canvas.");
  const help = document.createElement("p");
  help.className = "chess-board-help";
  help.textContent = "Click or tap a piece, then its target. Keyboard: arrows to move, Enter or Space to select.";
  mount.replaceChildren(canvas, help);

  let cellSize = MAX_CELL_SIZE;
  let selectedSquare = null;
  let legalTargets = [];
  let cursor = { row: 6, column: 4 };
  let pendingPromotion = [];
  let lastMove = null;

  function focus() {
    canvas.focus();
  }

  function resize() {
    const availableWidth = mount.clientWidth;
    if (!availableWidth) return;
    cellSize = Math.max(MIN_CELL_SIZE, Math.min(MAX_CELL_SIZE, Math.floor(availableWidth / BOARD_SIZE)));
    canvas.width = cellSize * BOARD_SIZE;
    canvas.height = cellSize * BOARD_SIZE;
    canvas.style.width = `${canvas.width}px`;
    canvas.style.height = `${canvas.height}px`;
    context.imageSmoothingEnabled = false;
    render();
  }

  function render() {
    const board = game.board();
    const checkedKing = game.isCheck()
      ? board.flat().find((piece) => piece?.type === "k" && piece.color === game.turn())?.square
      : null;
    const legalTargetSquares = new Set(legalTargets.map(({ to }) => to));
    const lastSquares = new Set(lastMove ? [lastMove.from, lastMove.to] : []);

    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let column = 0; column < BOARD_SIZE; column += 1) {
        const square = squareAt(row, column);
        const x = column * cellSize;
        const y = row * cellSize;
        const selected = square === selectedSquare;
        const targeted = legalTargetSquares.has(square);
        const recentlyMoved = lastSquares.has(square);
        context.fillStyle = checkedKing === square
          ? PALETTE.coral
          : selected
            ? PALETTE.coralYellow
            : targeted
              ? PALETTE.leafLight
              : recentlyMoved
                ? PALETTE.coralLight
                : SQUARE_COLORS[(row + column) % 2];
        context.fillRect(x, y, cellSize, cellSize);

        const piece = board[row][column];
        if (piece) drawPiece(piece, x, y);
      }
    }

    context.strokeStyle = PALETTE.outline;
    context.lineWidth = Math.max(1, Math.floor(cellSize / 16));
    context.strokeRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = PALETTE.coralYellow;
    context.lineWidth = Math.max(2, Math.floor(cellSize / 12));
    context.strokeRect(cursor.column * cellSize + 2, cursor.row * cellSize + 2, cellSize - 4, cellSize - 4);
    canvas.setAttribute("aria-label", `Chess board, cursor on ${squareAt(cursor.row, cursor.column)}. Use arrows to move; Enter or Space selects.`);
  }

  function drawPiece(piece, x, y) {
    const sprite = PIECE_SPRITES[piece.color][piece.type];
    const scale = cellSize >= 36 ? 2 : 1;
    const spriteSize = 13 * scale;
    const spriteHeight = 13 * scale;
    drawSprite(context, sprite,
      x + Math.floor((cellSize - spriteSize) / 2),
      y + Math.floor((cellSize - spriteHeight) / 2),
      { scale });
  }

  function selectOrMove(row, column) {
    if (game.isGameOver()) return;
    const square = squareAt(row, column);
    if (selectedSquare) {
      const candidates = legalTargets.filter((move) => move.to === square);
      if (candidates.length > 0) {
        if (candidates.some((move) => move.promotion)) showPromotion(candidates);
        else applyMove(candidates[0]);
        return;
      }
    }
    const piece = game.board()[row][column];
    if (piece?.color === game.turn()) {
      selectedSquare = square;
      cursor = { row, column };
      legalTargets = game.moves({ square, verbose: true });
    } else {
      clearSelection();
    }
    render();
  }

  function applyMove(move) {
    try {
      const played = game.move({ from: move.from, to: move.to, promotion: move.promotion });
      lastMove = { from: played.from, to: played.to };
      cursor = squarePosition(played.to);
      clearSelection();
      hidePromotion();
      render();
      publishState();
    } catch (error) {
      console.error("Chess.js rejected a displayed legal move.", error);
      clearSelection();
      render();
    }
  }

  function showPromotion(candidates) {
    pendingPromotion = candidates;
    promotionMount.replaceChildren(...PROMOTIONS.map(({ type, label }) => {
      const button = document.createElement("button");
      button.className = "chess-promotion-choice";
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", () => {
        const move = pendingPromotion.find((candidate) => candidate.promotion === type);
        if (move) applyMove(move);
      });
      return button;
    }));
    promotionMount.hidden = false;
    promotionMount.querySelector("button")?.focus();
  }

  function hidePromotion() {
    pendingPromotion = [];
    promotionMount.hidden = true;
    promotionMount.replaceChildren();
  }

  function handlePointer(event) {
    event.preventDefault();
    focus();
    const bounds = canvas.getBoundingClientRect();
    const column = Math.floor((event.clientX - bounds.left) * BOARD_SIZE / bounds.width);
    const row = Math.floor((event.clientY - bounds.top) * BOARD_SIZE / bounds.height);
    if (isOnBoard(row, column)) {
      cursor = { row, column };
      selectOrMove(row, column);
    }
  }

  function handleKeyboard(event) {
    const directions = {
      ArrowUp: [-1, 0], ArrowDown: [1, 0],
      ArrowLeft: [0, -1], ArrowRight: [0, 1],
    };
    const direction = directions[event.key];
    if (direction) {
      event.preventDefault();
      cursor = {
        row: clamp(cursor.row + direction[0], 0, BOARD_SIZE - 1),
        column: clamp(cursor.column + direction[1], 0, BOARD_SIZE - 1),
      };
      render();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectOrMove(cursor.row, cursor.column);
    }
  }

  function reset() {
    game.reset();
    cursor = { row: 6, column: 4 };
    lastMove = null;
    clearSelection();
    hidePromotion();
    render();
    publishState();
    focus();
  }

  function publishState() {
    const isOver = game.isGameOver();
    let statusText = `${colorName(game.turn())} to move.`;
    if (game.isCheckmate()) statusText = `Checkmate. ${colorName(game.turn() === "w" ? "b" : "w")} wins.`;
    else if (game.isStalemate()) statusText = "Draw by stalemate.";
    else if (game.isInsufficientMaterial()) statusText = "Draw by insufficient material.";
    else if (game.isThreefoldRepetition()) statusText = "Draw by threefold repetition.";
    else if (game.isDrawByFiftyMoves()) statusText = "Draw by the fifty-move rule.";
    else if (game.isDraw()) statusText = "Draw.";
    else if (game.isCheck()) statusText = `${colorName(game.turn())} to move — check.`;
    onState({ statusText, history: game.history(), isOver });
  }

  function clearSelection() {
    selectedSquare = null;
    legalTargets = [];
  }

  function handleResize() {
    if (typeof ResizeObserver === "function") {
      observer.observe(mount);
    } else {
      window.addEventListener("resize", resize);
    }
    resize();
  }

  canvas.addEventListener("pointerdown", handlePointer);
  canvas.addEventListener("keydown", handleKeyboard);
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  handleResize();
  publishState();

  return { focus, reset, refresh: publishState };
}

function squareAt(row, column) {
  return `${FILES[column]}${BOARD_SIZE - row}`;
}

function squarePosition(square) {
  return { row: BOARD_SIZE - Number(square[1]), column: FILES.indexOf(square[0]) };
}

function isOnBoard(row, column) {
  return row >= 0 && row < BOARD_SIZE && column >= 0 && column < BOARD_SIZE;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function colorName(color) {
  return color === "w" ? "White" : "Black";
}
