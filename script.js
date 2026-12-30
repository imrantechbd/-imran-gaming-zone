
const games = [
  {
    name: "WATER MAZE",
    category: "PUZZLE",
    description: "Find your way through the maze and reach the exit.",
    color: "blue",
    link: "#watermaze"
  },
  {
    name: "COMING SOON",
    category: "ARCADE",
    description: "A new adventure is coming to the gaming zone.",
    color: "pink",
    link: "#games"
  },
  {
    name: "COMING SOON",
    category: "ADVENTURE",
    description: "More exciting gaming experiences are on the way.",
    color: "",
    link: "#games"
  }
];

const gameGrid = document.getElementById("gameGrid");

games.forEach(game => {
  const card = document.createElement("article");
  card.className = "game-card";
  card.innerHTML = `
    <div class="game-cover ${game.color}">${game.name}</div>
    <div class="game-details">
      <small>${game.category}</small>
      <h3>${game.name}</h3>
      <p>${game.description}</p>
      <a class="game-play" href="${game.link}">EXPLORE GAME ↗</a>
    </div>
  `;
  gameGrid.appendChild(card);
});

// WATER MAZE GAME
const mazeLayout = [
  "#########",
  "#P#.....#",
  "#.#.###.#",
  "#...#...#",
  "###.#.#.#",
  "#...#.#.#",
  "#.###.#.#",
  "#......E#",
  "#########"
];

let player = { x: 1, y: 1 };
let maze = mazeLayout.map(row => row.split(""));
let finished = false;

const board = document.getElementById("mazeBoard");
const message = document.getElementById("mazeMessage");

function drawMaze() {
  board.innerHTML = "";

  maze.forEach((row, y) => {
    row.forEach((cell, x) => {
      const tile = document.createElement("div");
      tile.className = "maze-cell";

      if (cell === "#") tile.classList.add("wall");
      if (cell === "E") tile.classList.add("exit");

      if (player.x === x && player.y === y) {
        tile.classList.add("player");
        tile.textContent = "●";
      }

      board.appendChild(tile);
    });
  });
}

function movePlayer(dx, dy) {
  if (finished) return;

  const nx = player.x + dx;
  const ny = player.y + dy;

  if (!maze[ny] || !maze[ny][nx]) return;
  if (maze[ny][nx] === "#") return;

  player.x = nx;
  player.y = ny;

  if (maze[ny][nx] === "E") {
    finished = true;
    message.textContent = "🎉 CONGRATULATIONS! YOU ESCAPED THE MAZE!";
  } else {
    message.textContent = "Keep going! Find the green exit.";
  }

  drawMaze();
}

document.addEventListener("keydown", event => {
  const keys = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    w: [0, -1],
    s: [0, 1],
    a: [-1, 0],
    d: [1, 0]
  };

  const direction = keys[event.key];
  if (direction) {
    event.preventDefault();
    movePlayer(direction[0], direction[1]);
  }
});

document.getElementById("upBtn").addEventListener("click", () => movePlayer(0, -1));
document.getElementById("downBtn").addEventListener("click", () => movePlayer(0, 1));
document.getElementById("leftBtn").addEventListener("click", () => movePlayer(-1, 0));
document.getElementById("rightBtn").addEventListener("click", () => movePlayer(1, 0));

document.getElementById("restartMaze").addEventListener("click", () => {
  player = { x: 1, y: 1 };
  finished = false;
  message.textContent = "Use arrow keys or buttons to move.";
  drawMaze();
});

drawMaze();
