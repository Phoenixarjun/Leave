// frontend/src/components/LeaveForm.jsx

import React, { useState } from 'react';
import '../css/LeaveForm.css'; // Make sure this CSS file exists

// We pass in onLeaveSubmitted (to refresh data) and onClose (to close the modal)
const LeaveForm = ({ onLeaveSubmitted, onClose }) => {
  // --- State for the form fields ---
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [leaveType, setLeaveType] = useState('Sick'); // Default value
  const [reason, setReason] = useState('');

  // State for messages
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    // 1. Get the token from session storage
    const token = sessionStorage.getItem('token');
    if (!token) {
      setMessage('You are not logged in. Please log in again.');
      return;
    }

    try {
      // 2. Make the API call
      const response = await fetch('http://127.0.0.1:8000/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          start_date: startDate,
          end_date: endDate,
          leave_type: leaveType,
          reason: reason,
        }),
      });

      // 3. Handle the response
      if (response.ok) {
        setMessage('Leave request submitted successfully!');
        // Clear the form
        setStartDate('');
        setEndDate('');
        setLeaveType('Sick');
        setReason('');

        // Callback to tell the Dashboard to refresh data
        if (onLeaveSubmitted) {
          onLeaveSubmitted();
        }
        
        // NEW: Close the modal after a short delay
        setTimeout(() => {
          if (onClose) {
            onClose();
          }
        }, 1000); // Close after 1 second

      } else {
        const data = await response.json();
        // Handle validation errors (e.g., end date before start)
        if (response.status === 400) {
            setMessage(`Submission failed: ${data.detail}`);
        } else {
            setMessage(`Failed to submit: ${data.detail}`);
        }
      }
    } catch (error) {
      console.error('Network error:', error);
      setMessage('A network error occurred. Please try again.');
    }
  };

  return (
    <form className="leave-form" onSubmit={handleSubmit}>
      <h3>Apply for Leave</h3>

      <div className="form-group-row">
        <div className="form-group">
          <label htmlFor="start-date">Start Date</label>
          <input
            type="date"
            id="start-date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="end-date">End Date</label>
          <input
            type="date"
            id="end-date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="leave-type">Leave Type</label>
        <select
          id="leave-type"
          value={leaveType}
          onChange={(e) => setLeaveType(e.target.value)}
        >
          <option value="Sick">Sick Leave</option>
          <option value="Annual">Annual Leave</option>
          <option value="Unpaid">Unpaid Leave</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="reason">Reason</label>
        <textarea
          id="reason"
          rows="4"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          required
        ></textarea>
      </div>

      <button type="submit" className="auth-button">Submit Request</button>

      {message && <p className="message">{message}</p>}
    </form>
  );
};

export default LeaveForm;