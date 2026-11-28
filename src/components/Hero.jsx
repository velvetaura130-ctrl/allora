
import React from "react";
import { ArrowRight } from "lucide-react";
import "../styles/Hero.css";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <p className="hero-small">
          ✨ YOUR BEAUTY, YOUR STYLE ✨
        </p>

        <h1>
          Discover Your
          <br />
          <span>Beautiful World</span>
        </h1>

        <p className="hero-description">
          Explore beautiful sweets, fancy collections
          and beauty essentials made for you.
        </p>

        <button className="hero-btn">
          SHOP NOW <ArrowRight size={18} />
        </button>

        <p className="hero-note">
          A Little Luxury In Every Moment
        </p>
      </div>

      <div className="hero-decoration">
        <div className="hero-circle">
          
          <strong>ALLORA </strong>
          <small>BEAUTY • STYLE • SWEETS</small>
        </div>
      </div>
    </section>
  );
}
