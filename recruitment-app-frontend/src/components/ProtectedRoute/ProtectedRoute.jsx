import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
  // Check for the user token in local storage
  const token = localStorage.getItem('userToken');

  // If a token exists, allow the user to see the page.
  // The <Outlet /> component renders the actual page component (e.g., Dashboard).
  if (token) {
    return <Outlet />;
  }

  // If no token exists, redirect the user to the /login page.
  return <Navigate to="/login" />;
};

export default ProtectedRoute;