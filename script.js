//You can edit ALL of the code here

const template = document.getElementById("tv-show-card");
const rootElem = document.getElementById("root");
const searchBox = document.getElementById("search");
const selectElem = document.getElementById("select");
const episodesSource = "https://api.tvmaze.com/shows/82/episodes";

const state = {
  allEpisodes: [],
  searchTerm: "",
};

function setup() {
  const message = document.getElementById("message");

  message.textContent = "Loading episodes, Please wait...";

  fetchEpisodes()
    .then(function (episodes) {
      state.allEpisodes = episodes;

      document.getElementById("eps-num").textContent = state.allEpisodes.length;

      message.textContent = "";

      makePageForEpisodes(state);
      eventListening(state);
    })
    .catch(function (error) {
      console.error(error);
      message.textContent =
        "Sorry, we couldn't load the episodes. Please try again later.";
    });
}

function fetchEpisodes() {
  const cached = sessionStorage.getItem(episodesSource);

  if (cached) {
    try {
      return Promise.resolve(JSON.parse(cached));
    } catch {
      sessionStorage.removeItem(episodesSource);
    }
  }
  return fetch(episodesSource)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch episodes");
      }
      return response.json();
    })
    .then((episodes) => {
      if (!Array.isArray(episodes)) {
        throw new Error("Invalid episodes data");
      }

      sessionStorage.setItem(episodesSource, JSON.stringify(episodes));
      return episodes;
    });
}

function createEpisodeCode(episode) {
  return `S${String(episode.season).padStart(2, "0")}E${String(episode.number).padStart(2, "0")}`;
}

function createEpisodeCard(episode) {
  const card = template.content.cloneNode(true);
  const episodeCode = createEpisodeCode(episode);

  card.querySelector("section").id = episodeCode;

  card.querySelector("h3").textContent = `${episode.name} – ${episodeCode}`;
  card.querySelector("p").innerHTML = episode.summary;

  const img = card.querySelector("img");
  img.src = episode.image.medium;
  img.alt = episode.name;

  const link = card.querySelector("a");
  link.href = episode.url;
  link.textContent = "View on TVMaze";
  link.target = "_blank";

  return card;
}

function makePageForEpisodes(state) {
  rootElem.innerHTML = "";
  selectElem.innerHTML = "<option value='all-episodes'>All Episodes</option>";

  const term = state.searchTerm.toLowerCase();
  const filteredEpisodes = state.allEpisodes.filter(
    (episode) =>
      episode.name.toLowerCase().includes(term) ||
      episode.summary.toLowerCase().includes(term),
  );

  document.getElementById("displayed-eps-num").textContent =
    filteredEpisodes.length;

  filteredEpisodes.forEach((episode) => {
    rootElem.appendChild(createEpisodeCard(episode));
    const option = document.createElement("option");
    option.value = createEpisodeCode(episode);
    option.textContent = `${createEpisodeCode(episode)} - ${episode.name}`;
    selectElem.appendChild(option);
  });
}

function eventListening(state) {
  searchBox.addEventListener("input", handleSearchInput);
  selectElem.addEventListener("change", handleSelect);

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

window.onload = setup;
