// window.addEventListener("load", () => {

//   const carousel = document.querySelector(".carousel-container .carousel");

//   if (!carousel) return;

//   carousel.innerHTML += carousel.innerHTML;

//   let scrollSpeed = 1;

//   function scrollCarousel() {
//     carousel.scrollLeft += scrollSpeed;

//     if (carousel.scrollLeft >= carousel.scrollWidth / 2) {
//       carousel.scrollLeft = 0;
//     }
//   }

//   let interval = setInterval(scrollCarousel, 20);

//   carousel.addEventListener("mouseenter", () => {
//     clearInterval(interval);
//   });

//   carousel.addEventListener("mouseleave", () => {
//     interval = setInterval(scrollCarousel, 20);
//   });

// });


// Carousel scroll
window.addEventListener("load", () => {
  const carousel = document.querySelector(".carousel-container .carousel");
  if (!carousel) return;

  carousel.innerHTML += carousel.innerHTML; // Duplicate cards for infinite scroll
  let scrollSpeed = 1;

  function scrollCarousel(){
    carousel.scrollLeft += scrollSpeed;
    if(carousel.scrollLeft >= carousel.scrollWidth / 2){
      carousel.scrollLeft = 0;
    }
  }

  let interval = setInterval(scrollCarousel, 20);

  carousel.addEventListener("mouseenter", () => clearInterval(interval));
  carousel.addEventListener("mouseleave", () => interval = setInterval(scrollCarousel, 20));
});

// OMDb Fetch API for movies
const apiKey = "YOUR_OMDB_API_KEY"; // Replace with your OMDb API key
const movieGrid = document.getElementById("movieGrid");
const movieKeywords = ["Batman","Spiderman","Avengers","Inception","Harry Potter"];

async function fetchMovies(keyword){
  const url = `https://www.omdbapi.com/?s=${keyword}&apikey=${apiKey}`;
  const res = await fetch(url);
  const data = await res.json();
  return data.Search || [];
}

async function displayMovies(){
  movieGrid.innerHTML = "";

  for(let keyword of movieKeywords){
    const movies = await fetchMovies(keyword);
    movies.forEach(movie => {
      if(movie.Poster !== "N/A"){
        const card = document.createElement("div");
        card.classList.add("movieCard");
        card.innerHTML = `
          <img src="${movie.Poster}" alt="${movie.Title}" />
          <h3>${movie.Title}</h3>
          <p>${movie.Year}</p>
        `;
        movieGrid.appendChild(card);
      }
    });
  }
}

// Load movies on page
displayMovies();