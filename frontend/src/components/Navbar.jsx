// frontend/src/components/Navbar.jsx

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../css/Navbar.css'; // We will create this

const Navbar = () => {
  const navigate = useNavigate();

  // Check if a token exists in session storage
  const token = sessionStorage.getItem('token');

  const handleLogout = () => {
    // 1. Remove the token
    sessionStorage.removeItem('token');
    // 2. Redirect to the login page
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">Leave App</Link>
      <div className="navbar-links">
        {/* This is a ternary operator (a quick if/else).
          IF 'token' exists, show the Logout button.
          ELSE (:) show the Login and Register links.
        */}
        {token ? (
          <>
            {/* We use a button here because logging out is an 'action' */}
            <button onClick={handleLogout} className="nav-button">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-link">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;