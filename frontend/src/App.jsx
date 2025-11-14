// frontend/src/App.jsx

import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Import layout components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Import our pages
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard'; // 1. Import Dashboard

// Import our guard
import ProtectedRoute from './components/ProtectedRoute'; // 2. Import ProtectedRoute

function App() {
  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* 3. This is the new, protected route */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;