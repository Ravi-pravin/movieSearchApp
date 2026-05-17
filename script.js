const apiKey = "16343090";

/* DOM ELEMENTS */
const movieGrid = document.getElementById("movieGrid");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const loader = document.getElementById("loader");

/* DATA */
const trendingKeywords = ["Batman","Spiderman","Avengers","Inception","Harry Potter"];
const fallbackImg = "https://via.placeholder.com/300x450?text=No+Image";

/* CREATE MOVIE CARD */
function createMovieCard(movie, container){
    const img = movie.Poster !== "N/A" ? movie.Poster : fallbackImg;

    const card = document.createElement("div");
    card.classList.add("movieCard");

    card.innerHTML = `
        <img src="${img}" alt="${movie.Title}" />
        <h3>${movie.Title}</h3>
        <p>${movie.Year}</p>
    `;

    card.addEventListener("click", () => showModal(movie.imdbID));

    container.appendChild(card);
}

/* FETCH MOVIES */
async function fetchMovies(keyword){
    try {
        const res = await fetch(`https://www.omdbapi.com/?s=${keyword}&apikey=${apiKey}`);
        const data = await res.json();

        if(data.Response === "False") return [];
        return data.Search || [];

    } catch (err) {
        console.error("Fetch error:", err);
        return [];
    }
}

/* LOAD DEFAULT MOVIES */
async function loadMovies(){
    if(loader) loader.style.display = "block";

    movieGrid.innerHTML = "";

    const movieSet = new Set();

    for(let kw of trendingKeywords){
        const movies = await fetchMovies(kw);

        movies.forEach(movie => {
            if(!movieSet.has(movie.imdbID)){
                movieSet.add(movie.imdbID);
                createMovieCard(movie, movieGrid);
            }
        });
    }

    if(loader) loader.style.display = "none";
}

/* SHOW MOVIE DETAILS */
async function showModal(id){
    document.querySelectorAll(".modal").forEach(m => m.remove());

    const res = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${apiKey}&plot=full`);
    const movie = await res.json();

    const img = movie.Poster !== "N/A" ? movie.Poster : fallbackImg;

    const modal = document.createElement("div");
    modal.classList.add("modal");

    modal.innerHTML = `
    <div class="modalContent">
        <span class="close">&times;</span>
        <img src="${img}" />
        <h2>${movie.Title}</h2>

        <p><strong>Year:</strong> ${movie.Year}</p>
        <p><strong>Genre:</strong> ${movie.Genre}</p>
        <p><strong>Director:</strong> ${movie.Director}</p>
        <p><strong>Actors:</strong> ${movie.Actors}</p>
        <p><strong>IMDB:</strong> ${movie.imdbRating}</p>

        <p><strong>Plot:</strong> ${movie.Plot}</p>
    </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".close").onclick = () => modal.remove();

    modal.onclick = (e) => {
        if(e.target === modal) modal.remove();
    };
}

/* SEARCH FUNCTION */
async function handleSearch(){
    const query = searchInput.value.trim();

    if(!query){
        movieGrid.innerHTML = "<p style='text-align:center;'>Please enter a movie name</p>";
        return;
    }

    if(loader) loader.style.display = "block";

    movieGrid.innerHTML = "";

    const movies = await fetchMovies(query);

    if(loader) loader.style.display = "none";

    if(movies.length){
        movies.forEach(movie => createMovieCard(movie, movieGrid));
    } else {
        movieGrid.innerHTML = "<p style='text-align:center;'>No movies found</p>";
    }
}

/* EVENTS */
searchInput.addEventListener("keyup", (e) => {
    if(e.key === "Enter"){
        handleSearch();
    }
});

searchBtn?.addEventListener("click", handleSearch);

/* RESET WHEN INPUT CLEARED */
searchInput.addEventListener("input", () => {
    if(searchInput.value.trim() === ""){
        loadMovies();
    }
});

/* INIT */
document.addEventListener("DOMContentLoaded", () => {
    loadMovies();
});