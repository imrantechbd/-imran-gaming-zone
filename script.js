"use strict";

/* =====================================
   IMRAN GAMING ZONE
   Main Website Interaction
===================================== */

// Original sample game data.
// Add your own authorized games here.

const games = [
  {
    id: "neon-rush",
    name: "Neon Rush",
    category: "action",
    description: "A futuristic adventure packed with speed and excitement.",
    symbol: "⚡",
    art: "art-one",
    status: "Coming Soon",
    badge: "FEATURED",
    gameUrl: ""
  },
  {
    id: "pixel-world",
    name: "Pixel World",
    category: "arcade",
    description: "Explore a colorful world of classic arcade fun.",
    symbol: "👾",
    art: "art-two",
    status: "Coming Soon",
    badge: "ARCADE",
    gameUrl: ""
  },
  {
    id: "mind-maze",
    name: "Mind Maze",
    category: "puzzle",
    description: "Challenge your brain with creative puzzle adventures.",
    symbol: "◈",
    art: "art-three",
    status: "Coming Soon",
    badge: "PUZZLE",
    gameUrl: ""
  }
];

const gamesGrid = document.getElementById("gamesGrid");
const gameSearch = document.getElementById("gameSearch");
const gameFilters = document.getElementById("gameFilters");
const gameCount = document.getElementById("gameCount");
const emptyState = document.getElementById("emptyState");

let activeCategory = "all";

/* =====================================
   RENDER GAMES
===================================== */

function renderGames() {

  if (!gamesGrid) return;

  const searchTerm = gameSearch.value
    .trim()
    .toLowerCase();

  const filteredGames = games.filter(game => {

    const matchesCategory =
      activeCategory === "all" ||
      game.category === activeCategory;

    const matchesSearch =
      game.name.toLowerCase().includes(searchTerm) ||
      game.category.toLowerCase().includes(searchTerm) ||
      game.description.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  gamesGrid.innerHTML = filteredGames.map(game => {

    const safeId = escapeHTML(game.id);
    const safeName = escapeHTML(game.name);
    const safeCategory = escapeHTML(game.category);
    const safeDescription = escapeHTML(game.description);
    const safeSymbol = escapeHTML(game.symbol);
    const safeArt = escapeHTML(game.art);
    const safeBadge = escapeHTML(game.badge);
    const safeStatus = escapeHTML(game.status);

    return `
      <article class="game-card">

        <div class="game-art ${safeArt}">

          <span class="game-tag">
            ${safeBadge}
          </span>

          <span class="art-symbol" aria-hidden="true">
            ${safeSymbol}
          </span>

        </div>

        <div class="game-info">

          <span class="game-category">
            ${safeCategory}
          </span>

          <h3>${safeName}</h3>

          <p>${safeDescription}</p>

          <div class="game-footer">

            <span class="game-status">
              ${safeStatus}
            </span>

            <button
              class="play-btn"
              type="button"
              data-game-id="${safeId}"
            >
              View Game →
            </button>

          </div>

        </div>

      </article>
    `;
  }).join("");

  gameCount.textContent =
    String(filteredGames.length).padStart(2, "0") +
    " GAMES";

  emptyState.hidden = filteredGames.length !== 0;
}

/* =====================================
   BASIC HTML ESCAPING
===================================== */

function escapeHTML(value) {

  return String(value).replace(/[&<>"']/g, character => {

    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });
}

/* =====================================
   SEARCH GAMES
===================================== */

if (gameSearch) {
  gameSearch.addEventListener("input", renderGames);
}

/* =====================================
   CATEGORY FILTER
===================================== */

if (gameFilters) {

  gameFilters.addEventListener("click", event => {

    const button = event.target.closest("[data-filter]");

    if (!button) return;

    activeCategory = button.dataset.filter;

    gameFilters
      .querySelectorAll(".filter-btn")
      .forEach(filter => {
        filter.classList.remove("active");
      });

    button.classList.add("active");

    renderGames();
  });
}

/* =====================================
   GAME BUTTON ACTION
===================================== */

if (gamesGrid) {

  gamesGrid.addEventListener("click", event => {

    const button = event.target.closest("[data-game-id]");

    if (!button) return;

    const selectedGame = games.find(
      game => game.id === button.dataset.gameId
    );

    if (!selectedGame) return;

    if (!selectedGame.gameUrl) {
      alert(
        selectedGame.name +
        " is coming soon. Please check back later!"
      );
      return;
    }

    // Only open a configured HTTPS game address.
    try {
      const destination = new URL(selectedGame.gameUrl);

      if (destination.protocol !== "https:") {
        alert("Only secure HTTPS game links are allowed.");
        return;
      }

      window.open(
        destination.href,
        "_blank",
        "noopener,noreferrer"
      );

    } catch {
      alert("This game link is not available yet.");
    }
  });
}

/* =====================================
   MOBILE NAVIGATION
===================================== */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {

  menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );
  });

  navLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

      navLinks.classList.remove("open");

      menuToggle.setAttribute(
        "aria-expanded",
        "false"
      );

      menuToggle.setAttribute(
        "aria-label",
        "Open navigation"
      );
    });
  });

  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

      navLinks.classList.remove("open");

      menuToggle.setAttribute(
        "aria-expanded",
        "false"
      );
    }
  });
}

/* =====================================
   CATEGORY SHORTCUTS
===================================== */

document.querySelectorAll("[data-category]").forEach(card => {

  card.addEventListener("click", () => {

    const category = card.dataset.category;

    activeCategory = category;

    if (gameFilters) {

      gameFilters
        .querySelectorAll(".filter-btn")
        .forEach(button => {

          button.classList.toggle(
            "active",
            button.dataset.filter === category
          );
        });
    }

    renderGames();
  });
});

/* =====================================
   FOOTER CURRENT YEAR
===================================== */

const yearElement = document.getElementById("currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

/* =====================================
   INITIALIZE WEBSITE
===================================== */

renderGames();
