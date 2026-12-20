
import { Routes, Route } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';
import { useEffect } from 'react';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import CreateExchange from './pages/CreateExchange';
import JoinExchange from './pages/JoinExchange';
import Dashboard from './pages/Dashboard';
import Participants from './pages/Participants';
import Wishlist from './pages/Wishlist';
import SecretDraw from './pages/SecretDraw';
import MyAssignment from './pages/MyAssignment';
import Home from './pages/Home';

// Protect pages that require authentication
function ProtectedRoute({ children }) {
  const auth = useAuth();

  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      auth.signinRedirect();
    }
  }, [auth.isLoading, auth.isAuthenticated, auth]);

  if (auth.isLoading) {
    return <div className="loading">Checking authentication...</div>;
  }

  if (!auth.isAuthenticated) {
    return <div className="loading">Redirecting to sign in...</div>;
  }

  return children;
}

function App() {
  return (
    <div className="app">
      <Navbar />

      <Routes>
        {/* Public page */}
        <Route path="/" element={<Home />} />

        {/* Protected pages */}
        <Route
          path="/create-exchange"
          element={
            <ProtectedRoute>
              <CreateExchange />
            </ProtectedRoute>
          }
        />

        <Route
          path="/join-exchange"
          element={
            <ProtectedRoute>
              <JoinExchange />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/participants"
          element={
            <ProtectedRoute>
              <Participants />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />

        <Route
          path="/secret-draw"
          element={
            <ProtectedRoute>
              <SecretDraw />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-assignment"
          element={
            <ProtectedRoute>
              <MyAssignment />
            </ProtectedRoute>
          }
        />
      </Routes>

      <Footer />
    </div>
  );
}

export default App;
