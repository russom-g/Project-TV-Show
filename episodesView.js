import { state } from "./state.js";
import { message } from "./dom.js";
import { createEpisodeCode } from "./utils.js";

const template = document.getElementById("tv-show-card");
const rootElem = document.getElementById("root");
const searchBox = document.getElementById("search");
const selectEpisode = document.getElementById("select-episode");

function createEpisodeCard(episode) {
  const card = template.content.cloneNode(true);
  const episodeCode = createEpisodeCode(episode);

  card.querySelector("section").id = episodeCode;

  card.querySelector("h3").textContent = `${episode.name} – ${episodeCode}`;
  card.querySelector("p").innerHTML =
    episode.summary ?? "No summary available.";

  const img = card.querySelector("img");
  if (episode.image) {
    img.src = episode.image.medium;
    img.alt = episode.name;
  } else {
    img.remove();
  }

  const link = card.querySelector("a");
  link.href = episode.url;
  link.textContent = "View on TVMaze";
  link.target = "_blank";

  return card;
}

export function makePageForEpisodes(state) {
  rootElem.innerHTML = "";
  selectEpisode.innerHTML =
    "<option value='all-episodes'>All Episodes</option>";

  const term = state.searchTerm.toLowerCase();
  const filteredEpisodes = state.allEpisodes.filter(
    (episode) =>
      episode.name.toLowerCase().includes(term) ||
      (episode.summary ?? "").toLowerCase().includes(term),
  );

  document.getElementById("displayed-eps-num").textContent =
    filteredEpisodes.length;

  filteredEpisodes.forEach((episode) => {
    rootElem.appendChild(createEpisodeCard(episode));
    selectEpisode.innerHTML += `<option value="${createEpisodeCode(episode)}">${createEpisodeCode(episode)} - ${episode.name}</option>`;
  });
}

export function eventListening(state) {
  searchBox.addEventListener("input", handleSearchInput);
  selectEpisode.addEventListener("change", handleSelect);
  function handleSearchInput(event) {
    state.searchTerm = event.target.value;
    makePageForEpisodes(state);
  }

  function handleSelect(event) {
    const target = document.getElementById(event.target.value);
    if (target) {
      target.scrollIntoView();
    }
  }
}

export function handleEpisodes() {
  document.getElementById("eps-num").textContent = state.allEpisodes.length;

  message.textContent = "";
  state.searchTerm = "";
  searchBox.value = "";

  makePageForEpisodes(state);
}
