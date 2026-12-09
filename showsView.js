import { state } from "./state.js";

const showTemplate = document.getElementById("show-card");
const showContainer = document.getElementById("shows");
const showCount = document.getElementById("show-count");

function createShowCard(show, onShowClick) {
  const card = showTemplate.content.cloneNode(true);

  const nameButton = card.querySelector(".shows-name");
  nameButton.textContent = show.name;

  nameButton.addEventListener("click", function () {
    onShowClick(String(show.id));
  });

  const img = card.querySelector(".show-image");
  if (show.image) {
    img.src = show.image.medium;
    img.alt = show.name;
  } else {
    img.remove();
  }
  card.querySelector(".show-summary").innerHTML =
    show.summary ?? "No summary available.";

  card.querySelector(".show-status").textContent = `Status: ${show.status}`;

  card.querySelector(".show-runtime").textContent = show.runtime
    ? `Runtime: ${show.runtime} min`
    : "Runtime: unknown";

  card.querySelector(".show-ratings").textContent =
    `Rating: ${show.rating.average ?? "not rated"}`;

  card.querySelector(".show-genres").textContent =
    show.genres.length > 0
      ? `Genres: ${show.genres.join(", ")}`
      : "Genres: none listed";

  return card;
}

export function makePagesForShows(onShowClick) {
  showContainer.innerHTML = "";

  const term = state.showSearchTerm.toLowerCase();
  const filteredShows = state.allShows.filter(
    (show) =>
      show.name.toLowerCase().includes(term) ||
      (show.summary ?? "").toLowerCase().includes(term) ||
      show.genres.some((genres) => genres.toLowerCase().includes(term)),
  );

  showCount.textContent = `Showing ${filteredShows.length} of ${state.allShows.length} shows`;

  filteredShows.forEach((show) => {
    showContainer.appendChild(createShowCard(show, onShowClick));
  });
}