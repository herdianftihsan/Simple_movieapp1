import { useEffect, useState } from "react";
import StartRating from "./StartRating";

const average = (arr) =>
  arr.reduce((acc, cur, i, arr) => acc + cur / arr.length, 0);

function Logo() {
  return (
    <div className="logo">
      <span role="img">🎫</span>
      <h1>Movie</h1>
    </div>)
}

function Search({ query, setQuery }) {

  return (
    <input
      className="search"
      type="text"
      placeholder="Search movies..."
      value={query}
      onChange={(e) => setQuery(e.target.value)}
    />)
}

function Result({ movies }) {
  return (
    <p className="num-results">
      Found <strong>{movies?.length}</strong> results
    </p>
  )
} function MovieItems({ movie, onSelectMovie }) {
  return (
    <li key={movie.imdbID} onClick={() => onSelectMovie(movie.imdbID)}>
      <img src={movie.Poster} alt={`${movie.Title} poster`} />
      <h3>{movie.Title}</h3>
      <div>
        <p>
          <span>📅</span>
          <span>{movie.Year}</span>
        </p>
      </div>
    </li>
  )
}

function WatchItem({ movie,onDeleteWatch}) {
  return (


    <li key={movie.imdbID}>
      <img src={movie.poster} alt={`${movie.title} poster`} />
      <h3>{movie.title}</h3>
      <div>
        <p>
          <span>🎬</span>
          <span>{movie.imdbRating}</span>
        </p>
        <p>
          <span>🌟</span>
          <span>{movie.userRating}</span>
        </p>
        <p>
          <span>⏳</span>
          <span>{movie.runtime} min</span>
        </p>
        <button className="btn-delete" onClick={()=>onDeleteWatch(movie.imdbID)}>X</button>
      </div>
    </li>
  )
}

function MovieList({ movies, onSelectMovie }) {

  return (
    <>


      <ul className="list list-movies">
        {movies?.map((movie) => (
          <MovieItems onSelectMovie={onSelectMovie} key={movie.imdbID} movie={movie} />
        ))}
      </ul>
    </>

  )

}

function WatchSumery({ watched }) {
  const avgImdbRating = average(watched.map((movie) => movie.imdbRating));
  const avgUserRating = average(watched.map((movie) => movie.userRating));
  const avgRuntime = average(watched.map((movie) => movie.runtime));
  return (
    <div className="summary">
      <h2>Movies you watched</h2>
      <div>
        <p>
          <span>#️⃣</span>
          <span>{watched.length} movies</span>
        </p>
        <p>
          <span>🎬</span>
          <span>{avgImdbRating.toFixed(1)}</span>
        </p>
        <p>
          <span>🌟</span>
          <span>{avgUserRating.toFixed(1)}</span>
        </p>
        <p>
          <span>⏳</span>
          <span>{Math.trunc(avgRuntime)} min</span>
        </p>
      </div>
    </div>
  )
}

function WatchList({ watched,onDeleteWatch }) {



  return (
    <>



      <ul className="list">
        {watched.map((movie) => (
          <WatchItem movie={movie} onDeleteWatch={onDeleteWatch}/>
        ))}
      </ul>
    </>
  )
}

function BoxMovies({ children }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="box">
      <button
        className="btn-toggle"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? "–" : "+"}
      </button>
      {isOpen && children}
    </div>
  )
}


function MovieDetails({ selectedId, onCloseMovie,onAddWatched,watched }) {
  const [movie, setMovie] = useState({});
  const [loading,setLoading] = useState(false)
  const [userRating,setUserRating] = useState(0)

  const isWatched = watched.some((movie)=>movie.imdbID === selectedId);
  const userRatingWatched = watched.find((movie)=>movie.imdbID === selectedId)?.userRating;
  const {
    Title: title,
    Year: year,
    Released:released,
    Poster: poster,
    imdbRating,
    Runtime: runtime,
    Plot: plot,
    Genre: gendre,
    Actors: actors,
    Director: director,
  } = movie

  function handleAddWatched() {
    const newWatchMovie = {
      imdbID:selectedId,
      title,
      year,
      poster,
      imdbRating:Number(imdbRating),
      runtime:Number(runtime.split(" ").at(0)),
      userRating:Number(userRating)
    }
    onAddWatched(newWatchMovie);
    onCloseMovie()
  }
 

  useEffect(() => {
    async function GetMovieDetail() {
      setLoading(true);
      const res = await fetch(
        `http://www.omdbapi.com/?apikey=${APP_KEY}&i=${selectedId}`);
      const data = await res.json()
      setMovie(data);
      setLoading(false);
    }
    GetMovieDetail()
  }, [selectedId]);

  useEffect(()=>{
    if (!title) return;
    document.title = `PopMovie | ${title}`;

    return function () {
    document.title = `PopMovie`;
      console.log(`clean up movie ${title}`);
      
    }
  },[title])

  return (
    <div className="details" >
    {loading ? <Loader/> : 
    <>
      <header>
        <button className="btn-back" onClick={onCloseMovie}>❌</button>
        <img src={poster} alt={`${title} Poster`}/>
        <div className="details-overview">
          <h2>{title}</h2>
          <p>
            <span>📅</span>
            <span>{released}</span>
          </p>
          <p>
            <span>⏳</span>
            <span>{runtime}</span>
          </p>
          <p>
            <span>🌟</span>
            <span>{imdbRating}</span>
          </p>
        </div>
      </header>
      <section>
        <p>
          <em>{plot}</em>
        </p>
        <p>Genre: {gendre}</p>
        <p>Actors: {actors}</p>
        <p>Director: {director}</p>
        <div className="rating">
        {!isWatched ? (
          <>
            
          <StartRating onSetRating={setUserRating} max={10} size={24} color="#fcc419"/>
          {userRating > 0 &&( 
        <button className="btn-add" onClick={(handleAddWatched)}>+ Add to watch </button>
          )}
          </>
        ) : (<p>You Have Watched this movie with a rating a {userRatingWatched} / 10</p>)}
        </div>
      </section>
    </>
    }
    </div>
  )
}

function NavBar({ children }) {
  return (
    <nav className="nav-bar">
      {children}
    </nav>
  )
}

function Main({ children }) {
  return (
    <main className="main">
      {children}
    </main>
  )
}

const APP_KEY = "ce5c13f";


function Loader() {
  return (
    <div className="loader">
      <div className="loading-bar">
        <div className="bar"></div>
      </div>
    </div>
  )
}
function ErrorMassage({ message }) {
  return (
    <div className="error">
      <span>❌</span> {message}
    </div>
  )
}

export default function App() {
  const [movies, setMovies] = useState([]);
  const [watched, setWatched] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("hitler");
  const [selectedId, setSelectedId] = useState(null);

  function handleSelectId(id) {
    setSelectedId((selectedId) => (selectedId == id ? null : id))

  }
  function handleCloseMovie() {
    setSelectedId(null)
  }

  function handleDeleteWatced(id) {
    setWatched((watched)=>watched.filter((movie)=>movie.imdbID !== id))
  }
  
  function handleAddWatched(movie) {
    setWatched(watched => [...watched,movie])
  }

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMovie() {
      try {

        setIsLoading(true);
        setError("")
        const res = await fetch(
          `http://www.omdbapi.com/?s=${query}&apikey=${APP_KEY}&`,{signal: controller.signal});
          

        if (!res.ok) throw new Error("Somethine ERROR");


        const data = await res.json();

        if (data.Response === "False") throw new Error(data.error);        
        setMovies(data.Search);
        setIsLoading(false)
          setError("");
      } catch (error) {
        if (error.name === "AbortError") return
        setError(error.message)

      } finally {
        setIsLoading(false)
      }
    }

    if (query.length < 3) {
      setMovies([])
      setError("")
      return
    }

    fetchMovie();

    return function () {
      controller.abort();
    }
  }, [query])

  return (
    <>

      <NavBar>
        <Logo />
        <Search query={query} setQuery={setQuery} />
        <Result movies={movies} />
      </NavBar>
      <Main>
        <BoxMovies>
          {isLoading && <Loader />}
          {error && <ErrorMassage message={error} />}
          {!isLoading && !error && <MovieList movies={movies} onSelectMovie={handleSelectId} />}
        </BoxMovies>
        <BoxMovies>
          {selectedId ? (<MovieDetails watched={watched} onAddWatched={handleAddWatched} 
          onCloseMovie={handleCloseMovie}
           selectedId={selectedId} />) : (
            <>

              <WatchSumery watched={watched} />
              <WatchList watched={watched} onDeleteWatch={handleDeleteWatced}/>
            </>)}
        </BoxMovies>




      </Main>
    </>
  );
}