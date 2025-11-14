// frontend/src/components/StatsDisplay.jsx

import React from 'react';
import '../css/StatsDisplay.css'; // We'll create this CSS

// We pass the 'stats' object as a prop
const StatsDisplay = ({ stats }) => {
  // Handle the case where stats are still loading
  if (!stats) {
    return <div className="stats-container">Loading stats...</div>;
  }

  return (
    <div className="stats-container">
      <div className="stat-card main">
        <span className="stat-value">{stats.remaining_days}</span>
        <span className="stat-label">Days Remaining (This Year)</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{stats.total_days_approved}</span>
        <span className="stat-label">Days Approved</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{stats.total_pending}</span>
        <span className="stat-label">Days Pending</span>
      </div>
      <div className="stat-card secondary">
        <span className="stat-value">{stats.yearly_limit}</span>
        <span className="stat-label">Annual Limit</span>
      </div>
    </div>
  );
};

export default StatsDisplay;