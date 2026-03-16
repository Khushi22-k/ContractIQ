import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import './Dashboard.css';

const Dashboard = () => {
  const [llmSummary, setLlmSummary] = useState('');

  useEffect(() => {
    // Load LLM summary from localStorage on component mount
    const storedSummary = localStorage.getItem('llm_summary');
    if (storedSummary) {
      setLlmSummary(storedSummary);
    }
  }, []);

  const handleDismissSummary = () => {
    setLlmSummary('');
    localStorage.removeItem('llm_summary');
  };

  return (
    <div className="dashboard-page">
      <Navbar />
      <main className="dashboard-main">
        <h1>Dashboard</h1>
        <div className="dashboard-content">
          <h3>For analysis upload your document here.</h3>
        </div>
      </main>
      
      {/* LLM Summary Card - Displayed at the top of footer */}
      {llmSummary && (
        <div style={{
          position: 'fixed',
          bottom: '60px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '90%',
          maxWidth: '800px',
          background: 'linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%)',
          border: '1px solid #f9a8d4',
          borderRadius: '16px',
          padding: '20px',
          boxShadow: '0 8px 32px rgba(236, 72, 153, 0.2)',
          zIndex: 1000,
          animation: 'slideUp 0.3s ease-out',
        }}>
          <style>{`
            @keyframes slideUp {
              from { opacity: 0; transform: translateX(-50%) translateY(20px); }
              to { opacity: 1; transform: translateX(-50%) translateY(0); }
            }
          `}</style>
          
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
            borderBottom: '1px solid #fce7f3',
            paddingBottom: '10px'
          }}>
            <h3 style={{
              margin: 0,
              color: '#be185d',
              fontSize: '16px',
              fontWeight: '600',
              fontFamily: "'Lora', serif",
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span>📋</span> Contract Analysis Summary
            </h3>
            <button
              onClick={handleDismissSummary}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#c084ac',
                fontSize: '18px',
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: '6px',
                transition: 'background 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(236, 72, 153, 0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              ✕
            </button>
          </div>
          
          <div style={{
            maxHeight: '300px',
            overflowY: 'auto',
            paddingRight: '10px'
          }}>
            <pre style={{
              margin: 0,
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
              fontFamily: "'Lora', serif",
              fontSize: '14px',
              lineHeight: '1.6',
              color: '#3d1a2e'
            }}>
              {llmSummary}
            </pre>
          </div>
        </div>
      )}
      
      <Footer />
    </div>
  );
};

export default Dashboard;
