import React, { useState } from 'react';
import { Form, Button, Alert, InputGroup, Spinner, Row, Col } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { registerUser, clearError } from '../../store/slices/authSlice';
import { ROUTES, USER_ROLES } from '../../constants';

interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: string;
  organizationName: string;
  organizationId?: string;
  agreesToTerms: boolean;
}

export const RegisterForm: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  
  const { isLoading, error } = useAppSelector((state) => state.auth);
  
  const [formData, setFormData] = useState<RegisterFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: USER_ROLES.CONSUMER,
    organizationName: '',
    organizationId: '',
    agreesToTerms: false,
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validated, setValidated] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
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
    
    // Check terms agreement
    if (!formData.agreesToTerms) {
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
        const result = await dispatch(registerUser({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          role: formData.role,
          organizationName: formData.organizationName,
          organizationId: formData.organizationId,
        }));
        
        if (registerUser.fulfilled.match(result)) {
          navigate(ROUTES.LOGIN, { 
            state: { 
              message: 'Account created successfully! Please log in with your credentials.' 
            } 
          });
        }
      } catch (error) {
        console.error('Registration failed:', error);
      }
    }
  };

  const requiresOrganization = [USER_ROLES.PRODUCER, USER_ROLES.PROCESSOR, USER_ROLES.DISTRIBUTOR, USER_ROLES.RETAILER].includes(formData.role as any);

  return (
    <div className="register-form">
      <div className="text-center mb-4">
        <div className="mb-3">
          <i className="fas fa-leaf text-primary" style={{ fontSize: '3rem' }}></i>
        </div>
        <h2 className="mb-2">Join AgriChain</h2>
        <p className="text-muted">Create your account to start tracking agricultural products</p>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => dispatch(clearError())}>
          <i className="fas fa-exclamation-circle me-2"></i>
          {error}
        </Alert>
      )}

      <Form noValidate validated={validated} onSubmit={handleSubmit}>
        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>
                <i className="fas fa-user me-2"></i>
                First Name
              </Form.Label>
              <Form.Control
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                placeholder="Enter first name"
                required
                autoComplete="given-name"
              />
              <Form.Control.Feedback type="invalid">
                Please provide your first name.
              </Form.Control.Feedback>
            </Form.Group>
          </Col>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>
                <i className="fas fa-user me-2"></i>
                Last Name
              </Form.Label>
              <Form.Control
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                placeholder="Enter last name"
                required
                autoComplete="family-name"
              />
              <Form.Control.Feedback type="invalid">
                Please provide your last name.
              </Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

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
          />
          <Form.Control.Feedback type="invalid">
            Please provide a valid email address.
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>
            <i className="fas fa-phone me-2"></i>
            Phone Number
          </Form.Label>
          <Form.Control
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            placeholder="Enter phone number"
            required
            autoComplete="tel"
          />
          <Form.Control.Feedback type="invalid">
            Please provide a valid phone number.
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>
            <i className="fas fa-user-tag me-2"></i>
            Role
          </Form.Label>
          <Form.Select
            name="role"
            value={formData.role}
            onChange={handleInputChange}
            required
          >
            <option value={USER_ROLES.CONSUMER}>Consumer</option>
            <option value={USER_ROLES.PRODUCER}>Producer/Farmer</option>
            <option value={USER_ROLES.PROCESSOR}>Processor</option>
            <option value={USER_ROLES.DISTRIBUTOR}>Distributor</option>
            <option value={USER_ROLES.RETAILER}>Retailer</option>
          </Form.Select>
          <Form.Control.Feedback type="invalid">
            Please select your role.
          </Form.Control.Feedback>
        </Form.Group>

        {requiresOrganization && (
          <Form.Group className="mb-3">
            <Form.Label>
              <i className="fas fa-building me-2"></i>
              Organization Name
            </Form.Label>
            <Form.Control
              type="text"
              name="organizationName"
              value={formData.organizationName}
              onChange={handleInputChange}
              placeholder="Enter your organization name"
              required={requiresOrganization}
              autoComplete="organization"
            />
            <Form.Control.Feedback type="invalid">
              Please provide your organization name.
            </Form.Control.Feedback>
          </Form.Group>
        )}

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
              placeholder="Create a password"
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

        <Form.Group className="mb-3">
          <Form.Label>
            <i className="fas fa-lock me-2"></i>
            Confirm Password
          </Form.Label>
          <InputGroup>
            <Form.Control
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              placeholder="Confirm your password"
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

        <Form.Group className="mb-4">
          <Form.Check
            type="checkbox"
            name="agreesToTerms"
            id="agreesToTerms"
            checked={formData.agreesToTerms}
            onChange={handleInputChange}
            required
            isInvalid={validated && !formData.agreesToTerms}
            label={
              <span>
                I agree to the{' '}
                <Link to="/terms" target="_blank" className="text-decoration-none">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" target="_blank" className="text-decoration-none">
                  Privacy Policy
                </Link>
              </span>
            }
          />
          <Form.Control.Feedback type="invalid">
            You must agree to the terms and conditions.
          </Form.Control.Feedback>
        </Form.Group>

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
              Creating Account...
            </>
          ) : (
            <>
              <i className="fas fa-user-plus me-2"></i>
              Create Account
            </>
          )}
        </Button>
      </Form>

      <div className="text-center">
        <p className="mb-0">
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className="text-decoration-none fw-bold">
            Sign in here
          </Link>
        </p>
      </div>

      <style>{`
        .register-form {
          max-width: 600px;
          margin: 0 auto;
        }
        
        .progress {
          border-radius: 2px;
        }
        
        .register-form .btn:focus {
          box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
        }
        
        .register-form .form-control:focus {
          border-color: #0d6efd;
          box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
        }
      `}</style>
    </div>
  );
};