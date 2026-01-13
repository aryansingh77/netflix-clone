import React, { useState, useEffect, useMemo } from 'react';
import './MovieExplorer.css';

// ------------------ MovieCard Component ------------------
export const MovieCard = ({ movie, onWatchLaterToggle, isWatchLater }) => {
  return (
    <div className="movie-card">
      <img src={movie.poster} alt={movie.title} className="movie-poster" />
      <div className="movie-info">
        <h5>{movie.title}</h5>
        <p>{movie.genre}</p>
        <button className="btn-watchlater" onClick={() => onWatchLaterToggle(movie)}>
          {isWatchLater ? 'Remove from Watch Later' : 'Add to Watch Later'}
        </button>
      </div>
    </div>
  );
};

// ------------------ SearchBar Component ------------------
export const SearchBar = ({ searchTerm, setSearchTerm }) => {
  return (
    <input
      type="text"
      placeholder="Search movies..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      className="search-bar"
    />
  );
};

// ------------------ GenreFilter Component ------------------
export const GenreFilter = ({ genres, selectedGenre, setSelectedGenre }) => {
  return (
    <div className="genre-filter">
      {['All', ...genres].map((genre) => (
        <button
          key={genre}
          className={`genre-btn ${selectedGenre === genre ? 'active' : ''}`}
          onClick={() => setSelectedGenre(genre)}
        >
          {genre}
        </button>
      ))}
    </div>
  );
};

// ------------------ WatchLater Component ------------------
export const WatchLater = ({ watchLater, onRemove }) => {
  return (
    <div className="watch-later">
      <h3>Watch Later</h3>
      {watchLater.length === 0 ? (
        <p>No movies added yet!</p>
      ) : (
        <div className="watch-grid">
          {watchLater.map((movie) => (
            <MovieCard key={movie.id} movie={movie} onWatchLaterToggle={onRemove} isWatchLater />
          ))}
        </div>
      )}
    </div>
  );
};

// ------------------ Main MovieExplorer Component ------------------
export default function MovieExplorer({ movies }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [watchLater, setWatchLater] = useState(() => {
    const stored = localStorage.getItem('watchLater');
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem('watchLater', JSON.stringify(watchLater));
  }, [watchLater]);

  const genres = useMemo(() => [...new Set(movies.map((m) => m.genre))], [movies]);

  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const matchesGenre = selectedGenre === 'All' || movie.genre === selectedGenre;
      const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesGenre && matchesSearch;
    });
  }, [movies, searchTerm, selectedGenre]);

  const toggleWatchLater = (movie) => {
    setWatchLater((prev) => {
      const exists = prev.some((m) => m.id === movie.id);
      return exists ? prev.filter((m) => m.id !== movie.id) : [...prev, movie];
    });
  };

  return (
    <div className="movie-explorer">
      <h2>🎬 Movie Explorer Dashboard</h2>
      <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      <GenreFilter genres={genres} selectedGenre={selectedGenre} setSelectedGenre={setSelectedGenre} />

      <div className="movie-grid">
        {filteredMovies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onWatchLaterToggle={toggleWatchLater}
            isWatchLater={watchLater.some((m) => m.id === movie.id)}
          />
        ))}
      </div>

      <WatchLater watchLater={watchLater} onRemove={toggleWatchLater} />
    </div>
  );
}
