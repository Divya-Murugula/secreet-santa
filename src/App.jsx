
import { Routes, Route } from 'react-router-dom';
import { useAuth } from 'react-oidc-context';
//import { useEffect } from 'react';
import { useEffect, useRef } from 'react';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import CreateExchange from './pages/CreateExchange';
import JoinExchange from './pages/JoinExchange.jsx';
import Dashboard from './pages/Dashboard';
import Participants from './pages/Participants';
import Wishlist from './pages/Wishlist';
import SecretDraw from './pages/SecretDraw';
import MyAssignment from './pages/MyAssignment';
import Home from './pages/Home';

function ProtectedRoute({ children }) {
  const auth = useAuth();
  const redirectStarted = useRef(false);

  useEffect(() => {
    if (auth.isLoading || auth.isAuthenticated) {
      redirectStarted.current = false;
      return;
    }

    if (!redirectStarted.current) {
      redirectStarted.current = true;

      auth.signinRedirect({
        state: {
          returnTo:
            window.location.pathname + window.location.search
        }
      }).catch((error) => {
        redirectStarted.current = false;
        console.error('Sign-in redirect failed:', error);
      });
    }
  }, [
    auth.isLoading,
    auth.isAuthenticated,
    auth.signinRedirect
  ]);

  if (auth.isLoading) {
    return <div className="loading">Checking authentication...</div>;
  }

  if (!auth.isAuthenticated) {
    return <div className="loading">Redirecting to sign in...</div>;
  }

  return children;
}

function App() {
  console.log('APP COMPONENT LOADED');
  console.log('CURRENT PATH:', window.location.pathname);
  console.log('APP PATH:', window.location.pathname);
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
         path="/test"
         element={<h1>TEST ROUTE WORKING</h1>}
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
