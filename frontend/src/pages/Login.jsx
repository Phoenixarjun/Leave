// frontend/src/pages/Login.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../css/AuthForm.css'; 

const Login = () => {
  // --- State ---
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  // --- Router Navigation ---
  // We get the 'navigate' function from React Router
  // to redirect the user after a successful login.
  const navigate = useNavigate();

  // --- Handlers ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    // --- 🛡️ Critical Difference! ---
    // Our FastAPI /login endpoint expects 'form data' (OAuth2PasswordRequestForm),
    // NOT JSON. We must send the data in a different format.
    // We use 'URLSearchParams' to build 'application/x-www-form-urlencoded' data.
    const formData = new URLSearchParams();
    formData.append('username', email); // Our API expects the 'email' in the 'username' field
    formData.append('password', password);

    try {
      const response = await fetch('http://127.0.0.1:8000/login', {
        method: 'POST',
        headers: {
          // This header is crucial for form data
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData, // Send the 'formData' object, not JSON.stringify
      });

      const data = await response.json();

      if (response.ok) {
        // --- 🔒 Token Storage ---
        // Login was successful! We got a token.
        // We need to store it so we can use it for future requests.
        setMessage('Login successful! Redirecting...');
        
        // See explanation below about storage options
        sessionStorage.setItem('token', data.access_token);
        
        // Redirect to the dashboard after 1 second
        setTimeout(() => {
          navigate('/'); // Navigate to the root (Dashboard)
        }, 1000);

      } else {
        // Handle errors (e.g., 401 Unauthorized)
        setMessage(`Login failed: ${data.detail}`);
      }
    } catch (error) {
      console.error('Network error:', error);
      setMessage('Login failed. Please try again later.');
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Login</h2>

        <div className="form-group">
          <label htmlFor="email">Email (as username)</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="auth-button">Login</button>

        {message && <p className="message">{message}</p>}

        <p className="toggle-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </form>
    </div>
  );
};

export default Login;