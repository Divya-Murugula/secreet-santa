
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

const API_URL = 'https://q9oknrc444.execute-api.us-east-1.amazonaws.com';

function SecretDraw() {
  const {
    activeExchange,
    exchanges,
    generateDraw,
    getAuthHeaders
  } = useExchange();

  const exchange = activeExchange || exchanges[exchanges.length - 1];

  const [person1, setPerson1] = useState('');
  const [person2, setPerson2] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [drawGenerated, setDrawGenerated] = useState(
    exchange?.drawGenerated || false
  );

  if (!exchange) {
    return <Navigate to="/create-exchange" replace />;
  }

  const participants = exchange.participants || [];
  const restrictions = exchange.restrictedPairs || [];

  async function addRestriction(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!person1 || !person2) {
      setError('Please select both participants.');
      return;
    }

    if (person1 === person2) {
      setError('A participant cannot be restricted with themselves.');
      return;
    }

    const exists = restrictions.some(pair =>
      (pair[0] === person1 && pair[1] === person2) ||
      (pair[0] === person2 && pair[1] === person1)
    );

    if (exists) {
      setError('This restriction already exists.');
      return;
    }

    setError(
      'Restriction updates are not yet connected to the backend. Please do not rely on this restriction for the draw.'
    );
  }

  async function removeRestriction(index) {
    setError(
      'Restriction updates are not yet connected to the backend.'
    );
  }

  async function handleGenerateDraw() {
    setError('');
    setMessage('');

    if (participants.length < 2) {
      setError('At least two participants are required.');
      return;
    }

    if (drawGenerated || exchange.drawGenerated) {
      setError('The draw has already been generated.');
      return;
    }

    try {
      setLoading(true);

      // Send the draw request to AWS Lambda.
      const result = await generateDraw();

      setMessage(
        result.message || 'Draw generation request completed.'
      );

      // Verify that AWS saved the draw.
      const response = await fetch(
        `${API_URL}/exchanges/${encodeURIComponent(exchange.id)}`,
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      );

      const refreshed = await response.json();

      if (!response.ok) {
        throw new Error(
          refreshed.message || 'Unable to verify the draw.'
        );
      }

      if (refreshed.drawGenerated !== true) {
        throw new Error(
          'AWS has not confirmed that the draw was saved.'
        );
      }

      setDrawGenerated(true);
      setMessage('Secret Santa draw generated and saved successfully!');
    } catch (err) {
      setMessage('');
      setError(err.message || 'Unable to generate the draw.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="draw-page">
      <div className="draw-header">
        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <div className="form-emoji">🎲</div>
        <span className="form-eyebrow">THE BIG REVEAL BEGINS</span>
        <h1>Secret Santa Draw</h1>
        <p>
          Set restrictions and generate a fair Secret Santa draw.
        </p>
      </div>

      <section className="draw-card">
        <h2>🚫 Restricted pairs</h2>
        <p>Select two people who must not be assigned to each other.</p>

        <form onSubmit={addRestriction} className="restriction-form">
          <select
            value={person1}
            onChange={e => setPerson1(e.target.value)}
          >
            <option value="">Select first person</option>
            {participants.map((person, index) => (
              <option key={index} value={person.name}>
                {person.name}
              </option>
            ))}
          </select>

          <select
            value={person2}
            onChange={e => setPerson2(e.target.value)}
          >
            <option value="">Select second person</option>
            {participants.map((person, index) => (
              <option key={index} value={person.name}>
                {person.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="primary-button"
            disabled={drawGenerated || loading}
          >
            + Add Restriction
          </button>
        </form>

        {restrictions.length > 0 ? (
          <div className="restriction-list">
            {restrictions.map((pair, index) => (
              <div className="restriction-item" key={index}>
                <span>{pair[0]} ↔ {pair[1]}</span>
                <button
                  type="button"
                  onClick={() => removeRestriction(index)}
                  disabled={drawGenerated || loading}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="draw-muted">
            No restricted pairs added yet.
          </p>
        )}
      </section>

      <section className="draw-card draw-action-card">
        <div className="form-emoji">🎁</div>
        <h2>Ready to draw?</h2>

        <p>
          Participants: <strong>{participants.length}</strong>
        </p>

        <button
          type="button"
          className="primary-button full-button"
          onClick={handleGenerateDraw}
          disabled={loading || drawGenerated || exchange.drawGenerated}
        >
          {loading
            ? 'Generating...'
            : drawGenerated || exchange.drawGenerated
              ? 'Draw Already Generated'
              : 'Generate Secret Santa Draw'}
        </button>

        {error && <p className="error-message">{error}</p>}
        {message && <p className="draw-success">{message}</p>}

        {(drawGenerated || exchange.drawGenerated) && (
          <div className="draw-generated">
            <h3>✓ Draw generated</h3>
            <p>
              Your assignments have been saved securely.
              Each participant can view only their own assignment.
            </p>

            <Link
              to="/my-assignment"
              className="primary-button full-button"
            >
              View My Assignment →
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default SecretDraw;
