import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  Camera,
  Check,
  Dumbbell,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Zap
} from "lucide-react";

const features = [
  {
    icon: Dumbbell,
    title: "Smart Workouts",
    description: "Build personalised training plans and track every session."
  },
  {
    icon: Brain,
    title: "AI Fitness Coach",
    description: "Get guidance, recommendations and insights for your goals."
  },
  {
    icon: Camera,
    title: "AI Scan Center",
    description: "Explore food, form, posture, equipment and nutrition scanning."
  },
  {
    icon: BarChart3,
    title: "Progress Analytics",
    description: "Understand your progress through clear statistics and charts."
  },
  {
    icon: Trophy,
    title: "Achievements",
    description: "Earn XP, unlock badges and compete on leaderboards."
  },
  {
    icon: Activity,
    title: "Fitness Community",
    description: "Join clubs, connect with friends and share your progress."
  }
];

const Home = () => {
  return (
    <div className="home-page">
      <header className="public-navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Activity size={22} />
          </span>
          <span>Wotk<span>Flow</span></span>
        </Link>

        <nav className="public-links">
          <a href="#features">Features</a>
          <a href="#scanners">AI Scanning</a>
          <a href="#community">Community</a>
        </nav>

        <div className="navbar-actions">
          <Link to="/login" className="login-link">Log in</Link>
          <Link to="/register" className="primary-button small-button">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={15} />
              YOUR FITNESS JOURNEY, REIMAGINED
            </div>

            <h1>
              Build strength.
              <br />
              <span>Find your flow.</span>
            </h1>

            <p>
              One place for your workouts, nutrition, progress and
              fitness community. Make every step count.
            </p>

            <div className="hero-actions">
              <Link to="/register" className="primary-button">
                Start your journey <ArrowRight size={18} />
              </Link>
              <a href="#features" className="secondary-button">
                Explore features
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-item">
                <Check size={16} /> Personalised training
              </div>
              <div className="trust-item">
                <Check size={16} /> Progress tracking
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-orbit orbit-one"></div>
            <div className="visual-orbit orbit-two"></div>

            <div className="hero-center-icon">
              <Activity size={76} strokeWidth={1.2} />
            </div>

            <div className="floating-card floating-card-top">
              <div className="floating-icon">
                <Zap size={19} />
              </div>
              <div>
                <strong>Daily progress</strong>
                <span>One step at a time</span>
              </div>
            </div>

            <div className="floating-card floating-card-bottom">
              <div className="floating-icon trophy-icon">
                <Trophy size={19} />
              </div>
              <div>
                <strong>Level up</strong>
                <span>Earn XP and achievements</span>
              </div>
            </div>
          </div>
        </section>

        <section className="stats-strip">
          <div>
            <strong>10</strong>
            <span>AI scanning tools</span>
          </div>
          <div>
            <strong>01</strong>
            <span>Fitness platform</span>
          </div>
          <div>
            <strong>24/7</strong>
            <span>Progress tracking</span>
          </div>
          <div>
            <strong>∞</strong>
            <span>Room to improve</span>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="section-label">EVERYTHING CONNECTED</span>
            <h2>Your fitness world, in one place.</h2>
            <p>
              Tools to help you train smarter, understand your progress
              and stay consistent.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <article className="feature-card" key={feature.title}>
                  <div className="feature-icon">
                    <Icon size={23} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <ArrowRight size={17} className="feature-arrow" />
                </article>
              );
            })}
          </div>
        </section>

        <section className="scanner-section" id="scanners">
          <div className="scanner-content">
            <span className="section-label">INTELLIGENT FITNESS TOOLS</span>
            <h2>Meet your AI Scan Center.</h2>
            <p>
              Explore ten dedicated scanning tools designed to help
              you understand food, exercises, nutrition labels,
              equipment and more.
            </p>

            <div className="scanner-checks">
              <span><Check size={16} /> Food and nutrition scanning</span>
              <span><Check size={16} /> Exercise and posture analysis</span>
              <span><Check size={16} /> Real-time rep counting</span>
            </div>

            <Link to="/register" className="primary-button">
              Explore WotkFlow <ArrowRight size={17} />
            </Link>
          </div>

          <div className="scanner-visual">
            <div className="scan-frame">
              <div className="scan-corner top-left"></div>
              <div className="scan-corner top-right"></div>
              <div className="scan-corner bottom-left"></div>
              <div className="scan-corner bottom-right"></div>
              <Camera size={65} strokeWidth={1.2} />
              <span>SMART SCAN CENTER</span>
              <div className="scan-line"></div>
            </div>
            <div className="scan-tag">
              <Sparkles size={15} /> Intelligent tools
            </div>
          </div>
        </section>

        <section className="community-section" id="community">
          <div className="community-icon">
            <Target size={34} />
          </div>
          <span className="section-label">GROW TOGETHER</span>
          <h2>Progress feels better together.</h2>
          <p>
            Join clubs, connect with friends, share achievements
            and challenge yourself through friendly competition.
          </p>
          <Link to="/register" className="primary-button">
            Join the community <ArrowRight size={17} />
          </Link>
        </section>
      </main>

      <footer className="public-footer">
        <Link to="/" className="brand">
          <span className="brand-icon"><Activity size={19} /></span>
          <span>Wotk<span>Flow</span></span>
        </Link>
        <p>Build strength. Find your flow.</p>
        <span>© {new Date().getFullYear()} WotkFlow</span>
      </footer>
    </div>
  );
};

export default Home;