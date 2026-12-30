
/* ==========================================
   IMRAN GAMING ZONE - WATER MAZE
   Premium underwater maze game
========================================== */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const overlay = $("watermaze");
  const board = $("mazeBoard");
  const loading = $("wmLoading");
  const progressBar = $("wmProgressBar");
  const percent = $("wmLoadPercent");
  const startScreen = $("wmStartScreen");
  const startButton = $("wmStartButton");
  const exitButton = $("exitWaterMaze");
  const winScreen = $("wmWinScreen");
  const playAgain = $("wmPlayAgain");
  const message = $("mazeMessage");
  const scoreDisplay = $("mazeScore");
  const timerDisplay = $("mazeTimer");

  if (!overlay || !board) {
    console.warn("WATER MAZE: Required HTML elements not found.");
    return;
  }

  // 1 = wall, 0 = open path
  const maze = [
    "11111111111",
    "10000000001",
    "10111011101",
    "10001000101",
    "11101010101",
    "10000010101",
    "10111010101",
    "10001010001",
    "10101011101",
    "10000000001",
    "11111111111"
  ];

  const SIZE = 11;
  const START = { x: 1, y: 1 };
  const GOAL = { x: 9, y: 9 };

  let player = { ...START };
  let score = 0;
  let seconds = 0;
  let timer = null;
  let loadingTimer = null;
  let playing = false;
  let soundOn = true;
  let audioContext = null;

  // Underwater sound effects
  function sound(frequency = 420, duration = 0.09) {
    if (!soundOn) return;

    try {
      const AudioContext =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContext) return;

      audioContext = audioContext || new AudioContext();

      if (audioContext.state === "suspended") {
        audioContext.resume();
      }

      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;

      gain.gain.setValueAtTime(0.08, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
      );

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.warn("Audio unavailable:", error);
    }
  }

  // Add sound toggle to game top bar
  function createSoundButton() {
    if ($("wmSoundToggle")) return;

    const topbar = overlay.querySelector(".wm-topbar");
    if (!topbar) return;

    const button = document.createElement("button");
    button.id = "wmSoundToggle";
    button.type = "button";
    button.textContent = "🔊 SOUND ON";
    button.style.cssText = `
      background:#092b42;
      color:#66eaff;
      border:1px solid #1686a5;
      border-radius:9px;
      padding:9px 12px;
      font-weight:700;
      cursor:pointer;
      margin-left:8px;
    `;

    button.addEventListener("click", () => {
      soundOn = !soundOn;
      button.textContent = soundOn ? "🔊 SOUND ON" : "🔇 SOUND OFF";
      if (soundOn) sound(650, 0.12);
    });

    topbar.appendChild(button);
  }

  // Build the maze
  function buildMaze() {
    board.innerHTML = "";
    board.style.display = "grid";
    board.style.gridTemplateColumns = `repeat(${SIZE}, minmax(0, 1fr))`;
    board.style.gridTemplateRows = `repeat(${SIZE}, minmax(0, 1fr))`;
    board.style.gap = "3px";
    board.style.width = "min(100%, 510px)";
    board.style.aspectRatio = "1 / 1";
    board.style.margin = "auto";
    board.style.padding = "8px";
    board.style.boxSizing = "border-box";
    board.style.borderRadius = "16px";
    board.style.background = "#041827";
    board.style.border = "1px solid #087caa";
    board.style.boxShadow = "0 0 35px #007ca855";

    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const cell = document.createElement("div");
        cell.dataset.x = x;
        cell.dataset.y = y;
        cell.style.cssText = `
          min-width:0;
          min-height:0;
          border-radius:4px;
          display:flex;
          align-items:center;
          justify-content:center;
          font-size:clamp(10px, 3vw, 23px);
          transition:background .15s, transform .15s;
          box-sizing:border-box;
        `;

        if (maze[y][x] === "1") {
          cell.style.background =
            "linear-gradient(145deg,#124968,#08253d)";
          cell.style.border = "1px solid #176187";
          cell.style.boxShadow = "inset 0 0 8px #0008";
        } else {
          cell.style.background =
            "linear-gradient(145deg,#07354c,#061e35)";
          cell.style.border = "1px solid #0a4963";
        }

        if (x === GOAL.x && y === GOAL.y) {
          cell.textContent = "💎";
          cell.style.background = "#07516a";
        }

        board.appendChild(cell);
      }
    }

    drawPlayer();
  }

  function drawPlayer() {
    board.querySelectorAll(".wm-player").forEach((el) => {
      el.remove();
    });

    const cell = board.querySelector(
      `[data-x="${player.x}"][data-y="${player.y}"]`
    );

    if (!cell) return;

    cell.classList.add("wm-player");
    cell.textContent = "🤿";
    cell.style.background =
      "radial-gradient(circle,#00eaff,#08769c)";
    cell.style.boxShadow = "0 0 14px #00eaff";
    cell.style.transform = "scale(.94)";
  }

  function updateStats() {
    if (scoreDisplay) scoreDisplay.textContent = score;
    if (timerDisplay) {
      const minutes = Math.floor(seconds / 60);
      const secs = seconds % 60;
      timerDisplay.textContent =
        `${String(minutes).padStart(2, "0")}:` +
        `${String(secs).padStart(2, "0")}`;
    }
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
      if (!playing) return;
      seconds++;
      updateStats();
    }, 1000);
  }

  function move(dx, dy) {
    if (!playing) return;

    const nx = player.x + dx;
    const ny = player.y + dy;

    if (
      nx < 0 || ny < 0 ||
      nx >= SIZE || ny >= SIZE ||
      maze[ny][nx] === "1"
    ) {
      sound(120, 0.07);
      return;
    }

    player.x = nx;
    player.y = ny;
    score += 10;

    drawPlayer();
    updateStats();
    sound(350 + Math.random() * 150, 0.07);

    if (message) message.textContent = "Find the glowing 💎 crystal!";

    if (player.x === GOAL.x && player.y === GOAL.y) {
      winGame();
    }
  }

  function winGame() {
    playing = false;
    clearInterval(timer);
    sound(780, 0.25);

    if (winScreen) winScreen.style.display = "flex";

    const winMessage = $("wmWinMessage");
    if (winMessage) {
      winMessage.textContent =
        `You escaped the maze! Score: ${score} | Time: ${timerDisplay ? timerDisplay.textContent : "00:00"}`;
    }
  }

  function resetGame() {
    clearInterval(timer);
    playing = false;
    player = { ...START };
    score = 0;
    seconds = 0;
    updateStats();
    buildMaze();

    if (winScreen) winScreen.style.display = "none";
    if (startScreen) startScreen.style.display = "flex";
    if (message) message.textContent = "Ready to explore the underwater maze?";
  }

  function startGame() {
    if (startScreen) startScreen.style.display = "none";
    if (winScreen) winScreen.style.display = "none";

    player = { ...START };
    score = 0;
    seconds = 0;
    updateStats();
    buildMaze();

    playing = true;
    startTimer();
    sound(520, 0.16);

    if (message) message.textContent = "Find the glowing 💎 crystal!";
  }

  // Loading animation
  function showLoading() {
    clearInterval(loadingTimer);

    overlay.style.display = "flex";
    overlay.style.position = "fixed";
    overlay.style.inset = "0";
    overlay.style.zIndex = "99999";

    if (loading) loading.style.display = "flex";
    if (startScreen) startScreen.style.display = "none";
    if (winScreen) winScreen.style.display = "none";

    let progress = 0;

    if (progressBar) progressBar.style.width = "0%";
    if (percent) percent.textContent = "0%";

    loadingTimer = setInterval(() => {
      progress += Math.floor(Math.random() * 12) + 5;
      progress = Math.min(progress, 100);

      if (progressBar) progressBar.style.width = progress + "%";
      if (percent) percent.textContent = progress + "%";

      if (progress >= 100) {
        clearInterval(loadingTimer);

        setTimeout(() => {
          if (loading) loading.style.display = "none";
          resetGame();
          sound(480, 0.15);
        }, 350);
      }
    }, 110);
  }

  function openGame() {
    showLoading();
    history.replaceState(null, "", "#watermaze");
  }

  function exitGame() {
    clearInterval(timer);
    clearInterval(loadingTimer);
    playing = false;
    overlay.style.display = "none";
    history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search
    );
  }

  // Game launch buttons, including dynamically created cards
  document.addEventListener("click", (event) => {
    const launch = event.target.closest("[data-launch-watermaze]");
    if (!launch) return;

    event.preventDefault();
    openGame();
  });

  // Buttons
  if (startButton) {
    startButton.addEventListener("click", startGame);
  }

  if (playAgain) {
    playAgain.addEventListener("click", resetGame);
  }

  if (exitButton) {
    exitButton.addEventListener("click", exitGame);
  }

  if ($("restartMaze")) {
    $("restartMaze").addEventListener("click", resetGame);
  }

  // Keyboard controls
  document.addEventListener("keydown", (event) => {
    if (overlay.style.display !== "flex" || !playing) {
      if (event.key === "Escape" && overlay.style.display === "flex") {
        exitGame();
      }
      return;
    }

    const keys = {
      ArrowUp: [0, -1],
      w: [0, -1],
      W: [0, -1],
      ArrowDown: [0, 1],
      s: [0, 1],
      S: [0, 1],
      ArrowLeft: [-1, 0],
      a: [-1, 0],
      A: [-1, 0],
      ArrowRight: [1, 0],
      d: [1, 0],
      D: [1, 0]
    };

    if (keys[event.key]) {
      event.preventDefault();
      move(...keys[event.key]);
    }

    if (event.key === "Escape") exitGame();
  });

  // Mobile touch buttons
  const controls = [
    ["upBtn", 0, -1],
    ["downBtn", 0, 1],
    ["leftBtn", -1, 0],
    ["rightBtn", 1, 0]
  ];

  controls.forEach(([id, dx, dy]) => {
    const button = $(id);
    if (!button) return;

    button.addEventListener("click", (event) => {
      event.preventDefault();
      move(dx, dy);
    });

    button.addEventListener("touchstart", (event) => {
      event.preventDefault();
      move(dx, dy);
    }, { passive: false });
  });

  // Make a game library if the existing grid is empty
  const gameGrid = $("gameGrid");

  if (gameGrid && !gameGrid.querySelector("[data-launch-watermaze]")) {
    const card = document.createElement("a");
    card.href = "#watermaze";
    card.className = "game-card";
    card.setAttribute("data-launch-watermaze", "");

    card.style.cssText = `
      display:block;
      color:inherit;
      text-decoration:none;
      cursor:pointer;
    `;

    card.innerHTML = `
      <div style="
        min-height:190px;
        border-radius:16px;
        padding:20px;
        display:flex;
        flex-direction:column;
        justify-content:space-between;
        background:linear-gradient(145deg,#073b59,#06172c);
        border:1px solid #087fa9;
        box-shadow:0 0 22px #007ca833;
      ">
        <div style="font-size:48px">🌊</div>
        <div>
          <div style="font-size:20px;font-weight:900;color:#fff">
            WATER MAZE
          </div>
          <div style="color:#7eeaff;margin-top:7px">
            Explore the underwater world
          </div>
          <div style="
            display:inline-block;
            margin-top:13px;
            padding:8px 15px;
            border-radius:8px;
            background:#00bde8;
            color:#001a2a;
            font-weight:900;
          ">▶ PLAY NOW</div>
        </div>
      </div>
    `;

    gameGrid.appendChild(card);
  }

  createSoundButton();
  buildMaze();
  updateStats();

  // Open the game if the page is directly opened with #watermaze
  if (window.location.hash === "#watermaze") {
    openGame();
  }

})();
