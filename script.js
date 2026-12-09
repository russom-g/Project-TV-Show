import { state } from "./state.js";
import { message, selectShow } from "./dom.js";
import { fetchShows, fetchEpisodes } from "./api.js";
import { makePagesForShows } from "./showsView.js";
import { eventListening, handleEpisodes } from "./episodesView.js";

const showsView = document.getElementById("shows-view");
const episodesView = document.getElementById("episodes-view");
const showTitle = document.getElementById("show-title");
const backLink = document.getElementById("back-to-shows");
const showSearchBox = document.getElementById("show-search");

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
      makePagesForShows(loadEpisodesForShow);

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
    makePagesForShows(loadEpisodesForShow);
  });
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

window.onload = setup;
