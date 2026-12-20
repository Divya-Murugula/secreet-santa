
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

const API_URL = 'https://q9oknrc444.execute-api.us-east-1.amazonaws.com';

function Participants() {
  const {
    activeExchange,
    exchanges,
    updateExchanges,
    setActiveExchange
  } = useExchange();

  const exchange = activeExchange || exchanges[exchanges.length - 1];

  const [participants, setParticipants] = useState(
    exchange?.participants || []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!exchange?.id) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchParticipants() {
      try {
        const response = await fetch(
          `${API_URL}/exchanges/${exchange.id}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Failed to load participants');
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
          setParticipants(saved.participants);
          setError('');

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

    fetchParticipants();

    const interval = setInterval(fetchParticipants, 10000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [exchange?.id]);

  if (!exchange) {
    return <Navigate to="/create-exchange" replace />;
  }

  return (
    <main className="participants-page">
      <div className="participants-header">
        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <span className="form-eyebrow">YOUR SECRET SANTA GROUP</span>
        <h1>Participants 👥</h1>

        <p>
          Everyone joining <strong>{exchange.groupName}</strong>
        </p>
      </div>

      <section className="participant-summary">
        <div>
          <span>👥</span>
          <h2>{participants.length}</h2>
          <p>Total Participants</p>
        </div>

        <div>
          <span>🎁</span>
          <h2>₹{exchange.budget}</h2>
          <p>Gift Budget</p>
        </div>
      </section>

      <section className="participant-list-section">
        <div className="participant-list-heading">
          <h2>Group Members</h2>
          <span>{participants.length} joined</span>
        </div>

        {loading ? (
          <p>Loading participants...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : participants.length === 0 ? (
          <div className="empty-participants">
            <span>🎄</span>
            <h3>No participants yet</h3>
            <p>Share your invitation code to invite your friends.</p>
          </div>
        ) : (
          <div className="participant-list">
            {participants.map((person, index) => (
              <div
                className="participant-item"
                key={`${person.name}-${index}`}
              >
                <div className="participant-avatar">
                  {person.name.charAt(0).toUpperCase()}
                </div>

                <div className="participant-details">
                  <h3>{person.name}</h3>
                  <p>
                    {person.name === exchange.organizer
                      ? 'Exchange Organizer'
                      : 'Group Member'}
                  </p>
                </div>

                {person.name === exchange.organizer && (
                  <span className="organizer-badge">
                    Organizer
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="participants-footer">
        <Link to="/join-exchange" className="secondary-button">
          Invite Another Member
        </Link>

        <Link to="/dashboard" className="primary-button">
          Back to Dashboard →
        </Link>
      </div>
    </main>
  );
}

export default Participants;
