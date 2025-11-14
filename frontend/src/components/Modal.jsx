// frontend/src/components/Modal.jsx

import React from 'react';
import '../css/Modal.css'; // We'll create this CSS

const Modal = ({ isOpen, onClose, children }) => {
  // If the modal isn't open, render nothing.
  if (!isOpen) {
    return null;
  }

  // Stop click from bubbling up from the content
  const handleContentClick = (e) => {
    e.stopPropagation();
  };

  return (
    // The overlay
    <div className="modal-overlay" onClick={onClose}>
      {/* The modal content */}
      <div className="modal-content" onClick={handleContentClick}>
        <button className="modal-close-button" onClick={onClose}>
          &times;
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;