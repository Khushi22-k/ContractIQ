import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to="/" className="logo">ContractIQ</Link>
      </div>
      <div className="navbar-center">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/upload">Upload Contract</Link>
        <Link to="/history">History</Link>
        <Link to="/reports">Reports</Link>
        <Link to="/settings">Settings</Link>
      </div>
      <div className="navbar-right">
        <span className="profile">👤 User</span>
      </div>
    </nav>
  );
}

export default Navbar;
