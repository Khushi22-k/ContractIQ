import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Link to="/" className="logo">
          Contract<span className="accent">IQ</span>
        </Link>
      </div>
      <div className="navbar-center">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/upload">Upload Contract</Link>
        <Link to="/contractiqchat">Chat</Link>
        <Link to="/reports">Reports</Link>
      </div>
      <div className="navbar-right">
        <button className="profile-btn">
          <Link to="/profile">Profile</Link>
        </button>
       </div>
    </nav>
  );
};

export default Navbar;
