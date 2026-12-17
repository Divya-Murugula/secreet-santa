
import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <>
      <div className="top-strip">
        ✨ THE SEASON OF GIVING IS HERE ✨
      </div>

      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">🎅</span>
          <span>
            Secret<span className="brand-highlight">Santa</span>
          </span>
        </Link>

        <div className="nav-links">
          <Link to="/" className="nav-home">Home</Link>
          <Link to="/create-exchange" className="nav-button">
            Create Exchange <span>↗</span>
          </Link>
          <Link to="/join-exchange" className="nav-button">
            Join Exchange
          </Link>
        </div>
      </nav>
    </>
  );
}

export default Navbar;
