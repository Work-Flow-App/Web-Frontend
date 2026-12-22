import React from 'react';
import { useNavigate } from 'react-router-dom';
import { NotFoundState } from '../../components/UI/NotFoundState';
import { authService } from '../../services/api/auth';
import { getRoleFromToken } from '../../utils/jwt';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  const handleGoToDashboard = () => {
    // Get user role from token (same pattern as Layout component)
    const token = authService.getAccessToken();

    if (!token) {
      // If no token, redirect to login
      navigate('/login');
      return;
    }

    const userRole = getRoleFromToken(token);

    // Navigate to appropriate dashboard based on user role
    if (userRole === 'ROLE_COMPANY' || userRole === 'COMPANY') {
      navigate('/company');
    } else if (userRole === 'ROLE_WORKER' || userRole === 'WORKER') {
      navigate('/worker');
    } else {
      // If no valid role found, redirect to login
      navigate('/login');
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <NotFoundState
      fullPage
      showCode
      title="Page not found"
      documentTitle="Page not found"
      message="There's no page at this address. Check it for typos, or head back to your dashboard."
      primaryAction={{ label: 'Go to dashboard', onClick: handleGoToDashboard }}
      secondaryAction={{ label: 'Go back', onClick: handleGoBack }}
    />
  );
};
