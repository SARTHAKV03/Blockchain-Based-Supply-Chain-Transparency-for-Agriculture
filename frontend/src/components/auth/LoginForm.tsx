import React, { useState } from 'react';
import { Form, Button, Alert, InputGroup, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { loginUser, clearError } from '../../store/slices/authSlice';
import { ROUTES } from '../../constants';
import { UserRole } from '../../types';

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  
  const { isLoading, error } = useAppSelector((state) => state.auth);
  
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: false,
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [validated, setValidated] = useState(false);

  // Get redirect path from location state or determine based on role
  const from = (location.state as any)?.from?.pathname;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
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
        const result = await dispatch(loginUser({
          email: formData.email,
          password: formData.password,
          rememberMe: formData.rememberMe,
        }));
        
        if (loginUser.fulfilled.match(result)) {
          const user = result.payload.user;
          
          // Determine redirect path based on user role
          let redirectPath = from;
          
          if (!redirectPath) {
            // No saved path, redirect based on role
            switch (user.role) {
              case UserRole.PRODUCER:
                redirectPath = '/app/products'; // Farmer dashboard - product management
                break;
              case UserRole.PROCESSOR:
                redirectPath = '/app/supply-chain'; // Processor dashboard
                break;
              case UserRole.DISTRIBUTOR:
                redirectPath = '/app/shipments'; // Distributor dashboard
                break;
              case UserRole.RETAILER:
                redirectPath = '/app/products'; // Retailer dashboard
                break;
              case UserRole.ADMIN:
                redirectPath = '/app/admin'; // Admin dashboard
                break;
              case UserRole.CONSUMER:
              default:
                redirectPath = '/app/marketplace'; // Consumer dashboard
                break;
            }
          }
          
          navigate(redirectPath, { replace: true });
        }
      } catch (error) {
        console.error('Login failed:', error);
      }
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="login-form">
      <div className="text-center mb-4">
        <div className="mb-3">
          <i className="fas fa-leaf text-primary" style={{ fontSize: '3rem' }}></i>
        </div>
        <h2 className="mb-2">Welcome Back</h2>
        <p className="text-muted">Sign in to your AgriChain account</p>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => dispatch(clearError())}>
          <i className="fas fa-exclamation-circle me-2"></i>
          {error}
        </Alert>
      )}

      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>
            <i className="fas fa-envelope me-2"></i>
            Email Address
          </Form.Label>
          <Form.Control
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="Enter your email"
            required
            autoComplete="email"
            autoFocus
          />
          <Form.Control.Feedback type="invalid">
            Please provide a valid email address.
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>
            <i className="fas fa-lock me-2"></i>
            Password
          </Form.Label>
          <InputGroup>
            <Form.Control
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Enter your password"
              required
              minLength={8}
              autoComplete="current-password"
            />
            <Button
              variant="outline-secondary"
              onClick={togglePasswordVisibility}
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <i className={`fas fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
            </Button>
          </InputGroup>
          <Form.Control.Feedback type="invalid">
            Password must be at least 8 characters long.
          </Form.Control.Feedback>
        </Form.Group>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <Form.Check
            type="checkbox"
            name="rememberMe"
            id="rememberMe"
            label="Remember me"
            checked={formData.rememberMe}
            onChange={handleInputChange}
          />
          <Link 
            to={ROUTES.FORGOT_PASSWORD} 
            className="text-decoration-none small"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-100 mb-3"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Spinner as="span" animation="border" size="sm" className="me-2" />
              Signing In...
            </>
          ) : (
            <>
              <i className="fas fa-sign-in-alt me-2"></i>
              Sign In
            </>
          )}
        </Button>
      </Form>

      <div className="text-center">
        <p className="mb-0">
          Don't have an account?{' '}
          <Link to={ROUTES.REGISTER} className="text-decoration-none fw-bold">
            Sign up here
          </Link>
        </p>
      </div>

      <style>{`
        .login-form {
          max-width: 400px;
          margin: 0 auto;
        }
        
        .login-form .btn:focus {
          box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
        }
        
        .login-form .form-control:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
        }
      `}</style>
    </div>
  );
};