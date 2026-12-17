
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

function SecretDraw() {
  const {
    activeExchange,
    exchanges,
    updateExchanges,
    setActiveExchange
  } = useExchange();

  const exchange = activeExchange || exchanges[exchanges.length - 1];

  const [person1, setPerson1] = useState('');
  const [person2, setPerson2] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  if (!exchange) {
    return <Navigate to="/create-exchange" replace />;
  }

  const participants = exchange.participants || [];
  const restrictions = exchange.restrictedPairs || [];

  function addRestriction(e) {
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

    const updatedExchange = {
      ...exchange,
      restrictedPairs: [...restrictions, [person1, person2]],
      assignments: null
    };

    saveExchange(updatedExchange);
    setPerson1('');
    setPerson2('');
    setMessage('Restricted pair added successfully.');
  }

  function saveExchange(updatedExchange) {
    const updated = exchanges.map(item =>
      item.id === exchange.id ? updatedExchange : item
    );

    updateExchanges(updated);
    setActiveExchange(updatedExchange);
  }

  function removeRestriction(index) {
    const updatedExchange = {
      ...exchange,
      restrictedPairs: restrictions.filter((_, i) => i !== index),
      assignments: null
    };

    saveExchange(updatedExchange);
    setMessage('Restriction removed.');
    setError('');
  }

  function generateDraw() {
    setError('');
    setMessage('');

    if (participants.length < 2) {
      setError('At least two participants are required.');
      return;
    }

    const names = participants.map(person => person.name);
    const blocked = new Set();

    restrictions.forEach(([a, b]) => {
      blocked.add(`${a}|${b}`);
      blocked.add(`${b}|${a}`);
    });

    const assignments = {};
    const used = new Set();

    function assign(index) {
      if (index === names.length) return true;

      const giver = names[index];

      const choices = names
        .filter(name =>
          name !== giver &&
          !used.has(name) &&
          !blocked.has(`${giver}|${name}`)
        )
        .sort(() => Math.random() - 0.5);

      for (const receiver of choices) {
        assignments[giver] = receiver;
        used.add(receiver);

        if (assign(index + 1)) return true;

        delete assignments[giver];
        used.delete(receiver);
      }

      return false;
    }

    if (!assign(0)) {
      setError(
        'No valid draw is possible with these restrictions. Remove a restriction and try again.'
      );
      return;
    }

    const updatedExchange = {
      ...exchange,
      assignments
    };

    saveExchange(updatedExchange);
    setMessage('Secret Santa draw generated successfully!');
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
          <select value={person1} onChange={e => setPerson1(e.target.value)}>
            <option value="">Select first person</option>
            {participants.map(person => (
              <option key={person.name} value={person.name}>
                {person.name}
              </option>
            ))}
          </select>

          <select value={person2} onChange={e => setPerson2(e.target.value)}>
            <option value="">Select second person</option>
            {participants.map(person => (
              <option key={person.name} value={person.name}>
                {person.name}
              </option>
            ))}
          </select>

          <button type="submit" className="primary-button">
            + Add Restriction
          </button>
        </form>

        {restrictions.length > 0 ? (
          <div className="restriction-list">
            {restrictions.map((pair, index) => (
              <div className="restriction-item" key={index}>
                <span>{pair[0]} ↔ {pair[1]}</span>
                <button onClick={() => removeRestriction(index)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="draw-muted">No restricted pairs added yet.</p>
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
          onClick={generateDraw}
        >
          Generate Secret Santa Draw
        </button>

        {error && <p className="error-message">{error}</p>}
        {message && <p className="draw-success">{message}</p>}

        {exchange.assignments && (
          <div className="draw-generated">
            <h3>✓ Draw generated</h3>
            <p>
              Your assignments have been saved. Each participant should
              view only their own assignment.
            </p>
            <Link to="/my-assignment" className="primary-button full-button">
              View My Assignment →
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default SecretDraw;
