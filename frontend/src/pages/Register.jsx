// frontend/src/pages/Register.jsx

import React, { useState } from 'react';
import { Link } from 'react-router-dom'; // For linking to the login page

// We'll create this CSS file next
import '../css/AuthForm.css'; 

const Register = () => {
  // --- State ---
  // We use 'useState' to hold the data from our form fields.
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // State for messages
  const [message, setMessage] = useState(''); // For success/error messages

  // --- Handlers ---
  const handleSubmit = async (e) => {
    // 1. Prevent the browser from refreshing the page
    e.preventDefault(); 

    // 2. Clear any previous messages
    setMessage('');

    // 3. --- API Call ---
    // We use 'fetch' to send a POST request to our backend.
    try {
      const response = await fetch('http://127.0.0.1:8000/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json', // Tell the server we're sending JSON
        },
        // 'body' is the data we send. We must 'stringify' our JS object.
        body: JSON.stringify({
          email: email,
          username: username,
          password: password,
        }),
      });

      // 4. Handle the response
      const data = await response.json();

      if (response.ok) {
        // 'response.ok' means a 2xx status code (e.g., 201 Created)
        setMessage(`Registration successful! Welcome, ${data.username}. You can now log in.`);
        // Clear the form (optional)
        setEmail('');
        setUsername('');
        setPassword('');
      } else {
        // Handle errors (e.g., 400 Bad Request)
        // 'data.detail' is the error message we sent from FastAPI
        setMessage(`Registration failed: ${data.detail}`);
      }
    } catch (error) {
      // Handle network errors (e.g., server is down)
      console.error('Network error:', error);
      setMessage('Registration failed. Please try again later.');
    }
  };

  // --- JSX (The Form) ---
  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Register</h2>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)} // Update state on change
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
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

        <button type="submit" className="auth-button">Register</button>

        {/* Display our message here */}
        {message && <p className="message">{message}</p>}

        <p className="toggle-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;