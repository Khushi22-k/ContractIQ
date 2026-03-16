import React from 'react';
import './Dashboard.css';

function Dashboard() {
  return (
    <div className="dashboard">
      <div className="sidebar">
        <ul>
          <li>Overview</li>
          <li>Risk Score</li>
          <li>Missing Clauses</li>
          <li>Legal Summary</li>
          <li>Recommendations</li>
          <li>Download Report</li>
        </ul>
      </div>
      <div className="main-content">
        <div className="risk-score-card">
          <h3>Risk Score: 72/100</h3>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: '72%' }}></div>
          </div>
        </div>
        <div className="key-findings">
          <div className="finding-card">Hidden Clauses</div>
          <div className="finding-card">Payment Risks</div>
          <div className="finding-card">Termination Conditions</div>
          <div className="finding-card">Confidentiality Issues</div>
        </div>
        <div className="summary-panel">
          <h3>AI Summary</h3>
          <ul>
            <li>Contract between ABC and XYZ</li>
            <li>Payment terms: Monthly</li>
            <li>Termination: 30 days notice</li>
          </ul>
        </div>
        <div className="risk-highlights">
          <h3>Risk Highlights</h3>
          <p>Sample contract text with <span className="highlight-risky">risky terms</span> highlighted.</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
