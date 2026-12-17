
import { Link, Navigate } from 'react-router-dom';
import { useExchange } from '../context/ExchangeContext';

function Dashboard() {
  const { activeExchange, exchanges, currentParticipant } = useExchange();

  // Use the active exchange, or the most recently created exchange.
  const exchange = activeExchange || exchanges[exchanges.length - 1];

  if (!exchange) {
    return <Navigate to="/create-exchange" replace />;
  }

  const features = [
    {
      icon: '👥',
      title: 'Participants',
      description: 'View everyone who joined your exchange.',
      path: '/participants'
    },
    {
      icon: '💝',
      title: 'Wishlists',
      description: 'Add and manage your gift preferences.',
      path: '/wishlist'
    },
    {
      icon: '🎲',
      title: 'Secret Draw',
      description: 'Generate Secret Santa assignments.',
      path: '/secret-draw'
    },
    {
      icon: '🎁',
      title: 'My Assignment',
      description: 'Discover the person you need to surprise.',
      path: '/my-assignment'
    }
  ];

  return (
    <main className="dashboard-page">
      <div className="dashboard-header">
        <span className="form-eyebrow">YOUR SECRET SANTA SPACE</span>
        <h1>Welcome to your Dashboard 🎄</h1>
        <p>Everything you need for your gift exchange, all in one place.</p>
      </div>

      <section className="dashboard-summary">
        <div className="summary-card">
          <span>🎄</span>
          <p>Exchange Name</p>
          <h3>{exchange.groupName}</h3>
        </div>

        <div className="summary-card">
          <span>🎁</span>
          <p>Gift Budget</p>
          <h3>₹{exchange.budget}</h3>
        </div>

        <div className="summary-card">
          <span>📅</span>
          <p>Exchange Date</p>
          <h3>{exchange.date}</h3>
        </div>

        <div className="summary-card">
          <span>👥</span>
          <p>Participants</p>
          <h3>{exchange.participants.length}</h3>
        </div>
      </section>

      <section className="dashboard-invitation">
        <div>
          <span>YOUR INVITATION CODE</span>
          <h2>{exchange.code}</h2>
          <p>Share this code with friends so they can join.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigator.clipboard.writeText(exchange.code)}
        >
          Copy Code 📋
        </button>
      </section>

      <section className="dashboard-welcome">
        <h2>Hello, {currentParticipant || exchange.organizer}! 👋</h2>
        <p>Ready to make someone's Christmas extra special?</p>
      </section>

      <section className="dashboard-features">
        <h2>Manage Your Exchange</h2>

        <div className="dashboard-grid">
          {features.map(feature => (
            <Link
              to={feature.path}
              className="dashboard-feature-card"
              key={feature.path}
            >
              <span>{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <strong>Open →</strong>
            </Link>
          ))}
        </div>
      </section>

      <div className="dashboard-back">
        <Link to="/">← Back to Home</Link>
      </div>
    </main>
  );
}

export default Dashboard;
