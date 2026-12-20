
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

function JoinExchange() {
  const { joinExchange } = useExchange();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    code: ''
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: name === 'code'
        ? value.toUpperCase().replace(/[^A-Z0-9]/g, '')
        : value
    });

    setMessage('');
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setMessage('');

    try {
      const result = await joinExchange(
        form.name.trim(),
        form.code.trim().toUpperCase()
      );

      if (!result.success) {
        setMessage(result.error);
        return;
      }

      // Open Wishlist immediately after joining
      navigate('/wishlist', { replace: true });

    } catch (error) {
      setMessage(
        error.message || 'Unable to join the exchange. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="form-page">
      <div className="form-card">
        <Link to="/" className="back-link">
          ← Back to home
        </Link>

        <div className="form-emoji">💌</div>

        <span className="form-eyebrow">YOU'RE INVITED!</span>

        <h2>Join an exchange</h2>

        <p className="form-description">
          Enter the invitation code your organizer shared with you.
        </p>

        <form onSubmit={handleSubmit}>
          <label>Your Name</label>

          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleChange}
            maxLength={40}
            required
          />

          <label>Invitation Code</label>

          <input
            type="text"
            name="code"
            className="code-input"
            placeholder="Enter 8-character code"
            value={form.code}
            onChange={handleChange}
            maxLength={8}
            minLength={8}
            required
          />

          {message && (
            <p className="error-message">{message}</p>
          )}

          <button
            type="submit"
            className="primary-button full-button"
            disabled={loading}
          >
            {loading ? 'Joining...' : 'Join the Celebration →'}
          </button>
        </form>
      </div>
    </main>
  );
}

export default JoinExchange;
