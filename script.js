// IMRAN GAMING ZONE
// Main Website JavaScript

const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");

// Mobile Navigation
menuBtn.addEventListener("click", () => {
  navMenu.classList.toggle("open");
});

// Close menu after navigation
navMenu.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
  });
});

// Game Search
const searchInput = document.getElementById("gameSearch");
const gameCards = document.querySelectorAll(".game-card");
const noResults = document.getElementById("noResults");

let activeCategory = "all";

function filterGames() {
  const searchText = searchInput.value.toLowerCase().trim();
  let visibleCount = 0;

  gameCards.forEach(card => {
    const name = card.dataset.name.toLowerCase();
    const category = card.dataset.category;

    const matchesSearch = name.includes(searchText);
    const matchesCategory =
      activeCategory === "all" ||
      category === activeCategory;

    const visible = matchesSearch && matchesCategory;

    card.style.display = visible ? "" : "none";

    if (visible) visibleCount++;
  });

  noResults.hidden = visibleCount !== 0;
}

searchInput.addEventListener("input", filterGames);

// Category Filter
const filterButtons = document.querySelectorAll(".filter");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(btn =>
      btn.classList.remove("active")
    );

    button.classList.add("active");
    activeCategory = button.dataset.filter;

    filterGames();
  });
});

// Game Launch System
document.querySelectorAll(".play-btn").forEach(button => {
  button.addEventListener("click", () => {
    const game = button.dataset.game;

    // Game pages will be connected here
    const gamePages = {
      racing: "games/racing.html",
      shooter: "games/shooter.html",
      snake: "games/snake.html"
    };

    if (gamePages[game]) {
      window.location.href = gamePages[game];
    }
  });
});

console.log("IMRAN GAMING ZONE loaded successfully!");
