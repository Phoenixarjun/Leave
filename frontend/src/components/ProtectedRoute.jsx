// frontend/src/components/ProtectedRoute.jsx

import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  // 1. Check for the token
  const token = sessionStorage.getItem('token');

  // 2. If no token, redirect to /login
  if (!token) {
    // 'Navigate' is a component from React Router
    // that performs a redirect.
    return <Navigate to="/login" replace />;
  }

  // 3. If there is a token, render the 'children'
  //    (In our case, the 'children' will be the Dashboard component)
  return children;
};

export default ProtectedRoute;