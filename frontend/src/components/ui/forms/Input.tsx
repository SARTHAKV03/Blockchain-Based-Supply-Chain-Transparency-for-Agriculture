import React, { forwardRef } from 'react';
import { Form, InputGroup } from 'react-bootstrap';
import { FormControlProps } from 'react-bootstrap';

export interface InputProps extends Omit<FormControlProps, 'size'> {
  /** Input label */
  label?: string;
  /** Helper text below input */
  helperText?: string;
  /** Error message */
  error?: string;
  /** Success message */
  success?: string;
  /** Icon before input */
  startIcon?: string;
  /** Icon after input */
  endIcon?: string;
  /** Input size */
  size?: 'sm' | 'md' | 'lg';
  /** Required field indicator */
  required?: boolean;
  /** Full width input */
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  helperText,
  error,
  success,
  startIcon,
  endIcon,
  size = 'md',
  required = false,
  fullWidth = true,
  className = '',
  ...props
}, ref) => {
  const hasError = Boolean(error);
  const hasSuccess = Boolean(success);
  const hasIcons = Boolean(startIcon || endIcon);
  
  const sizeMap: Record<string, 'sm' | 'lg' | undefined> = {
    sm: 'sm',
    md: undefined,
    lg: 'lg',
  };

  const inputElement = (
    <Form.Control
      {...props}
      ref={ref}
      size={sizeMap[size]}
      className={className}
      isInvalid={hasError}
      isValid={hasSuccess}
    />
  );

  const wrappedInput = hasIcons ? (
    <InputGroup size={sizeMap[size]}>
      {startIcon && (
        <InputGroup.Text>
          <i className={startIcon} aria-hidden="true"></i>
        </InputGroup.Text>
      )}
      {inputElement}
      {endIcon && (
        <InputGroup.Text>
          <i className={endIcon} aria-hidden="true"></i>
        </InputGroup.Text>
      )}
    </InputGroup>
  ) : (
    inputElement
  );

  return (
    <Form.Group className={`mb-3 ${fullWidth ? 'w-100' : ''}`}>
      {label && (
        <Form.Label>
          {startIcon && !hasIcons && (
            <i className={`${startIcon} me-2`} aria-hidden="true"></i>
          )}
          {label}
          {required && <span className="text-danger ms-1">*</span>}
        </Form.Label>
      )}
      
      {wrappedInput}
      
      {error && (
        <Form.Control.Feedback type="invalid" style={{ display: 'block' }}>
          <i className="fas fa-exclamation-circle me-1"></i>
          {error}
        </Form.Control.Feedback>
      )}
      
      {success && (
        <Form.Control.Feedback type="valid" style={{ display: 'block' }}>
          <i className="fas fa-check-circle me-1"></i>
          {success}
        </Form.Control.Feedback>
      )}
      
      {helperText && !error && !success && (
        <Form.Text className="text-muted">
          <i className="fas fa-info-circle me-1"></i>
          {helperText}
        </Form.Text>
      )}
    </Form.Group>
  );
});