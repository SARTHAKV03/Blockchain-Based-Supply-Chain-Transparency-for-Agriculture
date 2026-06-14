import React from 'react';
import { Spinner, Container } from 'react-bootstrap';

interface LoadingSpinnerProps {
  size?: 'sm';
  variant?: string;
  message?: string;
  fullScreen?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size,
  variant = 'primary',
  message = 'Loading...',
  fullScreen = false,
}) => {
  const spinnerElement = (
    <div className="d-flex flex-column align-items-center justify-content-center">
      <Spinner
        animation="border"
        variant={variant}
        size={size}
        role="status"
        aria-hidden="true"
      />
      {message && (
        <span className="mt-3 text-muted" role="status" aria-live="polite">
          {message}
        </span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <Container
        fluid
        className="d-flex align-items-center justify-content-center"
        style={{
          minHeight: '100vh',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          zIndex: 9999,
        }}
      >
        {spinnerElement}
      </Container>
    );
  }

  return (
    <div className="text-center p-4">
      {spinnerElement}
    </div>
  );
};

// Component for inline loading states
export const InlineLoader: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="d-flex align-items-center">
    <Spinner
      animation="border"
      size="sm"
      className="me-2"
      role="status"
      aria-hidden="true"
    />
    <span>{message}</span>
  </div>
);

// Component for button loading states
export const ButtonLoader: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <>
    <Spinner
      as="span"
      animation="border"
      size="sm"
      role="status"
      aria-hidden="true"
      className="me-2"
    />
    {message}
  </>
);