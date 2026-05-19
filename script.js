// =========================
// 🎬 API KEY
// =========================
const apiKey = "16343090";

// =========================
// 🎯 DOM ELEMENTS
// =========================
const movieGrid = document.getElementById("movieGrid");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const loader = document.getElementById("loader");

// Navbar elements
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");
const closeMenu = document.getElementById("closeMenu");

const moviesLinkDesktop = document.getElementById("moviesLinkDesktop");
const moviesLinkMobile = document.getElementById("moviesLinkMobile");

// =========================
// 🎬 TRENDING DATA
// =========================
const trendingKeywords = [
  "Batman",
  "Spiderman",
  "Avengers",
  "Inception",
  "Harry Potter"
];

const fallbackImg =
  "https://via.placeholder.com/300x450?text=No+Image";

// =========================
// 🎞 CREATE MOVIE CARD
// =========================
function createMovieCard(movie) {
  const img = movie.Poster !== "N/A" ? movie.Poster : fallbackImg;

  const card = document.createElement("div");
  card.classList.add("movieCard");

  card.innerHTML = `
    <img src="${img}" alt="${movie.Title}">
    <h3>${movie.Title}</h3>
    <p>${movie.Year}</p>
  `;

  card.addEventListener("click", () => showModal(movie.imdbID));

  movieGrid.appendChild(card);
}

// =========================
// 🌐 FETCH MOVIES
// =========================
async function fetchMovies(keyword) {
  try {
    const res = await fetch(
      `https://www.omdbapi.com/?s=${keyword}&apikey=${apiKey}`
    );

    const data = await res.json();

    if (data.Response === "False") return [];

    return data.Search;
  } catch (err) {
    console.log(err);
    return [];
  }
}

// =========================
// 🎬 LOAD DEFAULT MOVIES
// =========================
async function loadMovies() {
  loader.style.display = "block";
  movieGrid.innerHTML = "";

  const movieSet = new Set();

  for (let keyword of trendingKeywords) {
    const movies = await fetchMovies(keyword);

    movies.forEach((movie) => {
      if (!movieSet.has(movie.imdbID)) {
        movieSet.add(movie.imdbID);
        createMovieCard(movie);
      }
    });
  }

  loader.style.display = "none";
}

// =========================
// 🔍 SEARCH MOVIES
// =========================
async function handleSearch() {
  const query = searchInput.value.trim();

  if (!query) {
    movieGrid.innerHTML =
      "<p style='text-align:center;'>Please enter movie name</p>";
    return;
  }

  // scroll to movies section
  document.getElementById("movieSection").scrollIntoView({
    behavior: "smooth"
  });

  loader.style.display = "block";
  movieGrid.innerHTML = "";

  const movies = await fetchMovies(query);

  loader.style.display = "none";

  if (movies.length > 0) {
    movies.forEach((movie) => createMovieCard(movie));
  } else {
    movieGrid.innerHTML =
      "<p style='text-align:center;'>No movies found</p>";
  }
}

// =========================
// 🎭 MOVIE MODAL
// =========================
async function showModal(id) {
  const res = await fetch(
    `https://www.omdbapi.com/?i=${id}&apikey=${apiKey}&plot=full`
  );

  const movie = await res.json();

  const modal = document.createElement("div");
  modal.classList.add("modal");

  modal.innerHTML = `
    <div class="modalContent">
      <span class="close">&times;</span>
      <img src="${movie.Poster}" />
      <h2>${movie.Title}</h2>
      <p><b>Year:</b> ${movie.Year}</p>
      <p><b>Genre:</b> ${movie.Genre}</p>
      <p><b>Director:</b> ${movie.Director}</p>
      <p><b>Actors:</b> ${movie.Actors}</p>
      <p><b>IMDB:</b> ${movie.imdbRating}</p>
      <p><b>Plot:</b> ${movie.Plot}</p>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector(".close").onclick = () => modal.remove();

  modal.onclick = (e) => {
    if (e.target === modal) modal.remove();
  };
}

// =========================
// 📱 MOBILE MENU
// =========================

// open menu
menuToggle?.addEventListener("click", () => {
  mobileMenu.classList.add("active");
});

// close menu
closeMenu?.addEventListener("click", () => {
  mobileMenu.classList.remove("active");
});

// =========================
// 🔗 NAV SCROLL FUNCTION
// =========================
function scrollToMovies() {
  document.getElementById("movieSection").scrollIntoView({
    behavior: "smooth"
  });
}

// desktop nav click
moviesLinkDesktop?.addEventListener("click", (e) => {
  e.preventDefault();
  scrollToMovies();
});

// mobile nav click
moviesLinkMobile?.addEventListener("click", (e) => {
  e.preventDefault();
  mobileMenu.classList.remove("active");
  scrollToMovies();
});

// =========================
// 🔘 SEARCH EVENTS
// =========================
searchBtn?.addEventListener("click", handleSearch);

searchInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") handleSearch();
});

searchInput.addEventListener("input", () => {
  if (searchInput.value.trim() === "") {
    loadMovies();
  }
});

// =========================
// 🚀 INIT
// =========================
window.onload = loadMovies;