
import React from "react";
import "../styles/Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">

        <div className="footer-brand">
          <h2>ALLORA <span> </span></h2>

          <div className="footer-line"></div>

          <p>
            A little luxury in every moment.
            Discover sweets, fashion and beauty
            all in one beautiful place.
          </p>

          <div className="footer-socials">

            <a
              href="https://instagram.com/yourusername"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="social-icon instagram"
            >
              <svg viewBox="0 0 24 24">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>

            <a
              href="https://wa.me/94XXXXXXXXX"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="social-icon whatsapp"
            >
              <svg viewBox="0 0 24 24">
                <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3 20l.8-4.7A8.5 8.5 0 1 1 20.5 11.8Z" />
                <path d="M8.5 8.5c.3-.5.6-.5.9-.5h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.5.9 1.3 1.6 2.2 2 .2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.7.8c.2.1.4.3.4.5 0 .4-.2 1.2-.7 1.6-.5.5-1.2.7-1.9.6-1.1-.2-2.5-.8-4-2.1-1.3-1.2-2.2-2.7-2.4-3.8-.2-.8.1-1.6.7-2.1Z" />
              </svg>
            </a>

            <a
              href="mailto:your@email.com"
              aria-label="Email"
              className="social-icon email"
            >
              <svg viewBox="0 0 24 24">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 7 9-7" />
              </svg>
            </a>

            <a
              href="https://facebook.com/yourusername"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="social-icon facebook"
            >
              <svg viewBox="0 0 24 24">
                <path
                  d="M14 8h3V4h-3c-3 0-5 2-5 5v2H6v4h3v5h4v-5h3l1-4h-4V9c0-.7.3-1 1-1Z"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
            </a>

          </div>
        </div>

        <div className="footer-links">
          <h3>Explore</h3>
          <a href="/">Home</a>
          <a href="#sweets">Sweets</a>
          <a href="#fancy">Fancy</a>
          <a href="#cosmetics">Cosmetics</a>
        </div>

        <div className="footer-links">
          <h3>Customer Care</h3>
          <a href="#contact">Contact Us</a>
          <a href="#shipping">Shipping Policy</a>
          <a href="#returns">Returns</a>
          <a href="#faq">FAQs</a>
        </div>

        <div className="footer-links footer-promise">
          <h3>Our Promise</h3>
          <p>✦ Beautiful Collections</p>
          <p>✦ Quality Products</p>
          <p>✦ Customer Happiness</p>
          <p>✦ A Touch of Luxury</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 ALLORA. All Rights Reserved.</p>
        <span>BEAUTY · STYLE · SWEETS</span>
      </div>
    </footer>
  );
}
