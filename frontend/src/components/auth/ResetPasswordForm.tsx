import React, { useState, useEffect } from 'react';
import { Form, Button, Alert, InputGroup, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { resetPassword, clearError } from '../../store/slices/authSlice';
import { ROUTES } from '../../constants';

interface ResetPasswordFormData {
  password: string;
  confirmPassword: string;
}

export const ResetPasswordForm: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  
  const { isLoading, error } = useAppSelector((state) => state.auth);
  
  const [formData, setFormData] = useState<ResetPasswordFormData>({
    password: '',
    confirmPassword: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validated, setValidated] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [token, setToken] = useState<string>('');

  useEffect(() => {
    const resetToken = searchParams.get('token');
    if (!resetToken) {
      navigate(ROUTES.LOGIN, { 
        state: { 
          message: 'Invalid or missing reset token. Please request a new password reset.' 
        } 
      });
      return;
    }
    setToken(resetToken);
  }, [searchParams, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Calculate password strength
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
    
    // Clear error when user starts typing
    if (error) {
      dispatch(clearError());
    }
  };

  const calculatePasswordStrength = (password: string): number => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (password.match(/[a-z]/)) strength += 25;
    if (password.match(/[A-Z]/)) strength += 25;
    if (password.match(/[0-9]/)) strength += 25;
    if (password.match(/[^a-zA-Z0-9]/)) strength += 25;
    return Math.min(strength, 100);
  };

  const getPasswordStrengthColor = (): string => {
    if (passwordStrength < 25) return 'danger';
    if (passwordStrength < 50) return 'warning';
    if (passwordStrength < 75) return 'info';
    return 'success';
  };

  const getPasswordStrengthText = (): string => {
    if (passwordStrength < 25) return 'Weak';
    if (passwordStrength < 50) return 'Fair';
    if (passwordStrength < 75) return 'Good';
    return 'Strong';
  };

  const validateForm = (): boolean => {
    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      return false;
    }
    
    // Check password strength
    if (passwordStrength < 50) {
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    const form = e.currentTarget;
    setValidated(true);
    
    if (form.checkValidity() && validateForm()) {
      try {
        const result = await dispatch(resetPassword({
          token,
          password: formData.password,
        }));
        
        if (resetPassword.fulfilled.match(result)) {
          setIsSuccess(true);
        }
      } catch (error) {
        console.error('Password reset failed:', error);
      }
    }
  };

  if (isSuccess) {
    return (
      <div className="reset-password-form">
        <div className="text-center mb-4">
          <div className="mb-3">
            <i className="fas fa-check-circle text-success" style={{ fontSize: '4rem' }}></i>
          </div>
          <h2 className="mb-2 text-success">Password Reset Complete!</h2>
          <p className="text-muted">
            Your password has been successfully updated.
          </p>
        </div>

        <Alert variant="success">
          <div className="d-flex align-items-start">
            <i className="fas fa-shield-alt me-3 mt-1"></i>
            <div>
              <strong>Security Notice</strong>
              <p className="mb-0 mt-2">
                For your security, all other devices and sessions have been logged out. 
                You can now sign in with your new password.
              </p>
            </div>
          </div>
        </Alert>

        <div className="d-grid">
          <Link to={ROUTES.LOGIN} className="btn btn-primary btn-lg">
            <i className="fas fa-sign-in-alt me-2"></i>
            Sign In with New Password
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="reset-password-form">
      <div className="text-center mb-4">
        <div className="mb-3">
          <i className="fas fa-shield-alt text-primary" style={{ fontSize: '3rem' }}></i>
        </div>
        <h2 className="mb-2">Create New Password</h2>
        <p className="text-muted">
          Please choose a strong password for your account.
        </p>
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
            <i className="fas fa-lock me-2"></i>
            New Password
          </Form.Label>
          <InputGroup>
            <Form.Control
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Enter your new password"
              required
              minLength={8}
              autoComplete="new-password"
              isInvalid={validated && passwordStrength < 50}
            />
            <Button
              variant="outline-secondary"
              onClick={() => setShowPassword(!showPassword)}
              type="button"
            >
              <i className={`fas fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
            </Button>
          </InputGroup>
          
          {formData.password && (
            <div className="mt-2">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <small className="text-muted">Password Strength:</small>
                <small className={`text-${getPasswordStrengthColor()}`}>
                  {getPasswordStrengthText()}
                </small>
              </div>
              <div className="progress" style={{ height: '4px' }}>
                <div 
                  className={`progress-bar bg-${getPasswordStrengthColor()}`}
                  style={{ width: `${passwordStrength}%` }}
                />
              </div>
            </div>
          )}
          
          <Form.Control.Feedback type="invalid">
            Password must be at least 8 characters with good strength.
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-4">
          <Form.Label>
            <i className="fas fa-lock me-2"></i>
            Confirm New Password
          </Form.Label>
          <InputGroup>
            <Form.Control
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="Confirm your new password"
              required
              autoComplete="new-password"
              isInvalid={validated && formData.password !== formData.confirmPassword}
            />
            <Button
              variant="outline-secondary"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              type="button"
            >
              <i className={`fas fa-${showConfirmPassword ? 'eye-slash' : 'eye'}`}></i>
            </Button>
          </InputGroup>
          <Form.Control.Feedback type="invalid">
            Passwords do not match.
          </Form.Control.Feedback>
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
              Updating Password...
            </>
          ) : (
            <>
              <i className="fas fa-check me-2"></i>
              Update Password
            </>
          )}
        </Button>
      </Form>

      <div className="text-center">
        <Link to={ROUTES.LOGIN} className="text-decoration-none">
          <i className="fas fa-arrow-left me-2"></i>
          Back to Sign In
        </Link>
      </div>

      <style>{`
        .reset-password-form {
          max-width: 400px;
          margin: 0 auto;
        }
        
        .progress {
          border-radius: 2px;
        }
        
        .reset-password-form .btn:focus {
          box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
        }
        
        .reset-password-form .form-control:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
        }
      `}</style>
    </div>
  );
};