
import { Link, Navigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

function Participants() {
  const { activeExchange, exchanges } = useExchange();

  const exchange = activeExchange || exchanges[exchanges.length - 1];

  if (!exchange) {
    return <Navigate to="/create-exchange" replace />;
  }

  const participants = exchange.participants || [];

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

        {participants.length === 0 ? (
          <div className="empty-participants">
            <span>🎄</span>
            <h3>No participants yet</h3>
            <p>Share your invitation code to invite your friends.</p>
          </div>
        ) : (
          <div className="participant-list">
            {participants.map((person, index) => (
              <div className="participant-item" key={`${person.name}-${index}`}>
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
                  <span className="organizer-badge">Organizer</span>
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
