import { state } from "./state.js";

const showSource = "https://api.tvmaze.com/shows";

export function fetchShows() {
  return fetch(showSource).then(function (response) {
    if (!response.ok) {
      throw new Error("Failed to fetch shows");
    }
    return response.json();
  });
}

export function fetchEpisodes() {
  return fetch(state.episodeSource).then(function (response) {
    if (!response.ok) {
      throw new Error("Failed to fetch episodes");
    }
    return response.json();
  });
}
