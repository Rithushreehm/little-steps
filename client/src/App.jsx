
import './App.css'

function App() {
  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <h2 className="logo">🌱 Little Steps</h2>

        <div className="nav-links">
          <a href="#">Home</a>
          <a href="#services">Find Childcare</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="nav-buttons">
          <button className="login-btn">Login</button>
          <button className="register-btn">Get Started</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <span className="tagline">CARE THAT NEVER STOPS</span>

          <h1>
            Every Little Step
            <br />
            Deserves <span>Big Care.</span>
          </h1>

          <p>
            Find trusted childcare, daycare and crèche services
            whenever your family needs them. Quality care,
            available 24 hours a day.
          </p>

          <div className="hero-buttons">
            <button className="primary-btn">Find Childcare →</button>
            <button className="secondary-btn">Explore Services</button>
          </div>

          <div className="trust-text">
            ❤️ Safe care. Happy children. Peaceful parents.
          </div>
        </div>

        <div className="hero-image">
          <div className="image-placeholder">
            <span>🧸</span>
            <h3>A Safe Place to Grow</h3>
            <p>Care, comfort and happiness</p>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="services" id="services">
        <h2>Childcare That Fits Your Life</h2>
        <p>Flexible care options for every family's needs.</p>

        <div className="service-cards">
          <div className="service-card">
            <span>☀️</span>
            <h3>Daycare</h3>
            <p>Reliable daytime care for your little ones.</p>
          </div>

          <div className="service-card">
            <span>🌙</span>
            <h3>Night Care</h3>
            <p>Trusted care during evening and night hours.</p>
          </div>

          <div className="service-card">
            <span>🕒</span>
            <h3>24×7 Care</h3>
            <p>Flexible childcare whenever you need it.</p>
          </div>

          <div className="service-card">
            <span>🚨</span>
            <h3>Emergency Care</h3>
            <p>Find childcare support for unexpected needs.</p>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="about" id="about">
        <h2>Little Steps, Big Trust</h2>
        <p>
          We connect parents with childcare providers to make
          finding safe, convenient and reliable childcare easier.
        </p>
      </section>

      {/* Footer */}
      <footer id="contact">
        <h2>🌱 Little Steps</h2>
        <p>Every child deserves care, comfort and a happy beginning.</p>
        <p>© 2026 Little Steps. All rights reserved.</p>
      </footer>

    </div>
  )
}

export default App
