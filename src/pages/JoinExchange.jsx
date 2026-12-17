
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

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

    setMessage('');
  }

  function handleSubmit(e) {
    e.preventDefault();

    const result = joinExchange(form.name, form.code);

    if (!result.success) {
      setMessage(result.error);
      return;
    }

    navigate('/dashboard');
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
            placeholder="e.g. XMAS25"
            value={form.code}
            onChange={handleChange}
            maxLength={6}
            required
          />

          {message && (
            <p className="error-message">{message}</p>
          )}

          <button type="submit" className="primary-button full-button">
            Join the Celebration →
          </button>
        </form>
      </div>
    </main>
  );
}

export default JoinExchange;
