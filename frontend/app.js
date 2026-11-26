const size = 6;

const straight = [
  { dr: -1, dc: 0, arrow: "↑" },
  { dr: 0, dc: 1, arrow: "→" },
  { dr: 1, dc: 0, arrow: "↓" },
  { dr: 0, dc: -1, arrow: "←" }
];

const diagonal = [
  { dr: -1, dc: -1, arrow: "↖" },
  { dr: -1, dc: 1, arrow: "↗" },
  { dr: 1, dc: -1, arrow: "↙" },
  { dr: 1, dc: 1, arrow: "↘" }
];

const types = {
  captain: { name: "Captain", icon: "◆", directions: straight, range: 1 },
  tower: { name: "Tower", icon: "▣", directions: straight, range: 3 },
  scout: { name: "Scout", icon: "▲", directions: diagonal, range: 2 }
};

const teams = [
  { name: "Blue", color: "blue", gate: { row: 5, col: 2 } },
  { name: "Red", color: "red", gate: { row: 0, col: 3 } }
];

const board = document.querySelector("#board");
const statusLabel = document.querySelector("#status");
const lastMoveLabel = document.querySelector("#last-move");
const clearButton = document.querySelector("#clear");

const tiles = [];
let pieces;
let turn;
let selected;
let winner;
let draw;
let lastMove;
let starter = 1;

for (let row = 0; row < size; row++) {
  for (let col = 0; col < size; col++) {
    const button = document.createElement("button");
    button.type = "button";
    button.addEventListener("click", () => pickTile(row, col));
    board.append(button);
    tiles.push({ row, col, button });
  }
}

function sameCell(position, row, col) {
  return position.row === row && position.col === col;
}

function pieceAt(row, col) {
  return pieces.find(piece => sameCell(piece, row, col));
}

function inside(row, col) {
  return row >= 0 && row < size && col >= 0 && col < size;
}

function legalMoves(piece) {
  if (!piece) return [];

  const { directions, range } = types[piece.type];
  const moves = [];

  for (const { dr, dc, arrow } of directions) {
    for (let distance = 1; distance <= range; distance++) {
      const row = piece.row + dr * distance;
      const col = piece.col + dc * distance;
      if (!inside(row, col)) break;

      const target = pieceAt(row, col);
      if (target?.owner === piece.owner) break;

      moves.push({ row, col, arrow, target });
      if (target) break;
    }
  }

  return moves;
}

function newMatch() {
  starter = 1 - starter;
  turn = starter;
  selected = null;
  winner = null;
  draw = false;
  lastMove = "";

  const lineup = [
    { type: "tower", col: 0 },
    { type: "scout", col: 1 },
    { type: "captain", col: 2 },
    { type: "scout", col: 4 },
    { type: "tower", col: 5 }
  ];

  pieces = teams.flatMap((team, owner) =>
    lineup.map(({ type, col }) => ({
      type,
      owner,
      row: team.gate.row,
      col: owner === 0 ? col : size - 1 - col
    }))
  );

  render();
}

function pickTile(row, col) {
  if (winner !== null || draw) return;

  const piece = pieceAt(row, col);
  if (piece?.owner === turn) {
    selected = selected === piece ? null : piece;
    render();
    return;
  }

  const move = legalMoves(selected).find(option => sameCell(option, row, col));
  if (!move) return;

  const name = `${teams[turn].name} ${types[selected.type].name}`;
  if (move.target) {
    pieces = pieces.filter(item => item !== move.target);
    lastMove = `${name} ने ${types[move.target.type].name} पकड़ा।`;
  } else {
    lastMove = `${name} चला ${move.arrow}`;
  }

  selected.row = row;
  selected.col = col;

  const next = 1 - turn;
  const capturedCaptain = move.target?.type === "captain";
  const reachedGate = selected.type === "captain" &&
    sameCell(teams[next].gate, row, col);

  if (capturedCaptain || reachedGate) {
    winner = turn;
    if (reachedGate) lastMove = `${name} विरोधी के Gate तक पहुँच गया।`;
  } else {
    turn = next;
    draw = !pieces.some(item => item.owner === turn && legalMoves(item).length > 0);
  }

  selected = null;
  render();
}

function addLabel(button, className, text) {
  const label = document.createElement("span");
  label.className = className;
  label.textContent = text;
  button.append(label);
}

function render() {
  const moves = legalMoves(selected);

  for (const { row, col, button } of tiles) {
    const piece = pieceAt(row, col);
    const gate = teams.find(team => sameCell(team.gate, row, col));
    const move = moves.find(option => sameCell(option, row, col));
    const active = Boolean(piece && piece === selected);

    button.className = "tile";
    button.replaceChildren();
    button.classList.toggle("alt", (row + col) % 2 === 1);
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));

    let description = `Row ${row + 1}, column ${col + 1}`;

    if (gate) {
      button.classList.add("gate");
      button.style.setProperty("--gate-color", `var(--${gate.color})`);
      addLabel(button, "gate-label", "Gate");
      description += `, ${gate.name} Gate`;
    }

    if (piece) {
      const team = teams[piece.owner];
      const type = types[piece.type];
      addLabel(button, `piece ${team.color}`, type.icon);
      description += `, ${team.name} ${type.name}`;
    }

    if (move) {
      button.classList.add(move.target ? "capture" : "move");
      addLabel(button, "arrow", move.arrow);
      description += move.target ? ", capture" : ", available move";
    }

    button.setAttribute("aria-label", description);
  }

  statusLabel.style.setProperty("--turn-color", `var(--${teams[turn].color})`);
  statusLabel.classList.toggle("won", winner !== null);
  clearButton.disabled = !selected;
  lastMoveLabel.textContent = lastMove;

  if (winner !== null) {
    statusLabel.textContent = `${teams[winner].name} wins! ${lastMove}`;
  } else if (draw) {
    statusLabel.textContent = "Draw! अगला खिलाड़ी कोई चाल नहीं चल सकता।";
  } else if (selected) {
    const name = types[selected.type].name;
    statusLabel.textContent = moves.length
      ? `${teams[turn].name} · ${name} चुना है। तीर वाले खाने पर क्लिक करो।`
      : `${teams[turn].name} · ${name} का रास्ता बंद है। दूसरा मोहरा चुनो।`;
  } else {
    statusLabel.textContent = `${teams[turn].name} की बारी। अपना मोहरा चुनो।`;
  }
}

clearButton.addEventListener("click", () => {
  selected = null;
  render();
});

document.querySelector("#restart").addEventListener("click", newMatch);
newMatch();