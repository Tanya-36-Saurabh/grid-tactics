const missionPanel = document.createElement("section");

missionPanel.innerHTML = `
  <h2>रोबोट खुद चलाओ</h2>
  <p>6 बैटरी में 🎯 तक पहुँचो। साफ़ खाना 1, कीचड़ 4।</p>
  <div id="mission-board" class="board" aria-label="रोबोट मिशन का बोर्ड"></div>
  <p id="mission-status" role="status"></p>
  <div class="controls">
    <button type="button" data-move="up">↑ Up</button>
    <button type="button" data-move="down">↓ Down</button>
    <button type="button" data-move="left">← Left</button>
    <button type="button" data-move="right">→ Right</button>
    <button type="button" id="mission-restart">फिर से खेलो</button>
  </div>
`;

document.querySelector("main").prepend(missionPanel);

const missionBoard = missionPanel.querySelector("#mission-board");
const missionStatus = missionPanel.querySelector("#mission-status");
const missionButtons = missionPanel.querySelectorAll("[data-move]");

const missionDirections = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1]
};

// मिशन डेमो बोर्ड की अपनी कॉपी इस्तेमाल करता है।
const missionGrid = demo.map(line => [...line]);

let robotRow;
let robotCol;
let battery;
let missionOver;

function showMission(message = "") {
  missionBoard.replaceChildren();

  missionGrid.forEach((line, row) => {
    line.forEach((terrain, col) => {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.classList.toggle("mud", terrain === "M");
      cell.classList.toggle("wall", terrain === "#");

      if (row === robotRow && col === robotCol) {
        cell.textContent = "🤖";
      } else if (row === goal[0] && col === goal[1]) {
        cell.textContent = "🎯";
      } else {
        cell.textContent = symbols[terrain];
      }

      missionBoard.append(cell);
    });
  });

  missionStatus.textContent = `बैटरी: ${battery} / 6। ${message}`;

  for (const button of missionButtons) {
    button.disabled = missionOver;
  }
}

function restartMission() {
  [robotRow, robotCol] = start;
  battery = 6;
  missionOver = false;
  showMission("रोबोट चलाने के लिए दिशा वाला बटन दबाओ।");
}

function moveRobot(direction) {
  if (missionOver) return;

  const [dr, dc] = missionDirections[direction];
  const nextRow = robotRow + dr;
  const nextCol = robotCol + dc;
  const terrain = missionGrid[nextRow]?.[nextCol];

  if (terrain === undefined || terrain === "#") {
    showMission("इस दिशा में रास्ता बंद है।");
    return;
  }

  const cost = terrain === "M" ? 4 : 1;
  if (cost > battery) {
    showMission(`इस चाल के लिए ${cost} बैटरी चाहिए। दूसरी दिशा चुनो।`);
    return;
  }

  robotRow = nextRow;
  robotCol = nextCol;
  battery -= cost;

  if (robotRow === goal[0] && robotCol === goal[1]) {
    missionOver = true;
    showMission("तुम जीत गई! रोबोट लक्ष्य तक पहुँच गया।");
  } else if (battery === 0) {
    missionOver = true;
    showMission("बैटरी खत्म। फिर से खेलो।");
  } else {
    showMission(`इस चाल में ${cost} बैटरी लगी।`);
  }
}

for (const button of missionButtons) {
  button.addEventListener("click", () => moveRobot(button.dataset.move));
}

missionPanel.querySelector("#mission-restart")
  .addEventListener("click", restartMission);

restartMission();