//You can edit ALL of the code here

const template = document.getElementById("tv-show-card");
const rootElem = document.getElementById("root");
const searchBox = document.getElementById("search");
const selectShow = document.getElementById("select-show");
const selectEpisode = document.getElementById("select-episode");
const message = document.getElementById("message");

const showTemplate = document.getElementById("show-card");
const showContainer = document.getElementById("shows");

const showsView = document.getElementById("shows-view");
const episodesView = document.getElementById("episodes-view");
const showTitle = document.getElementById("show-title");
const backLink = document.getElementById("back-to-shows");

const showSearchBox = document.getElementById("show-search");
const showCount = document.getElementById("show-count");

const state = {
  allShows: [],
  allEpisodes: [],
  searchTerm: "",
  showSearchTerm: "",
  episodeSource: "",
};

function setup() {
  message.textContent = "Loading shows, Please wait...";

  fetchShows()
    .then(function (shows) {
      function compare(a, b) {
        if (a.name.toUpperCase() < b.name.toUpperCase()) {
          return -1;
        }
        if (a.name.toUpperCase() > b.name.toUpperCase()) {
          return 1;
        }
        return 0;
      }
      shows.sort(compare);

      state.allShows = shows;
      makePagesForShows();

      message.textContent = "";

      selectShow.innerHTML = "<option value='shows'>Select a show</option>";

      shows.forEach((show) => {
        const option = document.createElement("option");
        option.value = show.id;
        option.textContent = show.name;
        selectShow.append(option);
      });
    })
    .catch(function () {
      message.textContent =
        "Sorry, we couldn't load the shows. Please try again later.";
    });

  showSelectListening();
  eventListening(state);
  backLink.addEventListener("click", function (event) {
    event.preventDefault();
    showShowsView();
  });

  showSearchBox.addEventListener("input", function (event) {
    state.showSearchTerm = event.target.value;
    makePagesForShows();
  });
}

const showSource = "https://api.tvmaze.com/shows";

function fetchShows() {
  return fetch(showSource).then(function (response) {
    if (!response.ok) {
      throw new Error("Failed to fetch shows");
    }
    return response.json();
  });
}

function fetchEpisodes() {
  return fetch(state.episodeSource).then(function (response) {
    if (!response.ok) {
      throw new Error("Failed to fetch episodes");
    }
    return response.json();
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

function createShowCard(show) {
  const card = showTemplate.content.cloneNode(true);

  const nameButton = card.querySelector(".shows-name");
  nameButton.textContent = show.name;

  nameButton.addEventListener("click", function () {
    loadEpisodesForShow(String(show.id));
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

function makePagesForShows() {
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
    showContainer.appendChild(createShowCard(show));
  });
}

function makePageForEpisodes(state) {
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

function eventListening(state) {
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

function showSelectListening() {
  selectShow.addEventListener("change", handleShowSelect);
}

function handleShowSelect(event) {
  loadEpisodesForShow(event.target.value);
}

function loadEpisodesForShow(showId) {
  const selectedShow = state.allShows.find(
    (show) => String(show.id) === showId,
  );

  if (!selectedShow) {
    showShowsView();
    return;
  }

  showEpisodesView(selectedShow);
  message.textContent = "Loading episodes, Please wait...";

  if (showId in localStorage) {
    state.allEpisodes = JSON.parse(localStorage.getItem(showId));
    handleEpisodes();
    return;
  }

  state.episodeSource = `https://api.tvmaze.com/shows/${showId}/episodes`;

  fetchEpisodes()
    .then(function (episodes) {
      state.allEpisodes = episodes;
      handleEpisodes();
      localStorage[showId] = JSON.stringify(state.allEpisodes);
    })
    .catch(function () {
      message.textContent =
        "Sorry, we couldn't load the episodes. Please try again later.";
    });
}

function showShowsView() {
  showsView.hidden = false;
  episodesView.hidden = true;
}

function showEpisodesView(show) {
  showsView.hidden = true;
  episodesView.hidden = false;
  showTitle.textContent = show.name;
  selectShow.value = String(show.id);
  window.scrollTo(0, 0);
}

function handleEpisodes() {
  document.getElementById("eps-num").textContent = state.allEpisodes.length;

  message.textContent = "";
  state.searchTerm = "";
  searchBox.value = "";

  makePageForEpisodes(state);
}

window.onload = setup;
