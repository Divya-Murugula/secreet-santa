
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

const API_URL = 'https://q9oknrc444.execute-api.us-east-1.amazonaws.com';

function Dashboard() {
  const {
    activeExchange,
    exchanges,
    currentParticipant,
    updateExchanges,
    setActiveExchange,
    getAuthHeaders
  } = useExchange();

  const exchangeId =
    activeExchange?.id ||
    localStorage.getItem('activeExchangeId') ||
    exchanges[exchanges.length - 1]?.id;

  const [exchange, setExchange] = useState(activeExchange || null);
  const [isOrganizer, setIsOrganizer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!exchangeId) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchExchange() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_URL}/exchanges/${encodeURIComponent(exchangeId)}`,
          {
            method: 'GET',
            headers: getAuthHeaders()
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to fetch exchange');
        }

        const saved = {
          id: result.exchangeId,
          groupName: result.name,
          organizer: result.organizer,
          budget: Number(result.budget),
          date: result.exchangeDate,
          code: result.code,
          restrictedPairs: result.restrictedPairs || [],
          assignments: null,
          drawGenerated: Boolean(result.drawGenerated),
          participants: result.participants || [],
          myWishlist: result.myWishlist || [],
          assignedTo: result.assignedTo || null,
          assignedWishlist: result.assignedWishlist || []
        };

        if (!cancelled) {
          setExchange(saved);
          setIsOrganizer(result.isOrganizer === true);
          setActiveExchange(saved);

          const existing = JSON.parse(
            localStorage.getItem('secretSantaExchanges') || '[]'
          );

          const updated = [
            ...existing.filter(item => item.id !== saved.id),
            saved
          ];

          updateExchanges(updated);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchExchange();

    return () => {
      cancelled = true;
    };
  }, [exchangeId, getAuthHeaders, setActiveExchange, updateExchanges]);

  if (loading) {
    return (
      <main className="dashboard-page">
        <h2>Loading your exchange...</h2>
      </main>
    );
  }

  if (!exchangeId) {
    return <Navigate to="/create-exchange" replace />;
  }

  if (error) {
    return (
      <main className="dashboard-page">
        <h2>Unable to load exchange</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </main>
    );
  }

  if (!exchange) {
    return (
      <main className="dashboard-page">
        <h2>Loading exchange details...</h2>
      </main>
    );
  }

  const features = [
    {
      icon: '👥',
      title: 'Participants',
      description: 'View everyone who joined your exchange.',
      path: '/participants'
    },
    {
      icon: '💝',
      title: 'Wishlists',
      description: 'Add and manage your gift preferences.',
      path: '/wishlist'
    },
    ...(isOrganizer
      ? [{
          icon: '🎲',
          title: 'Secret Draw',
          description: 'Generate Secret Santa assignments.',
          path: '/secret-draw'
        }]
      : []),
    {
      icon: '🎁',
      title: 'My Assignment',
      description: 'Discover the person you need to surprise.',
      path: '/my-assignment'
    }
  ];

  return (
    <main className="dashboard-page">
      <div className="dashboard-header">
        <span className="form-eyebrow">YOUR SECRET SANTA SPACE</span>
        <h1>Welcome to your Dashboard 🎄</h1>
        <p>
          Everything you need for your gift exchange, all in one place.
        </p>
      </div>

      <section className="dashboard-summary">
        <div className="summary-card">
          <span>🎄</span>
          <p>Exchange Name</p>
          <h3>{exchange.groupName}</h3>
        </div>

        <div className="summary-card">
          <span>🎁</span>
          <p>Gift Budget</p>
          <h3>₹{exchange.budget}</h3>
        </div>

        <div className="summary-card">
          <span>📅</span>
          <p>Exchange Date</p>
          <h3>{exchange.date}</h3>
        </div>

        <div className="summary-card">
          <span>👥</span>
          <p>Participants</p>
          <h3>{exchange.participants.length}</h3>
        </div>
      </section>

      <section className="dashboard-invitation">
        <div>
          <span>YOUR INVITATION CODE</span>
          <h2>{exchange.code}</h2>
          <p>Share this code with friends so they can join.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigator.clipboard.writeText(exchange.code)}
        >
          Copy Code 📋
        </button>
      </section>

      <section className="dashboard-welcome">
        <h2>
          Hello, {currentParticipant || exchange.organizer}! 👋
        </h2>
        <p>Ready to make someone's Christmas extra special?</p>
      </section>

      <section className="dashboard-features">
        <h2>Manage Your Exchange</h2>

        <div className="dashboard-grid">
          {features.map(feature => (
            <Link
              to={feature.path}
              className="dashboard-feature-card"
              key={feature.path}
            >
              <span>{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <strong>Open →</strong>
            </Link>
          ))}
        </div>
      </section>

      <div className="dashboard-back">
        <Link to="/">← Back to Home</Link>
      </div>
    </main>
  );
}

export default Dashboard;
