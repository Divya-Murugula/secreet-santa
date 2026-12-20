
import { Link } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';

function Navbar() {
  const auth = useAuth();

  const handleLogin = () => {
    auth.signinRedirect();
  };

 const handleLogout = async () => {
  const clientId = '6cglvgeopu9h138kprldmod8kd';
  const domain =
    'https://us-east-1wgd2ysadr.auth.us-east-1.amazoncognito.com';

  const logoutUri = window.location.origin + '/';

  try {
    await auth.removeUser();

    const logoutUrl =
      `${domain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(logoutUri)}`;

    window.location.assign(logoutUrl);
  } catch (error) {
    console.error('Logout failed:', error);
  }
};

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

          {!auth.isAuthenticated ? (
            <>
              <button
                className="nav-button"
                onClick={handleLogin}
                disabled={auth.isLoading}
              >
                Sign In
              </button>

              <button
                className="nav-button"
                onClick={handleLogin}
                disabled={auth.isLoading}
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              <span className="nav-home">
                {auth.user?.profile?.email}
              </span>

              <button
                className="nav-button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </>
  );
}

export default Navbar;
