
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

function CreateExchange() {
  const { createExchange } = useExchange();

  const [form, setForm] = useState({
    groupName: '',
    organizer: '',
    budget: '',
    date: ''
  });

  const [createdExchange, setCreatedExchange] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError('');

    try {
      const exchange = await createExchange(form);

      setCreatedExchange({
        ...exchange,
        participants: exchange.participants || []
      });

      setForm({
        groupName: '',
        organizer: '',
        budget: '',
        date: ''
      });

    } catch (err) {
      console.error('Create exchange error:', err);
      setError(err.message || 'Unable to create exchange. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(createdExchange.code);
      setCopied(true);
    } catch {
      setCopied(false);
      alert('Please select and copy the invitation code manually.');
    }
  }

  if (createdExchange) {
    return (
      <main className="form-page">
        <div className="form-card success-card">
          <div className="form-emoji">🎉</div>

          <span className="form-eyebrow">
            YOUR EXCHANGE IS READY
          </span>

          <h2>It's time to celebrate!</h2>

          <p className="form-description">
            Your group <strong>{createdExchange.groupName}</strong> has been created.
            Share this invitation code with your friends.
          </p>

          <div className="invite-box">
            <span>YOUR INVITATION CODE</span>
            <strong>{createdExchange.code}</strong>

            <button className="copy-button" onClick={copyCode}>
              {copied ? '✓ Copied!' : 'Copy Code'}
            </button>
          </div>

          <div className="exchange-info">
            <p>🎁 Budget: ₹{createdExchange.budget}</p>
            <p>📅 Date: {createdExchange.date}</p>
            <p>👥 Participants: {createdExchange.participants?.length ?? 0}</p>
          </div>

          <Link to="/" className="primary-button full-button">
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="form-page">
      <div className="form-card">
        <Link to="/" className="back-link">
          ← Back to home
        </Link>

        <div className="form-emoji">🎄</div>

        <span className="form-eyebrow">
          LET THE MAGIC BEGIN
        </span>

        <h2>Create your exchange</h2>

        <p className="form-description">
          A few details and your Christmas celebration is ready!
        </p>

        <form onSubmit={handleSubmit}>
          <label>Exchange / Group Name</label>
          <input
            type="text"
            name="groupName"
            placeholder="e.g. Office Christmas Party"
            value={form.groupName}
            onChange={handleChange}
            maxLength={60}
            required
          />

          <label>Organizer Name</label>
          <input
            type="text"
            name="organizer"
            placeholder="Enter your name"
            value={form.organizer}
            onChange={handleChange}
            maxLength={40}
            required
          />

          <label>Gift Budget (₹)</label>
          <input
            type="number"
            name="budget"
            placeholder="e.g. 500"
            min="1"
            max="1000000"
            value={form.budget}
            onChange={handleChange}
            required
          />

          <label>Gift Exchange Date</label>
          <input
            type="date"
            name="date"
            min={new Date().toLocaleDateString('en-CA')}
            value={form.date}
            onChange={handleChange}
            required
          />

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            type="submit"
            className="primary-button full-button"
            disabled={loading}
          >
            {loading ? 'Creating Exchange...' : 'Create My Exchange →'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default CreateExchange;
