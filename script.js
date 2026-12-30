/* =====================================
   IMRAN WATER RUNNER
   Mobile touch endless runner
===================================== */

(() => {
  "use strict";

  const $ = id => document.getElementById(id);

  const game = $("watermaze");
  const board = $("mazeBoard");

  if (!game || !board) {
    console.error("Game HTML elements missing.");
    return;
  }

  const startScreen = $("wmStartScreen");
  const loading = $("wmLoading");
  const progressBar = $("wmProgressBar");
  const percent = $("wmLoadPercent");
  const startButton = $("wmStartButton");
  const exitButton = $("exitWaterMaze");
  const scoreLabel = $("mazeScore");
  const timerLabel = $("mazeTimer");
  const message = $("mazeMessage");

  board.innerHTML = "";
  board.style.cssText = `
    width:100%;
    max-width:900px;
    height: min(68vh, 620px);
    min-height:340px;
    margin:auto;
    position:relative;
    overflow:hidden;
    border-radius:18px;
    background:#063a65;
    touch-action:none;
  `;

  const canvas = document.createElement("canvas");
  canvas.style.cssText = `
    width:100%;
    height:100%;
    display:block;
    touch-action:none;
  `;
  board.appendChild(canvas);

  const ctx = canvas.getContext("2d");

  let W = 800, H = 500;
  let running = false;
  let animation = 0;
  let lastTime = 0;
  let elapsed = 0;
  let score = 0;
  let distance = 0;
  let speed = 0.42;
  let spawnClock = 0;
  let objects = [];
  let lane = 0;
  let jump = 0;
  let slide = 0;
  let gameOver = false;
  let loadingTimer = null;
  let audio = null;
  let soundOn = true;

  const player = { lane: 0 };
  const lanes = [-1, 0, 1];

  function resize() {
    const rect = board.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    W = Math.max(320, rect.width);
    H = Math.max(300, rect.height);

    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resize);
  resize();

  function playSound(freq = 400) {
    if (!soundOn) return;

    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;

      audio = audio || new AC();
      if (audio.state === "suspended") audio.resume();

      const osc = audio.createOscillator();
      const gain = audio.createGain();

      osc.frequency.value = freq;
      gain.gain.value = 0.06;
      gain.gain.exponentialRampToValueAtTime(
        0.001, audio.currentTime + 0.12
      );

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start();
      osc.stop(audio.currentTime + 0.12);
    } catch (_) {}
  }

  function roadGeometry(z) {
    const horizon = H * 0.25;
    const depth = Math.max(0, Math.min(1, z));
    const y = horizon + depth * (H - horizon);
    const half = W * (0.09 + depth * 0.34);

    return { y, half, center: W / 2 };
  }

  function laneX(l, z) {
    const road = roadGeometry(z);
    return road.center + l * road.half * 0.61;
  }

  function drawWater(time) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#03172f");
    sky.addColorStop(0.35, "#075b89");
    sky.addColorStop(1, "#00a5c8");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Underwater light
    for (let i = 0; i < 7; i++) {
      const x = (i * W / 6 + Math.sin(time * 0.0005 + i) * 35);
      ctx.fillStyle = "rgba(76,235,255,.08)";
      ctx.beginPath();
      ctx.moveTo(x, H * .22);
      ctx.lineTo(x - W * .09, H);
      ctx.lineTo(x + W * .04, H);
      ctx.closePath();
      ctx.fill();
    }

    // Moving water waves
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < 9; i++) {
        const y = H * .30 + i * H * .085;
        const wave = Math.sin(time * .002 + i) * 12;

        ctx.strokeStyle = `rgba(100,245,255,${.12 + i * .012})`;
        ctx.lineWidth = 2;
        ctx.beginPath();

        if (side === 0) {
          ctx.moveTo(0, y + wave);
          ctx.lineTo(W * .16, y + wave + 5);
        } else {
          ctx.moveTo(W * .84, y + wave + 5);
          ctx.lineTo(W, y + wave);
        }

        ctx.stroke();
      }
    }

    // Water bubbles
    for (let i = 0; i < 16; i++) {
      const x = (i * 97 + time * .015) % W;
      const y = H - ((time * .035 + i * 53) % H);

      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(180,250,255,.35)";
      ctx.stroke();
    }
  }

  function drawRoad(time) {
    const horizon = H * .25;
    const topHalf = W * .09;
    const bottomHalf = W * .43;

    // Road shadow
    ctx.fillStyle = "#02172a";
    ctx.beginPath();
    ctx.moveTo(W / 2 - topHalf - 8, horizon);
    ctx.lineTo(W / 2 + topHalf + 8, horizon);
    ctx.lineTo(W / 2 + bottomHalf + 10, H);
    ctx.lineTo(W / 2 - bottomHalf - 10, H);
    ctx.closePath();
    ctx.fill();

    // Road surface
    const roadGradient = ctx.createLinearGradient(0, horizon, 0, H);
    roadGradient.addColorStop(0, "#36536b");
    roadGradient.addColorStop(1, "#101d30");

    ctx.fillStyle = roadGradient;
    ctx.beginPath();
    ctx.moveTo(W / 2 - topHalf, horizon);
    ctx.lineTo(W / 2 + topHalf, horizon);
    ctx.lineTo(W / 2 + bottomHalf, H);
    ctx.lineTo(W / 2 - bottomHalf, H);
    ctx.closePath();
    ctx.fill();

    // Neon road borders
    ctx.strokeStyle = "#48eaff";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#00cfff";
    ctx.shadowBlur = 12;

    [-1, 1].forEach(side => {
      ctx.beginPath();
      ctx.moveTo(W / 2 + side * topHalf, horizon);
      ctx.lineTo(W / 2 + side * bottomHalf, H);
      ctx.stroke();
    });

    ctx.shadowBlur = 0;

    // Lane divider markings
    for (let divider of [-1, 1]) {
      for (let i = 0; i < 11; i++) {
        const z = ((i / 11 + distance * .8) % 1);
        const p = roadGeometry(z);
        const x = W / 2 + divider * p.half * .31;
        const lineH = 3 + z * 23;

        ctx.fillStyle = "rgba(220,250,255,.75)";
        ctx.fillRect(x - 1.5, p.y, 3, lineH);
      }
    }

    // Road glow
    ctx.fillStyle = "rgba(0,210,255,.07)";
    ctx.fillRect(W / 2 - 2, horizon, 4, H - horizon);
  }

  function drawRunner(x, y, scale, isSliding) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isSliding) {
      ctx.rotate(-0.18);
      ctx.fillStyle = "#ffb52e";
      ctx.fillRect(-23, -23, 46, 26);
      ctx.fillStyle = "#f4c69b";
      ctx.beginPath();
      ctx.arc(20, -20, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#152b48";
      ctx.fillRect(-28, -4, 28, 9);
    } else {
      // Legs
      ctx.strokeStyle = "#172b4a";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";

      const run = running ? Math.sin(elapsed * 13) * 9 : 0;

      ctx.beginPath();
      ctx.moveTo(-7, 24);
      ctx.lineTo(-12 + run, 48);
      ctx.moveTo(7, 24);
      ctx.lineTo(12 - run, 48);
      ctx.stroke();

      // Shoes
      ctx.fillStyle = "#f5f7ff";
      ctx.fillRect(-24 + run, 44, 18, 8);
      ctx.fillRect(6 - run, 44, 18, 8);

      // Body
      ctx.fillStyle = "#ff9f27";
      ctx.beginPath();
      ctx.roundRect(-16, -15, 32, 42, 8);
      ctx.fill();

      // Jacket stripe
      ctx.fillStyle = "#00e5ff";
      ctx.fillRect(-14, 0, 28, 5);

      // Arms
      ctx.strokeStyle = "#eeb88b";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-14, -8);
      ctx.lineTo(-25, 9 + run);
      ctx.moveTo(14, -8);
      ctx.lineTo(25, 8 - run);
      ctx.stroke();

      // Head
      ctx.fillStyle = "#f2c29c";
      ctx.beginPath();
      ctx.arc(0, -28, 15, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = "#172339";
      ctx.beginPath();
      ctx.arc(0, -34, 14, Math.PI, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = "#162238";
      ctx.fillRect(5, -29, 3, 3);
    }

    ctx.restore();
  }

  function drawObstacle(obj) {
    const p = roadGeometry(obj.z);
    const x = laneX(obj.lane, obj.z);
    const size = 12 + obj.z * 48;

    ctx.save();
    ctx.translate(x, p.y);

    if (obj.type === "coin") {
      ctx.shadowColor = "#ffe45c";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#ffcf31";
      ctx.beginPath();
      ctx.ellipse(0, -size * .35, size * .25, size * .34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fff3a1";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (obj.type === "barrier") {
      ctx.fillStyle = "#f04439";
      ctx.fillRect(-size * .55, -size * .75, size * 1.1, size * .75);
      ctx.fillStyle = "#fff";
      ctx.fillRect(-size * .45, -size * .53, size * .9, size * .13);
      ctx.fillStyle = "#192b42";
      ctx.fillRect(-size * .45, 0, size * .18, size * .15);
      ctx.fillRect(size * .27, 0, size * .18, size * .15);
    } else if (obj.type === "rock") {
      ctx.fillStyle = "#7c899a";
      ctx.beginPath();
      ctx.moveTo(-size * .55, 0);
      ctx.lineTo(-size * .42, -size * .6);
      ctx.lineTo(size * .2, -size * .8);
      ctx.lineTo(size * .55, -size * .3);
      ctx.lineTo(size * .5, 0);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = "#e8d6b0";
      ctx.fillRect(-size * .6, -size * .8, size * 1.2, size * .8);
      ctx.fillStyle = "#ff9f27";
      ctx.fillRect(-size * .6, -size * .8, size * 1.2, size * .15);
    }

    ctx.restore();
  }

  function drawScene(time) {
    drawWater(time);
    drawRoad(time);

    objects
      .slice()
      .sort((a, b) => a.z - b.z)
      .forEach(drawObstacle);

    const playerY = H * .83 - jump * 65;
    const playerX = laneX(lane, .93);
    drawRunner(playerX, playerY, Math.max(.7, W / 650), slide > 0);
  }

  function spawnObject() {
    const random = Math.random();
    const type = random < .43 ? "coin" :
      random < .70 ? "barrier" :
      random < .88 ? "rock" : "arch";

    objects.push({
      lane: lanes[Math.floor(Math.random() * 3)],
      z: 1,
      type
    });

    if (Math.random() < .5) {
      const coinLane = lanes[Math.floor(Math.random() * 3)];
      for (let i = 0; i < 3; i++) {
        objects.push({
          lane: coinLane,
          z: 1 + i * .13,
          type: "coin"
        });
      }
    }
  }

  function update(dt) {
    elapsed += dt;
    distance += dt * speed;
    score += dt * 9;

    speed = Math.min(.85, .42 + elapsed * .004);
    spawnClock += dt;

    if (spawnClock > Math.max(.65, 1.35 - elapsed * .006)) {
      spawnObject();
      spawnClock = 0;
    }

    if (jump > 0) jump = Math.max(0, jump - dt * 2.2);
    if (slide > 0) slide = Math.max(0, slide - dt * 1.5);

    for (const obj of objects) {
      obj.z -= dt * speed;

      if (obj.z < .15 && obj.z > .02 && obj.lane === lane) {
        if (obj.type === "coin") {
          if (!obj.collected) {
            obj.collected = true;
            score += 100;
            playSound(760);
          }
        } else if (!obj.passed) {
          const safe = jump > .2 || slide > .25;

          if (!safe) {
            endGame();
            return;
          }

          obj.passed = true;
        }
      }
    }

    objects = objects.filter(obj =>
      obj.z > -.1 && !obj.collected
    );

    if (scoreLabel) scoreLabel.textContent = Math.floor(score);
    if (timerLabel) {
      const m = Math.floor(elapsed / 60);
      const s = Math.floor(elapsed % 60);
      timerLabel.textContent =
        `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
  }

  function loop(time) {
    if (!running) return;

    const dt = Math.min((time - lastTime) / 1000 || .016, .04);
    lastTime = time;

    update(dt);
    drawScene(time);

    if (running) animation = requestAnimationFrame(loop);
  }

  function moveLeft() {
    if (!running) return;
    lane = Math.max(-1, lane - 1);
    playSound(320);
  }

  function moveRight() {
    if (!running) return;
    lane = Math.min(1, lane + 1);
    playSound(380);
  }

  function doJump() {
    if (!running || jump > .1) return;
    jump = 1;
    slide = 0;
    playSound(560);
  }

  function doSlide() {
    if (!running) return;
    slide = 1;
    jump = 0;
    playSound(230);
  }

  function endGame() {
    running = false;
    gameOver = true;
    cancelAnimationFrame(animation);
    playSound(100);

    const panel = document.createElement("div");
    panel.id = "wmGameOver";
    panel.style.cssText = `
      position:absolute;inset:0;z-index:20;
      display:flex;align-items:center;justify-content:center;
      flex-direction:column;text-align:center;
      background:rgba(1,10,25,.88);
      color:white;padding:20px;
      font-family:Arial,sans-serif;
    `;

    panel.innerHTML = `
      <div style="font-size:55px">💥</div>
      <h1 style="color:#58eaff;margin:10px">GAME OVER</h1>
      <p style="font-size:20px">YOUR SCORE: ${Math.floor(score)}</p>
      <button id="wmRetry" style="
        border:0;border-radius:12px;padding:14px 28px;
        background:#00c9f4;color:#001323;
        font-weight:900;font-size:17px;margin:8px;cursor:pointer;
      ">↻ PLAY AGAIN</button>
      <button id="wmBack" style="
        border:1px solid #4ceaff;border-radius:12px;
        padding:12px 25px;background:transparent;
        color:white;font-weight:bold;margin:8px;cursor:pointer;
      ">EXIT GAME</button>
    `;

    board.appendChild(panel);
    $("wmRetry").addEventListener("click", () => {
      panel.remove();
      startGame();
    });
    $("wmBack").addEventListener("click", exitGame);
  }

  function startGame() {
    const panel = $("wmGameOver");
    if (panel) panel.remove();

    if (startScreen) startScreen.style.display = "none";
    const win = $("wmWinScreen");
    if (win) win.style.display = "none";

    lane = 0;
    jump = 0;
    slide = 0;
    score = 0;
    elapsed = 0;
    distance = 0;
    speed = .42;
    spawnClock = 0;
    objects = [];
    gameOver = false;
    running = true;
    lastTime = performance.now();

    if (message) message.textContent =
      "Swipe to move • Collect coins • Avoid obstacles";

    playSound(500);
    cancelAnimationFrame(animation);
    animation = requestAnimationFrame(loop);
  }

  function showLoading() {
    game.style.display = "flex";

    if (loading) loading.style.display = "flex";
    if (startScreen) startScreen.style.display = "none";

    let progress = 0;
    clearInterval(loadingTimer);

    loadingTimer = setInterval(() => {
      progress = Math.min(100, progress + 8 + Math.random() * 13);

      if (progressBar) progressBar.style.width = progress + "%";
      if (percent) percent.textContent = Math.floor(progress) + "%";

      if (progress >= 100) {
        clearInterval(loadingTimer);

        setTimeout(() => {
          if (loading) loading.style.display = "none";
          if (startScreen) startScreen.style.display = "flex";
          drawScene(performance.now());
        }, 250);
      }
    }, 120);
  }

  function exitGame() {
    running = false;
    cancelAnimationFrame(animation);
    clearInterval(loadingTimer);
    game.style.display = "none";
    history.replaceState(
      null, "",
      location.pathname + location.search
    );
  }

  // Swipe controls
  let startX = 0;
  let startY = 0;

  canvas.addEventListener("pointerdown", event => {
    startX = event.clientX;
    startY = event.clientY;
  });

  canvas.addEventListener("pointerup", event => {
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) {
      doJump();
      return;
    }

    if (Math.abs(dx) > Math.abs(dy)) {
      dx > 0 ? moveRight() : moveLeft();
    } else {
      dy < 0 ? doJump() : doSlide();
    }
  });

  // Keyboard
  document.addEventListener("keydown", event => {
    if (!running) {
      if (event.key === "Escape") exitGame();
      return;
    }

    if (["ArrowLeft", "a", "A"].includes(event.key)) {
      event.preventDefault();
      moveLeft();
    }
    if (["ArrowRight", "d", "D"].includes(event.key)) {
      event.preventDefault();
      moveRight();
    }
    if (["ArrowUp", "w", "W", " "].includes(event.key)) {
      event.preventDefault();
      doJump();
    }
    if (["ArrowDown", "s", "S"].includes(event.key)) {
      event.preventDefault();
      doSlide();
    }
    if (event.key === "Escape") exitGame();
  });

  // Existing touch buttons
  [
    ["leftBtn", moveLeft],
    ["rightBtn", moveRight],
    ["upBtn", doJump],
    ["downBtn", doSlide]
  ].forEach(([id, action]) => {
    const button = $(id);
    if (!button) return;
    button.addEventListener("click", event => {
      event.preventDefault();
      action();
    });
  });

  if (startButton) startButton.addEventListener("click", startGame);
  if (exitButton) exitButton.addEventListener("click", exitGame);

  document.addEventListener("click", event => {
    const launch = event.target.closest("[data-launch-watermaze]");
    if (!launch) return;

    event.preventDefault();
    history.replaceState(null, "", "#watermaze");
    showLoading();
  });

  // Direct game URL
  if (location.hash === "#watermaze") {
    showLoading();
  } else {
    game.style.display = "none";
  }

  // Sound toggle
  const topbar = game.querySelector(".wm-topbar");
  if (topbar && !$("wmSoundToggle")) {
    const btn = document.createElement("button");
    btn.id = "wmSoundToggle";
    btn.textContent = "🔊 SOUND";
    btn.style.cssText =
      "padding:9px 12px;border-radius:9px;background:#073a52;color:#7ceaff;border:1px solid #1686a5;cursor:pointer;";
    btn.addEventListener("click", () => {
      soundOn = !soundOn;
      btn.textContent = soundOn ? "🔊 SOUND" : "🔇 MUTED";
      if (soundOn) playSound(650);
    });
    topbar.appendChild(btn);
  }

  drawScene(0);
})();
