
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

function Wishlist() {
  const {
    activeExchange,
    exchanges,
    currentParticipant,
    updateExchanges,
    setActiveExchange
  } = useExchange();

  const exchange = activeExchange || exchanges[exchanges.length - 1];

  const [gift, setGift] = useState('');

  if (!exchange) {
    return <Navigate to="/create-exchange" replace />;
  }

  // Use the current participant, or fall back to the organizer.
  const participantName = exchange.participants.some(
    person => person.name === currentParticipant
  )
    ? currentParticipant
    : exchange.organizer;

  const participant = exchange.participants.find(
    person => person.name === participantName
  );

  if (!participant) {
    return (
      <main className="wishlist-page">
        <h2>Participant not found</h2>
        <Link to="/dashboard">Back to Dashboard</Link>
      </main>
    );
  }

  const wishlist = participant.wishlist || [];

  function addGift(e) {
    e.preventDefault();

    const newGift = gift.trim();
    if (!newGift) return;

    const updatedExchange = {
      ...exchange,
      participants: exchange.participants.map(person =>
        person.name === participantName
          ? { ...person, wishlist: [...(person.wishlist || []), newGift] }
          : person
      )
    };

    const updatedExchanges = exchanges.map(item =>
      item.id === exchange.id ? updatedExchange : item
    );

    updateExchanges(updatedExchanges);
    setActiveExchange(updatedExchange);
    setGift('');
  }

  function removeGift(index) {
    const updatedExchange = {
      ...exchange,
      participants: exchange.participants.map(person =>
        person.name === participantName
          ? {
              ...person,
              wishlist: (person.wishlist || []).filter((_, i) => i !== index)
            }
          : person
      )
    };

    const updatedExchanges = exchanges.map(item =>
      item.id === exchange.id ? updatedExchange : item
    );

    updateExchanges(updatedExchanges);
    setActiveExchange(updatedExchange);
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

          <button type="submit" className="primary-button">
            + Add Gift
          </button>
        </form>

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
        <p>
          Your wishlist is currently saved in this browser.
        </p>
      </div>
    </main>
  );
}

export default Wishlist;
