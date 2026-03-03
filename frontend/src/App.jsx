import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import StudentLogin from './pages/StudentLogin';
import StudentExam from './pages/StudentExam';

function App() {
  const [admin, setAdmin] = useState(null);

  const handleAdminLogin = (adminData) => {
    console.log("Admin Login Success:", adminData);
    setAdmin(adminData);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Home Page */}
        <Route path="/" element={<HomePage />} />

        {/* Student Routes */}
        <Route path="/student" element={<StudentLogin />} />
        <Route path="/student/exam" element={<StudentExam />} />

        {/* Admin Routes */}
        <Route path="/admin/login" element={
          !admin ? (
            <AdminLogin onLoginSuccess={handleAdminLogin} />
          ) : (
            <Navigate to="/admin/dashboard" replace />
          )
        } />

        <Route path="/admin/dashboard" element={
          admin ? (
            <AdminDashboard admin={admin} />
          ) : (
            <Navigate to="/admin/login" replace />
          )
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
