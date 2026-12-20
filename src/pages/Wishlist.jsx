
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

const API_URL = 'https://q9oknrc444.execute-api.us-east-1.amazonaws.com';

function Wishlist() {
  const {
    activeExchange,
    exchanges,
    currentParticipant,
    updateExchanges,
    setActiveExchange
  } = useExchange();

  const exchange = activeExchange || exchanges[exchanges.length - 1];

  const [serverExchange, setServerExchange] = useState(null);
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
        const response = await fetch(
          `${API_URL}/exchanges/${exchange.id}`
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
          assignments: result.assignments || null,
          participants: result.participants || []
        };

        if (!cancelled) {
          setServerExchange(saved);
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
  }, [exchange?.id]);

  if (!exchange) {
    return <Navigate to="/create-exchange" replace />;
  }

  const activeExchangeData = serverExchange || exchange;

  const participantName = activeExchangeData.participants?.some(
    person => person.name === currentParticipant
  )
    ? currentParticipant
    : activeExchangeData.organizer;

  const participant = activeExchangeData.participants?.find(
    person => person.name === participantName
  );

  const wishlist = participant?.wishlist || [];

  async function saveWishlist(updatedWishlist) {
    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/exchanges/wishlist`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            exchangeId: activeExchangeData.id,
            participantName,
            wishlist: updatedWishlist
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to save wishlist');
      }

      const saved = {
        id: result.exchange.exchangeId,
        groupName: result.exchange.name,
        organizer: result.exchange.organizer,
        budget: Number(result.exchange.budget),
        date: result.exchange.exchangeDate,
        code: result.exchange.code,
        restrictedPairs: result.exchange.restrictedPairs || [],
        assignments: result.exchange.assignments || null,
        participants: result.exchange.participants || []
      };

      setServerExchange(saved);
      updateExchanges([
        ...exchanges.filter(item => item.id !== saved.id),
        saved
      ]);
      setActiveExchange(saved);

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

    const success = await saveWishlist([...wishlist, newGift]);

    if (success) {
      setGift('');
    }
  }

  async function removeGift(index) {
    if (saving) return;

    const updatedWishlist = wishlist.filter(
      (_, i) => i !== index
    );

    await saveWishlist(updatedWishlist);
  }

  if (loading) {
    return (
      <main className="wishlist-page">
        <h2>Loading your wishlist...</h2>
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
          <span>{wishlist.length} items</span>
        </div>

        {wishlist.length === 0 ? (
          <div className="wishlist-empty">
            <span>🎁</span>
            <h3>Your wishlist is empty</h3>
            <p>Add a few gift ideas to help your Secret Santa.</p>
          </div>
        ) : (
          <div className="wishlist-items">
            {wishlist.map((item, index) => (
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

      <div className="wishlist-note">
        <span>🔒</span>
        <p>Your wishlist is saved securely in your exchange database.</p>
      </div>
    </main>
  );
}

export default Wishlist;
