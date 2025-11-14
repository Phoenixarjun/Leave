// frontend/src/pages/Dashboard.jsx

import React, { useState, useEffect } from 'react';
import LeaveForm from '../components/LeaveForm';
import LeaveList from '../components/LeaveList';
import StatsDisplay from '../components/StatsDisplay';
import Modal from '../components/Modal'; // Import Modal
import '../css/Dashboard.css';

const Dashboard = () => {
  // State for data
  const [leaves, setLeaves] = useState([]);
  const [stats, setStats] = useState(null);
  const [user, setUser] = useState(null); // State for user
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for UI
  const [processing, setProcessing] = useState(false);
  const [processMessage, setProcessMessage] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false); // State for modal

  // --- Function to fetch user info ---
  const fetchUser = async (token) => {
    try {
      const response = await fetch('http://127.0.0.1:8000/users/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data); // Save user to state
      } else {
        console.error('Failed to fetch user');
        throw new Error('Failed to fetch user');
      }
    } catch (err) {
      console.error('Network error fetching user');
      throw err; // Re-throw error to be caught by loadDashboard
    }
  };

  // --- Function to fetch stats ---
  const fetchStats = async (token) => {
    try {
      const response = await fetch('http://127.0.0.1:8000/users/me/stats', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data); // Save stats to state
      } else {
        console.error("Failed to fetch stats");
        throw new Error('Failed to fetch stats');
      }
    } catch (err) {
      console.error("Network error fetching stats");
      throw err;
    }
  };

  // --- Function to fetch leaves ---
  const fetchLeaves = async (token) => {
    try {
      const response = await fetch('http://127.0.0.1:8000/leaves', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setLeaves(data);
      } else {
        const data = await response.json();
        setError(data.detail || 'Failed to fetch leaves.');
        throw new Error('Failed to fetch leaves');
      }
    } catch (err) {
      setError('A network error occurred.');
      throw err;
    }
  };

  // --- useEffect to load all dashboard data ---
  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError(null);
      
      const token = sessionStorage.getItem('token');
      if (!token) {
        setLoading(false);
        setError('You are not logged in.');
        return;
      }
      
      try {
        // Run all fetches at the same time for speed
        await Promise.all([
          fetchUser(token),
          fetchLeaves(token),
          fetchStats(token)
        ]);
      } catch (err) {
        // setError is likely already set by one of the functions
        console.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []); // Run once on mount

  // --- Handlers for Modal and Submitting ---
  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const handleLeaveSubmitted = () => {
    const token = sessionStorage.getItem('token');
    fetchLeaves(token); // Refresh list
    fetchStats(token);  // Refresh stats
  };

  // --- Handler for processing leaves ---
  const handleProcessLeaves = async () => {
    setProcessing(true);
    setProcessMessage('');
    const token = sessionStorage.getItem('token');
    
    try {
      const response = await fetch('http://127.0.0.1:8000/leaves/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setProcessMessage(data.message);
        // Refresh BOTH list and stats after processing
        await Promise.all([fetchLeaves(token), fetchStats(token)]);
      } else {
        setProcessMessage(`Processing failed: ${data.detail}`);
      }
    } catch (err) {
      setProcessMessage('A network error occurred.');
    } finally {
      setProcessing(false);
    }
  };

  // --- Handler for cancelling a leave ---
  const handleCancelLeave = async (leaveId) => {
    if (!window.confirm("Are you sure you want to cancel this leave request?")) {
      return;
    }
    const token = sessionStorage.getItem('token');
    setError(null);
    try {
      const response = await fetch(`http://127.0.0.1:8000/leaves/${leaveId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        // Refresh list and stats
        await Promise.all([fetchLeaves(token), fetchStats(token)]);
      } else {
        const data = await response.json();
        setError(data.detail || 'Failed to cancel request.');
      }
    } catch (err) {
      setError('A network error occurred.');
    }
  };

  // --- Main JSX Layout ---
  return (
    <div className="dashboard-container">
      {loading && <p>Loading dashboard...</p>}
      
      {error && <p className="message">{error}</p>}
      
      {!loading && !error && user && (
        <>
          {/* Welcome Banner */}
          <div className="welcome-banner">
            <h2>Welcome, {user.username}!</h2>
            <p>
              This is your personal leave dashboard. You can apply for leave,
              process your pending requests, and track your annual quota.
            </p>
          </div>

          {/* Stats */}
          <StatsDisplay stats={stats} />

          {/* Action Buttons */}
          <div className="dashboard-actions">
            <button className="action-button primary" onClick={handleOpenModal}>
              Apply for Leave
            </button>
            <div className="process-action">
              <button
                onClick={handleProcessLeaves}
                disabled={processing}
                className="action-button secondary"
              >
                {processing ? 'Processing...' : 'Process Pending'}
              </button>
              {processMessage && <span className="process-message">{processMessage}</span>}
            </div>
          </div>

          {/* Leave List */}
          <LeaveList leaves={leaves} onCancel={handleCancelLeave} />
          
          {/* The Modal (hidden by default) */}
          <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
            <LeaveForm 
              onLeaveSubmitted={handleLeaveSubmitted} 
              onClose={handleCloseModal} 
            />
          </Modal>
        </>
      )}
    </div>
  );
};

export default Dashboard;