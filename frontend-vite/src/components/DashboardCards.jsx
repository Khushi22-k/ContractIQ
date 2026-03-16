import React from 'react';
import './DashboardCards.css';

const DashboardCards = () => {
  return (
    <div className="dashboard-cards">
      <div className="card risk-score-card">
        <h3>Risk Score</h3>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: '70%' }}></div>
        </div>
        <p>Medium Risk</p>
      </div>
      <div className="card missing-clauses-card">
        <h3>Missing Clauses</h3>
        <ul>
          <li>Termination Clause</li>
          <li>Liability Limitation</li>
          <li>Dispute Resolution</li>
        </ul>
      </div>
      <div className="card recommendations-card">
        <h3>Recommendations</h3>
        <ul>
          <li>Add clear payment terms</li>
          <li>Include NDA section</li>
          <li>Specify governing law</li>
        </ul>
      </div>
    </div>
  );
};

export default DashboardCards;
