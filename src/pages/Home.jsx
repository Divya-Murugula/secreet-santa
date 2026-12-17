
import { Link } from 'react-router-dom';

function Home() {
  return (
    <>
      <main className="hero">
        <div className="hero-content">
          <div className="tagline">
            <span>✦</span> MAKE THIS CHRISTMAS MAGICAL
          </div>

          <h1>
            Give a little.
            <br />
            <span>Love a lot.</span>
          </h1>

          <p className="description">
            Bring your favorite people together for a magical
            Secret Santa exchange. Create your group, invite
            your friends and let the surprises begin!
          </p>

          <div className="hero-actions">
            <Link to="/create-exchange" className="primary-button">
              Create an Exchange <span>→</span>
            </Link>

            <Link to="/join-exchange" className="secondary-button">
              Join an Exchange
            </Link>
          </div>

          <div className="trust-line">
            <span>🎁</span>
            <span>Easy to organize</span>
            <i>•</i>
            <span>🔒</span>
            <span>Secret and special</span>
          </div>
        </div>

        <div className="hero-art">
          <div className="art-circle"></div>
          <div className="floating-star star-one">✦</div>
          <div className="floating-star star-two">✧</div>
          <div className="floating-gift gift-one">🎁</div>
          <div className="floating-gift gift-two">🎄</div>
          <div className="main-gift">🎁</div>

          <div className="art-caption">
            <span>Made for sharing</span>
            <strong>Moments that matter ❤️</strong>
          </div>
        </div>
      </main>

      <section className="features">
        <div className="section-heading">
          <span>THE MAGIC IS SIMPLE</span>
          <h2>Everything for a perfect exchange</h2>
        </div>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon red-icon">🎄</div>
            <h3>Create your group</h3>
            <p>Set your budget, choose a date and start your exchange.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon green-icon">💌</div>
            <h3>Invite your people</h3>
            <p>Share your unique invitation code with friends and family.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon gold-icon">🎁</div>
            <h3>Spread the joy</h3>
            <p>Bring everyone together for a memorable gift exchange.</p>
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;
