// frontend/src/components/LeaveList.jsx

import React from 'react';
import '../css/LeaveList.css';

// 1. Accept the new 'onCancel' prop
const LeaveList = ({ leaves, onCancel }) => {
  if (!leaves || leaves.length === 0) {
    return (
      <div className="leave-list-container">
        <h3>Your Leave Requests</h3>
        <p>You have not submitted any leave requests yet.</p>
      </div>
    );
  }

  return (
    <div className="leave-list-container">
      <h3>Your Leave Requests</h3>
      <table className="leave-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Reason</th>
            <th>Status</th>
            <th>Action</th> {/* 2. Add new header for the button */}
          </tr>
        </thead>
        <tbody>
          {leaves.map((leave) => (
            <tr key={leave.id}>
              <td>{leave.leave_type}</td>
              <td>{leave.start_date}</td>
              <td>{leave.end_date}</td>
              <td className="reason-cell">{leave.reason}</td>
              <td>
                <span className={`status status-${leave.status.toLowerCase()}`}>
                  {leave.status}
                </span>
              </td>
              {/* 3. This is the new cell with the button */}
              <td className="action-cell">
                {/* We only show the button if the status is "Pending" */}
                {leave.status === 'Pending' && (
                  <button
                    onClick={() => onCancel(leave.id)} // Call the handler
                    className="cancel-button"
                  >
                    Cancel
                  </button>
                ) || <span className="no-action">-</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeaveList;