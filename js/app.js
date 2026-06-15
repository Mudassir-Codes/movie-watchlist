// ── Config ──────────────────────────────────────────────
const API_KEY = '538132a6';
const API_URL = 'https://www.omdbapi.com/';

// ── State ────────────────────────────────────────────────
// Load watchlist from localStorage so it persists between visits
let watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');

// ── DOM References ───────────────────────────────────────
const searchInput   = document.getElementById('searchInput');
const searchBtn     = document.getElementById('searchBtn');
const searchResults = document.getElementById('searchResults');
const watchlistEl   = document.getElementById('watchlist');
const emptyMsg      = document.getElementById('emptyMsg');

// ── Search ───────────────────────────────────────────────
async function searchMovies() {
  const query = searchInput.value.trim();
  if (!query) return;

  searchResults.innerHTML = '<p class="status-msg">Searching...</p>';

  try {
    const res  = await fetch(`${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&type=movie`);
    const data = await res.json();

    if (data.Response === 'False') {
      searchResults.innerHTML = `<p class="status-msg">No results for "${query}"</p>`;
      return;
    }

    renderSearchResults(data.Search);
  } catch (err) {
    searchResults.innerHTML = '<p class="status-msg">Something went wrong. Check your internet connection.</p>';
  }
}

// ── Render search results ────────────────────────────────
function renderSearchResults(movies) {
  searchResults.innerHTML = '';
  movies.forEach(movie => {
    const alreadySaved = watchlist.some(m => m.imdbID === movie.imdbID);
    const card = createCard(movie, alreadySaved ? 'in-list' : 'search');
    searchResults.appendChild(card);
  });
}

// ── Render watchlist ─────────────────────────────────────
function renderWatchlist() {
  watchlistEl.innerHTML = '';
  emptyMsg.style.display = watchlist.length === 0 ? 'block' : 'none';

  watchlist.forEach(movie => {
    const card = createCard(movie, 'watchlist');
    watchlistEl.appendChild(card);
  });
}

// ── Create a movie card ──────────────────────────────────
function createCard(movie, mode) {
  const card = document.createElement('div');
  card.className = 'movie-card';

  // Poster
  const posterHTML = movie.Poster && movie.Poster !== 'N/A'
    ? `<img src="${movie.Poster}" alt="${movie.Title} poster" loading="lazy" />`
    : `<div class="no-poster">🎬</div>`;

  card.innerHTML = `
    ${posterHTML}
    <div class="card-info">
      <h3>${movie.Title}</h3>
      <span class="year">${movie.Year}</span>
    </div>
    <div class="card-actions"></div>
  `;

  const actions = card.querySelector('.card-actions');

  if (mode === 'search') {
    // Add to watchlist button
    const addBtn = document.createElement('button');
    addBtn.className = 'btn btn-add';
    addBtn.textContent = '+ Add to Watchlist';
    addBtn.onclick = () => {
      addToWatchlist(movie);
      addBtn.textContent = '✓ Added!';
      addBtn.disabled = true;
      renderWatchlist();
    };
    actions.appendChild(addBtn);

  } else if (mode === 'in-list') {
    const addBtn = document.createElement('button');
    addBtn.className = 'btn btn-add';
    addBtn.textContent = '✓ Already in List';
    addBtn.disabled = true;
    actions.appendChild(addBtn);

  } else if (mode === 'watchlist') {
    // Watched toggle
    const watchedBtn = document.createElement('button');
    watchedBtn.className = `btn btn-watched-toggle ${movie.watched ? 'done' : ''}`;
    watchedBtn.textContent = movie.watched ? '✓ Watched' : 'Mark as Watched';
    watchedBtn.onclick = () => {
      toggleWatched(movie.imdbID);
    };
    actions.appendChild(watchedBtn);

    // Remove button
    const removeBtn = document.createElement('button');
    removeBtn.className = 'btn btn-remove';
    removeBtn.textContent = 'Remove';
    removeBtn.onclick = () => {
      removeFromWatchlist(movie.imdbID);
    };
    actions.appendChild(removeBtn);
  }

  return card;
}

// ── Watchlist actions ────────────────────────────────────
function addToWatchlist(movie) {
  if (watchlist.some(m => m.imdbID === movie.imdbID)) return;
  watchlist.push({ ...movie, watched: false });
  saveWatchlist();
}

function removeFromWatchlist(id) {
  watchlist = watchlist.filter(m => m.imdbID !== id);
  saveWatchlist();
  renderWatchlist();
  // Re-render search results to update buttons
  if (searchResults.children.length > 0) {
    const currentMovies = Array.from(searchResults.querySelectorAll('.movie-card')).map(card => {
      return { Title: card.querySelector('h3').textContent, Year: card.querySelector('.year').textContent };
    });
    searchMovies();
  }
}

function toggleWatched(id) {
  watchlist = watchlist.map(m =>
    m.imdbID === id ? { ...m, watched: !m.watched } : m
  );
  saveWatchlist();
  renderWatchlist();
}

function saveWatchlist() {
  localStorage.setItem('watchlist', JSON.stringify(watchlist));
}

// ── Event Listeners ──────────────────────────────────────
searchBtn.addEventListener('click', searchMovies);

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchMovies();
});

// ── Init ─────────────────────────────────────────────────
renderWatchlist();
