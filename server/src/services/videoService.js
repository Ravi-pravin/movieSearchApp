const TRAILER_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const trailerCache = new Map();

export const FREE_MOVIES = [
  {
    imdbID: 'tt0063350',
    Title: 'Night of the Living Dead',
    Year: '1968',
    Type: 'movie',
    Genre: 'Horror, Thriller',
    Runtime: '96 min',
    Director: 'George A. Romero',
    Plot: 'A ragtag group of Pennsylvanians barricade themselves in an old farmhouse to remain safe from a horde of flesh-eating ghouls that are ravaging the East Coast of the United States.',
    Poster: 'https://archive.org/services/img/Night.Of.The.Living.Dead_1080p',
    archiveId: 'Night.Of.The.Living.Dead_1080p',
    streamUrl: 'https://archive.org/download/Night.Of.The.Living.Dead_1080p/NightOfTheLivingDead.mp4',
    embedUrl: 'https://archive.org/embed/Night.Of.The.Living.Dead_1080p',
    license: 'Public Domain (Internet Archive)',
  },
  {
    imdbID: 'tt0032599',
    Title: 'His Girl Friday',
    Year: '1940',
    Type: 'movie',
    Genre: 'Comedy, Drama, Romance',
    Runtime: '92 min',
    Director: 'Howard Hawks',
    Plot: 'A newspaper editor uses every trick in the book to keep his ace reporter ex-wife from remarrying and leaving the paper.',
    Poster: 'https://archive.org/services/img/his_girl_friday',
    archiveId: 'his_girl_friday',
    streamUrl: 'https://archive.org/download/his_girl_friday/his_girl_friday.mp4',
    embedUrl: 'https://archive.org/embed/his_girl_friday',
    license: 'Public Domain (Internet Archive)',
  },
  {
    imdbID: 'tt0051744',
    Title: 'House on Haunted Hill',
    Year: '1959',
    Type: 'movie',
    Genre: 'Horror, Mystery',
    Runtime: '75 min',
    Director: 'William Castle',
    Plot: 'A millionaire offers ten thousand dollars to five people who agree to be locked in a large, spooky, rented house overnight with him and his wife.',
    Poster: 'https://archive.org/services/img/house_on_haunted_hill_ipod',
    archiveId: 'house_on_haunted_hill_ipod',
    streamUrl: 'https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill.mp4',
    embedUrl: 'https://archive.org/embed/house_on_haunted_hill_ipod',
    license: 'Public Domain (Internet Archive)',
  },
  {
    imdbID: 'tt0034928',
    Title: 'Jungle Book',
    Year: '1942',
    Type: 'movie',
    Genre: 'Adventure, Family',
    Runtime: '108 min',
    Director: 'Zoltan Korda',
    Plot: 'A boy raised by wolves in the Indian jungle tries to adapt to human village life while confronting the treacherous tiger Shere Khan.',
    Poster: 'https://archive.org/services/img/JungleBook',
    archiveId: 'JungleBook',
    streamUrl: 'https://archive.org/download/JungleBook/Jungle_Book.mp4',
    embedUrl: 'https://archive.org/embed/JungleBook',
    license: 'Public Domain (Internet Archive)',
  },
  {
    imdbID: 'tt1172203',
    Title: 'Sita Sings the Blues',
    Year: '2008',
    Type: 'movie',
    Genre: 'Animation, Musical, Romance',
    Runtime: '82 min',
    Director: 'Nina Paley',
    Plot: 'An acclaimed animated retelling of the ancient Indian epic Ramayana woven together with 1920s jazz vocals and modern romance.',
    Poster: 'https://archive.org/services/img/Sita_Sings_the_Blues',
    archiveId: 'Sita_Sings_the_Blues',
    streamUrl: 'https://archive.org/download/Sita_Sings_the_Blues/SITA_SINGS_MOVIE_ONLY.mp4',
    embedUrl: 'https://archive.org/embed/Sita_Sings_the_Blues',
    license: 'CC0 / Public Domain (Internet Archive)',
  },
  {
    imdbID: 'tt0017925',
    Title: 'The General',
    Year: '1926',
    Type: 'movie',
    Genre: 'Action, Adventure, Comedy',
    Runtime: '78 min',
    Director: 'Clyde Bruckman, Buster Keaton',
    Plot: 'When Union spies steal an engineer’s beloved locomotive, he pursues it single-handedly behind enemy lines in one of silent cinema’s greatest action comedies.',
    Poster: 'https://archive.org/services/img/The_General_Buster_Keaton',
    archiveId: 'The_General_Buster_Keaton',
    streamUrl: 'https://archive.org/download/The_General_Buster_Keaton/The_General.mp4',
    embedUrl: 'https://archive.org/embed/The_General_Buster_Keaton',
    license: 'Public Domain (Internet Archive)',
  },
  {
    imdbID: 'tt0055830',
    Title: 'Carnival of Souls',
    Year: '1962',
    Type: 'movie',
    Genre: 'Horror, Mystery',
    Runtime: '78 min',
    Director: 'Herk Harvey',
    Plot: 'After a traumatic car accident, a woman becomes drawn to a mysterious abandoned carnival pavilion as eerie visions blur the line between life and death.',
    Poster: 'https://archive.org/services/img/CarnivalofSouls',
    archiveId: 'CarnivalofSouls',
    streamUrl: 'https://archive.org/download/CarnivalofSouls/CarnivalOfSouls.mp4',
    embedUrl: 'https://archive.org/embed/CarnivalofSouls',
    license: 'Public Domain (Internet Archive)',
  },
  {
    imdbID: 'tt0013442',
    Title: 'Nosferatu',
    Year: '1922',
    Type: 'movie',
    Genre: 'Fantasy, Horror',
    Runtime: '93 min',
    Director: 'F.W. Murnau',
    Plot: 'Vampire Count Orlok expresses interest in a new residence and in real estate agent Hutter’s wife in this foundational silent horror masterpiece.',
    Poster: 'https://archive.org/services/img/Nosferatu_most_complete_version_93_mins.',
    archiveId: 'Nosferatu_most_complete_version_93_mins.',
    streamUrl: 'https://archive.org/download/Nosferatu_most_complete_version_93_mins./Nosferatu_1922_Symphony_of_Horror_512kb.mp4',
    embedUrl: 'https://archive.org/embed/Nosferatu_most_complete_version_93_mins.',
    license: 'Public Domain (Internet Archive)',
  },
];

export function getFreeStreamByImdbId(imdbID) {
  return FREE_MOVIES.find((m) => m.imdbID === imdbID) || null;
}

function getCachedTrailer(key) {
  const entry = trailerCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    trailerCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCachedTrailer(key, data) {
  if (trailerCache.size >= 300) {
    const oldestKey = trailerCache.keys().next().value;
    trailerCache.delete(oldestKey);
  }
  trailerCache.set(key, { data, expiresAt: Date.now() + TRAILER_CACHE_TTL_MS });
}

async function fetchFromKinoCheck(imdbID) {
  try {
    const res = await fetch(
      `https://api.kinocheck.com/movies?imdb_id=${encodeURIComponent(imdbID)}&language=en`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const video = data.trailer || (Array.isArray(data.videos) ? data.videos[0] : null);
    if (video?.youtube_video_id) {
      return {
        youtubeId: video.youtube_video_id,
        title: video.title || 'Official Trailer',
        source: 'kinocheck',
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchFromYouTubeSearch(title, year) {
  if (!title) return null;
  try {
    const query = `${title} ${year || ''} official trailer`.trim();
    const res = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: AbortSignal.timeout(4500),
      }
    );
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
    if (match?.[1]) {
      return {
        youtubeId: match[1],
        title: `${title} Official Trailer`,
        source: 'youtube',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchMovieTrailer(imdbID, title = '', year = '') {
  const cacheKey = `${imdbID}:${title}`;
  const cached = getCachedTrailer(cacheKey);
  if (cached) return cached;

  const searchQuery = encodeURIComponent(`${title || imdbID} ${year || ''} official trailer`.trim());
  const searchUrl = `https://www.youtube.com/results?search_query=${searchQuery}`;

  let found = await fetchFromKinoCheck(imdbID);
  if (!found && title) {
    found = await fetchFromYouTubeSearch(title, year);
  }

  const result = found
    ? {
        ...found,
        embedUrl: `https://www.youtube-nocookie.com/embed/${found.youtubeId}?autoplay=1&rel=0`,
        watchUrl: `https://www.youtube.com/watch?v=${found.youtubeId}`,
        searchUrl,
      }
    : {
        youtubeId: null,
        title: `${title || 'Movie'} Trailer`,
        source: null,
        embedUrl: null,
        watchUrl: null,
        searchUrl,
      };

  setCachedTrailer(cacheKey, result);
  return result;
}
