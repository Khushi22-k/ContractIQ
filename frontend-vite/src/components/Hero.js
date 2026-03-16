import React from 'react';
import { Link } from 'react-router-dom';
import './Hero.css';

function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1>Evaluate Contracts with AI in Seconds</h1>
        <p>AI detects risks, loopholes, missing clauses, and gives improvement suggestions.</p>
        <div className="hero-buttons">
          <Link to="/upload" className="btn-primary">Upload Contract</Link>
          <button className="btn-outline">Try Sample Contract</button>
        </div>
      </div>
    </section>
  );
}

export default Hero;
