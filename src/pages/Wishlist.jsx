
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

const API_URL = 'https://q9oknrc444.execute-api.us-east-1.amazonaws.com';

function Wishlist() {
  const navigate = useNavigate();

  const {
    activeExchange,
    exchanges,
    currentParticipant,
    updateExchanges,
    setActiveExchange,
    getAuthHeaders
  } = useExchange();

  const exchange = activeExchange || exchanges[exchanges.length - 1];

  const [serverExchange, setServerExchange] = useState(null);
  const [myWishlist, setMyWishlist] = useState([]);
  const [gift, setGift] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!exchange?.id) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchExchange() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_URL}/exchanges/${encodeURIComponent(exchange.id)}`,
          {
            method: 'GET',
            headers: getAuthHeaders()
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to load wishlist');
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
          participants: result.participants || []
        };

        if (!cancelled) {
          setServerExchange(saved);
          setMyWishlist(result.myWishlist || []);

          updateExchanges([
            ...exchanges.filter(item => item.id !== saved.id),
            saved
          ]);

          setActiveExchange(saved);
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
  }, [
    exchange?.id,
    getAuthHeaders,
    updateExchanges,
    setActiveExchange
  ]);

  if (!exchange) {
    return <Navigate to="/create-exchange" replace />;
  }

  const activeExchangeData = serverExchange || exchange;

  const participant = activeExchangeData.participants?.find(
    person => person.name === currentParticipant
  );

  const participantName =
    participant?.name || currentParticipant || activeExchangeData.organizer;

  async function saveWishlist(updatedWishlist) {
    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/exchanges/wishlist`,
        {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            exchangeId: activeExchangeData.id,
            wishlist: updatedWishlist
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to save wishlist');
      }

      setMyWishlist(updatedWishlist);
      return true;

    } catch (err) {
      setError(err.message);
      return false;

    } finally {
      setSaving(false);
    }
  }

  async function addGift(e) {
    e.preventDefault();

    const newGift = gift.trim();

    if (!newGift || saving) return;

    const success = await saveWishlist([...myWishlist, newGift]);

    if (success) {
      setGift('');
    }
  }

  async function removeGift(index) {
    if (saving) return;

    const updatedWishlist = myWishlist.filter(
      (_, i) => i !== index
    );

    await saveWishlist(updatedWishlist);
  }

  function skipWishlist() {
    navigate('/dashboard', { replace: true });
  }

  function continueToDashboard() {
    navigate('/dashboard', { replace: true });
  }

  if (loading) {
    return (
      <main className="wishlist-page">
        <h2>Loading your wishlist...</h2>
      </main>
    );
  }

  if (error && !serverExchange) {
    return (
      <main className="wishlist-page">
        <h2>Unable to load wishlist</h2>
        <p className="error-message">{error}</p>
        <Link to="/dashboard">Back to Dashboard</Link>
      </main>
    );
  }

  if (!participant) {
    return (
      <main className="wishlist-page">
        <h2>Participant not found</h2>
        <Link to="/dashboard">Back to Dashboard</Link>
      </main>
    );
  }

  return (
    <main className="wishlist-page">
      <div className="wishlist-header">
        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <div className="form-emoji">💝</div>
        <span className="form-eyebrow">MAKE YOUR WISHES KNOWN</span>

        <h1>My Wishlist</h1>

        <p>
          Hello, <strong>{participantName}</strong>!
          Add the gifts you would love to receive.
        </p>

        <p>
          You can add your gift ideas now or skip and add them later.
        </p>
      </div>

      <section className="wishlist-card">
        <h2>✨ Add a gift idea</h2>

        <form onSubmit={addGift} className="wishlist-form">
          <input
            type="text"
            placeholder="e.g. Books, headphones, art supplies..."
            value={gift}
            onChange={e => setGift(e.target.value)}
            maxLength={100}
            required
          />

          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            {saving ? 'Saving...' : '+ Add Gift'}
          </button>
        </form>

        {error && (
          <p className="error-message">{error}</p>
        )}

        <div className="wishlist-list-heading">
          <h2>My Gift Ideas</h2>
          <span>{myWishlist.length} items</span>
        </div>

        {myWishlist.length === 0 ? (
          <div className="wishlist-empty">
            <span>🎁</span>
            <h3>Your wishlist is empty</h3>
            <p>Add a few gift ideas to help your Secret Santa.</p>
          </div>
        ) : (
          <div className="wishlist-items">
            {myWishlist.map((item, index) => (
              <div className="wishlist-item" key={`${item}-${index}`}>
                <span>🎁</span>
                <p>{item}</p>

                <button
                  type="button"
                  onClick={() => removeGift(index)}
                  disabled={saving}
                  aria-label={`Remove ${item}`}
                  title="Remove gift"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="wishlist-actions">
        <button
          type="button"
          className="primary-button"
          onClick={continueToDashboard}
          disabled={saving}
        >
          Continue to Dashboard →
        </button>

        <button
          type="button"
          className="nav-button"
          onClick={skipWishlist}
          disabled={saving}
        >
          Skip for now
        </button>
      </div>

      <div className="wishlist-note">
        <span>🔒</span>
        <p>Your wishlist is saved securely in your exchange database.</p>
      </div>
    </main>
  );
}

export default Wishlist;
