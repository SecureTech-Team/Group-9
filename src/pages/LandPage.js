import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/Land.css";

const Home = () => {
  const navigate = useNavigate();

  // Static support: mailto üçün (backend yoxdur)
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const supportMailto = useMemo(() => {
    const subject = encodeURIComponent("RansomGuard Support");
    const body = encodeURIComponent(
      `From: ${email || "(not provided)"}\n\nMessage:\n${message || ""}`
    );
    // Burda istəsən support mailini dəyiş: support@ransomguard.local və ya öz mailin
    return `mailto:support@ransomguard.local?subject=${subject}&body=${body}`;
  }, [email, message]);

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    // tam static: mail app açılır
    window.location.href = supportMailto;
    setEmail("");
    setMessage("");
  };

  const handleReadMore = (e) => {
    e.preventDefault();
    // static placeholder — sonradan /blog route verə bilərsən
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-overlay" />
        </div>

        <div className="hero-content">
          <h1 className="hero-title">Welcome to RansomGuard</h1>
          <p className="hero-subtitle">
            Your Ultimate Ransomware Simulation and Detection Platform
          </p>

          <button
            onClick={() => navigate("/login")}
            className="hero-login-button gradient-button"
          >
            Login
          </button>
        </div>

        {/* Floating orbs */}
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
        <div className="orb orb-4" />
        <div className="orb orb-5" />
        <div className="orb orb-6" />
      </section>

      {/* Main Content */}
      <div className="content-wrapper">
        {/* About */}
        <section className="content-section">


          <h2 className="section-title">About RansomGuard</h2>

          <div className="section-content">
            <p>
              RansomGuard is a comprehensive platform designed for SOC analysts
              to simulate ransomware attacks, detect threats, review logs, manage
              backups, and respond to incidents in a safe environment.
            </p>
            <p>
              This project focuses on ransomware awareness and defense strategies,
              offering hands-on experience with attack simulation and detection
              mechanisms.
            </p>
          </div>
        </section>

        {/* How to use */}
        <section className="content-section">
          <h2 className="section-title">How to Use RansomGuard</h2>
          <div className="section-content">
            <ol className="steps-list">
              <li><strong>Login:</strong> Access the platform through the login page.</li>
              <li><strong>Select Environment:</strong> Choose Lab / Simulation mode.</li>
              <li><strong>Simulate Attack:</strong> Run controlled ransomware simulations.</li>
              <li><strong>Monitor:</strong> Track activity and file changes via dashboard.</li>
              <li><strong>Review Logs:</strong> Analyze logs to improve detection skills.</li>
            </ol>

            <div className="placeholder-expansion">
              <p className="placeholder-text">
                Future expansion: Tutorials and screenshots can be added here.
              </p>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="content-section">
          <h2 className="section-title">What Users Say</h2>
          <div className="testimonials-grid">
            {[
              {
                quote:
                  "RansomGuard revolutionized our SOC training! The realistic simulation environment helped our team understand ransomware attacks better than any theoretical course.",
                author: "— Sarah Chen, SOC Analyst, University X",
              },
              {
                quote:
                  "As a cybersecurity student, RansomGuard provided hands-on experience that textbooks simply couldn't match. The detection and response features are incredibly intuitive.",
                author: "— Marcus Rodriguez, Cybersecurity Student",
              },
              {
                quote:
                  "The platform's ability to simulate real-world ransomware scenarios in a safe environment is invaluable.",
                author: "— Dr. James Wilson, Security Researcher",
              },
              {
                quote:
                  "RansomGuard's comprehensive logging and monitoring capabilities make it perfect for educational purposes.",
                author: "— Lisa Park, IT Security Instructor",
              },
              {
                quote:
                  "The intuitive interface and powerful simulation tools make RansomGuard essential for improving ransomware defense skills.",
                author: "— Alex Thompson, Security Engineer",
              },
              {
                quote:
                  "Realistic attack scenarios provide invaluable hands-on experience without the risks of real-world testing.",
                author: "— Maria Garcia, CISO, TechCorp",
              },
            ].map((t, idx) => (
              <div className="testimonial-card" key={idx}>
                <div className="testimonial-rating">⭐⭐⭐⭐⭐</div>
                <p className="testimonial-quote">"{t.quote}"</p>
                <p className="testimonial-author">{t.author}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Blog & News (static) */}
        <section className="content-section">
          <h2 className="section-title">Latest Ransomware News</h2>
          <div className="blog-grid">
            {[
              {
                img: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80",
                alt: "Ransomware Trends",
                title: "Top Ransomware Trends in 2025",
                desc:
                  "Explore emerging threats like AI-powered ransomware, double extortion tactics, and supply chain attacks.",
              },
              {
                img: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&q=80",
                alt: "Cybersecurity Defense",
                title: "Best Practices for Ransomware Prevention",
                desc:
                  "Backups, employee training, segmentation, and MFA—key steps to reduce ransomware risk.",
              },
              {
                img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
                alt: "SOC Operations",
                title: "SOC Team Training with Simulation Platforms",
                desc:
                  "Simulation helps analysts practice incident response without risking production systems.",
              },
              {
                img: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80",
                alt: "Cyber Threat Intelligence",
                title: "The Future of Cyber Threat Intelligence",
                desc:
                  "How ML/AI is changing threat intel and helping teams stay ahead of ransomware gangs.",
              },
            ].map((b, idx) => (
              <div className="blog-card" key={idx}>
                <div className="blog-image">
                  <img src={b.img} alt={b.alt} loading="lazy" />
                </div>
                <div className="blog-content">
                  <h3 className="blog-title">{b.title}</h3>
                  <p className="blog-description">{b.desc}</p>
                  <a
                    href="#"
                    onClick={handleReadMore}
                    className="blog-read-more gradient-button"
                  >
                    Read More
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* About Us */}
        <section className="content-section">
          <h2 className="section-title">About Us</h2>
          <div className="section-content">
            <p>
              RansomGuard is a university cybersecurity project focused on ransomware training and education.
            </p>
            <p>
              Our mission is to bridge the gap between theory and hands-on practice with safe simulation.
            </p>
          </div>
        </section>

        {/* Support (static mailto) */}
        <section className="content-section">
          <h2 className="section-title">Support</h2>
          <div className="section-content">
            <div className="support-container">
              <form onSubmit={handleSupportSubmit} className="support-form">
                <div className="form-group">
                  <input
                    type="email"
                    placeholder="Your Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <textarea
                    placeholder="Your Message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    rows="5"
                    className="form-textarea"
                  />
                </div>

                <button type="submit" className="gradient-button">
                  Send Message
                </button>

                {/* əlavə olaraq mailto link göstərmək istəsən */}
                <div className="support-hint">
                  <a href={supportMailto} onClick={(e) => { /* optional */ }}>
                    Or email us directly
                  </a>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="home-footer">
        <p>&copy; 2025 RansomGuard. All rights reserved.</p>
        <p className="footer-warning">⚠️ Authorized personnel only</p>
      </footer>
    </div>
  );
};

export default Home;
