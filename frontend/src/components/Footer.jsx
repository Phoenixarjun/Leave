// frontend/src/components/Footer.jsx

import React from 'react';
import '../css/Footer.css'; // We will create this

const Footer = () => {
  return (
    <footer className="footer">
      <p>&copy; {new Date().getFullYear()} Leave App. All rights reserved.</p>
    </footer>
  );
};

export default Footer;