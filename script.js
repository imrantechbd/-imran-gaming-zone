
// IMRAN GAMING ZONE

// Mobile Menu
const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");

if (menuBtn && navMenu) {
  menuBtn.addEventListener("click", () => {
    navMenu.classList.toggle("open");
  });

  navMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
    });
  });
}

// Game Search
const searchInput = document.getElementById("gameSearch");
const gameCards = document.querySelectorAll(".game-card");
const noResults = document.getElementById("noResults");

let activeCategory = "all";

function filterGames() {
  const searchText = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  let visibleCount = 0;

  gameCards.forEach(card => {
    const name = (card.dataset.name || "").toLowerCase();
    const category = card.dataset.category || "";

    const matchesSearch = name.includes(searchText);
    const matchesCategory =
      activeCategory === "all" ||
      category === activeCategory;

    const visible = matchesSearch && matchesCategory;

    card.style.display = visible ? "" : "none";

    if (visible) visibleCount++;
  });

  if (noResults) {
    noResults.hidden = visibleCount !== 0;
  }
}

if (searchInput) {
  searchInput.addEventListener("input", filterGames);
}

// Category Filters
const filterButtons = document.querySelectorAll(".filter");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    activeCategory = button.dataset.filter || "all";

    filterGames();
  });
});

// Game Launch
document.querySelectorAll(".play-btn").forEach(button => {
  button.addEventListener("click", () => {
    const game = button.dataset.game;

    const gamePages = {
      racing: "games/racing.html",
      shooter: "games/shooter.html",
      snake: "games/snake.html"
    };

    if (gamePages[game]) {
      window.location.href = gamePages[game];
    } else {
      alert("This game is coming soon! Stay tuned.");
    }
  });
});

console.log("IMRAN GAMING ZONE loaded successfully!");
