
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

const API_URL = 'https://q9oknrc444.execute-api.us-east-1.amazonaws.com';

function Participants() {
  const {
    activeExchange,
    exchanges,
    updateExchanges,
    setActiveExchange,
    getAuthHeaders
  } = useExchange();

  const exchange = activeExchange || exchanges[exchanges.length - 1];

  const [participants, setParticipants] = useState(
    exchange?.participants || []
  );

  const [isOrganizer, setIsOrganizer] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [copied, setCopied] = useState(false);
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
          `${API_URL}/exchanges/${encodeURIComponent(exchange.id)}`,
          {
            method: 'GET',
            headers: getAuthHeaders()
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || 'Failed to load participants.'
          );
        }

        const saved = {
          ...exchange,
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
          setParticipants(saved.participants);
          setIsOrganizer(result.isOrganizer === true);
          setError('');

          setActiveExchange(saved);

          updateExchanges([
            ...exchanges.filter(item => item.id !== saved.id),
            saved
          ]);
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
  }, [
    exchange?.id,
    getAuthHeaders,
    setActiveExchange,
    updateExchanges
  ]);

  async function copyInvitationCode() {
    if (!exchange?.code) return;

    try {
      await navigator.clipboard.writeText(exchange.code);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError('Unable to copy the invitation code.');
    }
  }

  if (!exchange) {
    return <Navigate to="/create-exchange" replace />;
  }

  return (
    <main className="participants-page">

      <div className="participants-header">
        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <span className="form-eyebrow">
          YOUR SECRET SANTA GROUP
        </span>

        <h1>Participants 👥</h1>

        <p>
          Everyone joining <strong>{exchange.groupName}</strong>
        </p>
      </div>

      {/* PARTICIPANT SUMMARY */}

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

      {/* PARTICIPANT LIST */}

      <section className="participant-list-section">

        <div className="participant-list-heading">
          <h2>Group Members</h2>
          <span>{participants.length} joined</span>
        </div>

        {loading ? (
          <p>Loading participants...</p>
        ) : error ? (
          <div>
            <p className="error-message">{error}</p>

            <button
              className="primary-button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        ) : participants.length === 0 ? (
          <div className="empty-participants">
            <span>🎄</span>
            <h3>No participants yet</h3>
            <p>Invite your friends to join your exchange.</p>
          </div>
        ) : (
          <div className="participant-list">
            {participants.map((person, index) => (
              <div
                className="participant-item"
                key={`${person.name}-${index}`}
              >
                <div className="participant-avatar">
                  {person.name?.charAt(0).toUpperCase() || '?'}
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

      {/* ADD MEMBER - ORGANIZER ONLY */}

      {isOrganizer && (
        <section className="dashboard-invitation">

          {!showInvite ? (
            <button
              className="primary-button"
              onClick={() => setShowInvite(true)}
            >
              + Add Member
            </button>
          ) : (
            <div>
              <span>INVITATION CODE</span>

              <h2>{exchange.code}</h2>

              <p>
                Share this invitation code with your friends.
                They can join using their own accounts.
              </p>

              <button
                className="primary-button"
                onClick={copyInvitationCode}
              >
                {copied
                  ? 'Copied ✓'
                  : 'Copy Invitation Code 📋'}
              </button>

              <button
                className="secondary-button"
                onClick={() => setShowInvite(false)}
              >
                Close
              </button>
            </div>
          )}

        </section>
      )}

      {/* FOOTER */}

      <div className="participants-footer">
        <Link to="/dashboard" className="primary-button">
          Back to Dashboard →
        </Link>
      </div>

    </main>
  );
}

export default Participants;
