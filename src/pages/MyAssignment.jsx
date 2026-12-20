
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

function MyAssignment() {
  const {
    activeExchange,
    exchanges,
    currentParticipant,
    getMyAssignment
  } = useExchange();

  const exchange = activeExchange || exchanges[exchanges.length - 1];

  const [receiver, setReceiver] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadAssignment() {
      if (!exchange || !currentParticipant) {
        setLoading(false);
        return;
      }

      try {
        const result = await getMyAssignment();

        if (!cancelled) {
          setReceiver(result.assignedTo);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load your assignment.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAssignment();

    return () => {
      cancelled = true;
    };
  }, [exchange?.id, currentParticipant, getMyAssignment]);

  if (!exchange) {
    return <Navigate to="/create-exchange" replace />;
  }

  const participantName = currentParticipant || exchange.organizer;

  return (
    <main className="assignment-page">
      <div className="assignment-card">
        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <div className="form-emoji">🎅</div>

        <span className="form-eyebrow">
          YOUR SECRET SANTA REVEAL
        </span>

        <h1>My Assignment</h1>

        <p className="assignment-intro">
          Hello, <strong>{participantName}</strong>!
          Your Secret Santa surprise awaits.
        </p>

        {loading ? (
          <div className="assignment-empty">
            <p>Loading your assignment...</p>
          </div>
        ) : error ? (
          <div className="assignment-empty">
            <h2>Assignment unavailable</h2>
            <p>{error}</p>
          </div>
        ) : receiver ? (
          <div className="assignment-reveal">
            <p>YOU ARE THE SECRET SANTA FOR</p>

            <div className="receiver-name">
              {receiver}
            </div>

            <span className="gift-emoji">🎁</span>

            <p className="secret-message">
              Keep it a secret! Make their celebration special.
            </p>
          </div>
        ) : (
          <div className="assignment-empty">
            <span>🎁</span>
            <h2>Not yet!</h2>
            <p>
              The organizer hasn't generated the Secret Santa draw yet.
            </p>
            <Link to="/secret-draw" className="primary-button">
              Go to Secret Draw
            </Link>
          </div>
        )}

        <div className="assignment-details">
          <p>🎄 Exchange: {exchange.groupName}</p>
          <p>💰 Gift Budget: ₹{exchange.budget}</p>
          <p>📅 Exchange Date: {exchange.date}</p>
        </div>
      </div>
    </main>
  );
}

export default MyAssignment;
