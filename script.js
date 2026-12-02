
// IMRAN GAMING ZONE - PREMIUM V2

// MOBILE NAVIGATION
const menuBtn = document.getElementById("menuBtn");
const navMenu = document.getElementById("navMenu");

if (menuBtn && navMenu) {
  menuBtn.addEventListener("click", () => {
    const opened = navMenu.classList.toggle("open");
    menuBtn.textContent = opened ? "✕" : "☰";
  });

  navMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      menuBtn.textContent = "☰";
    });
  });
}

// SEARCH AND CATEGORY FILTER
const searchInput = document.getElementById("gameSearch");
const cards = document.querySelectorAll(".game-card");
const filters = document.querySelectorAll(".filter");
const noResults = document.getElementById("noResults");

let activeCategory = "all";

function filterGames() {
  const search = searchInput.value.toLowerCase().trim();
  let count = 0;

  cards.forEach(card => {
    const name = (card.dataset.name || "").toLowerCase();
    const category = card.dataset.category || "";

    const searchMatch = name.includes(search);
    const categoryMatch =
      activeCategory === "all" ||
      category === activeCategory;

    const show = searchMatch && categoryMatch;

    card.style.display = show ? "" : "none";

    if (show) count++;
  });

  noResults.hidden = count !== 0;
}

searchInput.addEventListener("input", filterGames);

filters.forEach(button => {
  button.addEventListener("click", () => {
    filters.forEach(item => item.classList.remove("active"));

    button.classList.add("active");
    activeCategory = button.dataset.filter || "all";

    filterGames();
  });
});

// COMING SOON BUTTONS
document.querySelectorAll(".coming-btn").forEach(button => {
  button.addEventListener("click", () => {
    alert("This game is coming soon! Stay tuned.");
  });
});

// FEATURED POOL GAME
document.querySelectorAll('a[href="games/pool8.html"]').forEach(link => {
  link.addEventListener("click", event => {
    // Keep normal navigation to the game page.
  });
});

// INITIALIZE
filterGames();

console.log("IMRAN GAMING ZONE V2 READY!");
