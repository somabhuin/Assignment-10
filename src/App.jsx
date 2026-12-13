
import { useEffect, useState } from "react";
import "./App.css";

const API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const BASE_URL = "https://www.omdbapi.com/";

function App() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    return JSON.parse(localStorage.getItem("movieFavorites") || "[]");
  });
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [activeTab, setActiveTab] = useState("search");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("movieFavorites", JSON.stringify(favorites));
  }, [favorites]);

  async function searchMovies(searchTerm = query, currentPage = 1) {
    if (!searchTerm.trim()) {
      setError("Please enter a movie title.");
      return;
    }

    if (!API_KEY) {
      setError("OMDb API key is missing. Check your .env file.");
      return;
    }

    setLoading(true);
    setError("");
    setMovies([]);
    setPage(currentPage);

    try {
      const response = await fetch(
        `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(searchTerm)}&type=movie&page=${currentPage}`
      );
      const data = await response.json();

      if (data.Response === "True") {
        setMovies(data.Search || []);
        setTotalResults(Number(data.totalResults));
      } else {
        setError(data.Error || "No movies found.");
        setTotalResults(0);
      }
    } catch {
      setError("Unable to connect to the movie service. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function showDetails(imdbID) {
    setSelectedMovie(null);
    setDetailsLoading(true);

    try {
      const response = await fetch(
        `${BASE_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`
      );
      const data = await response.json();

      if (data.Response === "True") {
        setSelectedMovie(data);
      } else {
        setError(data.Error || "Unable to load movie details.");
      }
    } catch {
      setError("Unable to load movie details.");
    } finally {
      setDetailsLoading(false);
    }
  }

  function toggleFavorite(movie) {
    setFavorites((current) => {
      const exists = current.some((item) => item.imdbID === movie.imdbID);

      return exists
        ? current.filter((item) => item.imdbID !== movie.imdbID)
        : [...current, movie];
    });
  }

  function isFavorite(id) {
    return favorites.some((movie) => movie.imdbID === id);
  }

  const displayedMovies =
    activeTab === "favorites" ? favorites : movies;

  const totalPages = Math.ceil(totalResults / 10);

  function handleSubmit(event) {
    event.preventDefault();
    setActiveTab("search");
    searchMovies(query, 1);
  }

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#">
          <span className="brand-icon">▶</span>
          Cine<span>Scope</span>
        </a>

        <nav>
          <button
            className={activeTab === "search" ? "nav-link active" : "nav-link"}
            onClick={() => setActiveTab("search")}
          >
            Discover
          </button>

          <button
            className={activeTab === "favorites" ? "nav-link active" : "nav-link"}
            onClick={() => setActiveTab("favorites")}
          >
            My Favorites <span className="favorite-count">{favorites.length}</span>
          </button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">YOUR PERSONAL MOVIE GUIDE</span>
            <h1>
              Find your next
              <br />
              <span>favorite movie.</span>
            </h1>
            <p>
              Explore movies, discover stories, and keep your
              favorite films all in one place.
            </p>

            <form className="search-form" onSubmit={handleSubmit}>
              <span className="search-icon">⌕</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies by title..."
              />
              <button type="submit" disabled={loading}>
                {loading ? "Searching..." : "Search"}
              </button>
            </form>
          </div>
          <div className="hero-decoration">CINEMA</div>
        </section>

        <section className="movie-section">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                {activeTab === "favorites" ? "YOUR COLLECTION" : "EXPLORE"}
              </span>
              <h2>
                {activeTab === "favorites" ? "My Favorites" : "Discover Movies"}
              </h2>
            </div>
            <span className="result-count">
              {activeTab === "favorites"
                ? `${favorites.length} saved`
                : `${totalResults} results`}
            </span>
          </div>

          {loading && (
            <div className="status-message">
              <div className="spinner" />
              <p>Finding great movies...</p>
            </div>
          )}

          {!loading && error && (
            <div className="status-message error-message">{error}</div>
          )}

          {!loading && !error && displayedMovies.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">🎬</div>
              <h3>
                {activeTab === "favorites"
                  ? "No favorites yet"
                  : "Ready for a movie night?"}
              </h3>
              <p>
                {activeTab === "favorites"
                  ? "Save movies you love and find them here."
                  : "Search for a movie to explore its details."}
              </p>
            </div>
          )}

          {!loading && displayedMovies.length > 0 && (
            <div className="movie-grid">
              {displayedMovies.map((movie) => (
                <article className="movie-card" key={movie.imdbID}>
                  <div
                    className="poster-wrapper"
                    onClick={() => showDetails(movie.imdbID)}
                  >
                    {movie.Poster && movie.Poster !== "N/A" ? (
                      <img src={movie.Poster} alt={movie.Title} />
                    ) : (
                      <div className="poster-placeholder">🎞️</div>
                    )}
                    <span className="poster-overlay">View Details ↗</span>
                  </div>

                  <div className="movie-info">
                    <div className="movie-meta">
                      <span>{movie.Year}</span>
                      <span>FILM</span>
                    </div>
                    <h3>{movie.Title}</h3>

                    <div className="card-actions">
                      <button
                        className="details-btn"
                        onClick={() => showDetails(movie.imdbID)}
                      >
                        Details
                      </button>
                      <button
                        className={isFavorite(movie.imdbID) ? "heart-btn saved" : "heart-btn"}
                        onClick={() => toggleFavorite(movie)}
                        aria-label="Toggle favorite"
                      >
                        {isFavorite(movie.imdbID) ? "♥" : "♡"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {activeTab === "search" && totalPages > 1 && !loading && (
            <div className="pagination">
              <button
                disabled={page === 1}
                onClick={() => searchMovies(query, page - 1)}
              >
                ← Previous
              </button>
              <span>
                Page <strong>{page}</strong> of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => searchMovies(query, page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </section>
      </main>

      <footer>
        <div className="brand">Cine<span>Scope</span></div>
        <p>Discover stories. Celebrate cinema.</p>
        <small>Movie information powered by OMDb API.</small>
      </footer>

      {(detailsLoading || selectedMovie) && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setSelectedMovie(null);
            setDetailsLoading(false);
          }}
        >
          <div className="details-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="close-modal"
              onClick={() => {
                setSelectedMovie(null);
                setDetailsLoading(false);
              }}
            >
              ×
            </button>

            {detailsLoading && (
              <div className="status-message">
                <div className="spinner" />
                Loading movie details...
              </div>
            )}

            {selectedMovie && (
              <div className="details-content">
                <div className="details-poster">
                  {selectedMovie.Poster !== "N/A" ? (
                    <img src={selectedMovie.Poster} alt={selectedMovie.Title} />
                  ) : (
                    <div className="poster-placeholder">🎞️</div>
                  )}
                </div>

                <div className="details-info">
                  <span className="eyebrow">MOVIE DETAILS</span>
                  <h2>{selectedMovie.Title}</h2>
                  <p className="details-meta">
                    {selectedMovie.Year} · {selectedMovie.Runtime} · {selectedMovie.Rated}
                  </p>

                  <div className="rating-box">
                    <span>⭐</span>
                    <strong>{selectedMovie.imdbRating || "N/A"}</strong>
                    <small>/ 10 IMDb</small>
                  </div>

                  <p><strong>Genre:</strong> {selectedMovie.Genre}</p>
                  <p><strong>Director:</strong> {selectedMovie.Director}</p>
                  <p><strong>Actors:</strong> {selectedMovie.Actors}</p>
                  <p><strong>Released:</strong> {selectedMovie.Released}</p>
                  <p><strong>Plot:</strong> {selectedMovie.Plot}</p>

                  <div className="ratings-list">
                    {selectedMovie.Ratings?.map((rating) => (
                      <span key={rating.Source}>
                        {rating.Source}: <strong>{rating.Value}</strong>
                      </span>
                    ))}
                  </div>

                  <button
                    className="favorite-modal-btn"
                    onClick={() => toggleFavorite(selectedMovie)}
                  >
                    {isFavorite(selectedMovie.imdbID)
                      ? "♥ Remove from Favorites"
                      : "♡ Add to Favorites"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
