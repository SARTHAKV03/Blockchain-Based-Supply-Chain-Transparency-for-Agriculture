import React, { useState } from 'react';
import { Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { forgotPassword, clearError } from '../../store/slices/authSlice';
import { ROUTES } from '../../constants';

interface ForgotPasswordFormData {
  email: string;
}

export const ForgotPasswordForm: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  
  const [formData, setFormData] = useState<ForgotPasswordFormData>({
    email: '',
  });
  
  const [validated, setValidated] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user starts typing
    if (error) {
      dispatch(clearError());
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    const form = e.currentTarget;
    setValidated(true);
    
    if (form.checkValidity()) {
      try {
        const result = await dispatch(forgotPassword(formData.email));
        
        if (forgotPassword.fulfilled.match(result)) {
          setIsSubmitted(true);
        }
      } catch (error) {
        console.error('Forgot password failed:', error);
      }
    }
  };

  if (isSubmitted) {
    return (
      <div className="forgot-password-form">
        <div className="text-center mb-4">
          <div className="mb-3">
            <i className="fas fa-check-circle text-success" style={{ fontSize: '4rem' }}></i>
          </div>
          <h2 className="mb-2 text-success">Email Sent!</h2>
          <p className="text-muted">
            We've sent password reset instructions to <strong>{formData.email}</strong>
          </p>
        </div>

        <Alert variant="info">
          <div className="d-flex align-items-start">
            <i className="fas fa-info-circle me-3 mt-1"></i>
            <div>
              <strong>What's next?</strong>
              <ul className="mb-0 mt-2">
                <li>Check your email inbox (and spam folder)</li>
                <li>Click the reset link in the email</li>
                <li>Follow the instructions to create a new password</li>
                <li>The link expires in 1 hour for security</li>
              </ul>
            </div>
          </div>
        </Alert>

        <div className="d-grid gap-3">
          <Button
            variant="outline-primary"
            onClick={() => {
              setIsSubmitted(false);
              setValidated(false);
              setFormData({ email: '' });
            }}
          >
            <i className="fas fa-redo me-2"></i>
            Send Another Email
          </Button>
          
          <Link to={ROUTES.LOGIN} className="btn btn-primary">
            <i className="fas fa-arrow-left me-2"></i>
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="forgot-password-form">
      <div className="text-center mb-4">
        <div className="mb-3">
          <i className="fas fa-key text-primary" style={{ fontSize: '3rem' }}></i>
        </div>
        <h2 className="mb-2">Forgot Password?</h2>
        <p className="text-muted">
          No worries! Enter your email and we'll send you reset instructions.
        </p>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => dispatch(clearError())}>
          <i className="fas fa-exclamation-circle me-2"></i>
          {error}
        </Alert>
      )}

      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        <Form.Group className="mb-4">
          <Form.Label>
            <i className="fas fa-envelope me-2"></i>
            Email Address
          </Form.Label>
          <Form.Control
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Enter your registered email"
            required
            autoComplete="email"
            autoFocus
            size="lg"
          />
          <Form.Control.Feedback type="invalid">
            Please provide a valid email address.
          </Form.Control.Feedback>
          <Form.Text className="text-muted">
            We'll send reset instructions to this email address.
          </Form.Text>
        </Form.Group>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-100 mb-4"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Spinner as="span" animation="border" size="sm" className="me-2" />
              Sending Reset Link...
            </>
          ) : (
            <>
              <i className="fas fa-paper-plane me-2"></i>
              Send Reset Link
            </>
          )}
        </Button>
      </Form>

      <div className="text-center">
        <p className="mb-3 text-muted">
          Remember your password?
        </p>
        <Link to={ROUTES.LOGIN} className="text-decoration-none fw-bold">
          <i className="fas fa-arrow-left me-2"></i>
          Back to Sign In
        </Link>
      </div>

      <style>{`
        .forgot-password-form {
          max-width: 400px;
          margin: 0 auto;
        }
        
        .forgot-password-form .btn:focus {
          box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
        }
        
        .forgot-password-form .form-control:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
        }
      `}</style>
    </div>
  );
};