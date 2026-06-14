import React, { forwardRef } from 'react';
import { Form } from 'react-bootstrap';
import { FormSelectProps } from 'react-bootstrap';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<FormSelectProps, 'size'> {
  /** Select label */
  label?: string;
  /** Helper text below select */
  helperText?: string;
  /** Error message */
  error?: string;
  /** Success message */
  success?: string;
  /** Select options */
  options: SelectOption[];
  /** Placeholder option */
  placeholder?: string;
  /** Select size */
  size?: 'sm' | 'md' | 'lg';
  /** Required field indicator */
  required?: boolean;
  /** Full width select */
  fullWidth?: boolean;
  /** Icon before label */
  icon?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  helperText,
  error,
  success,
  options,
  placeholder,
  size = 'md',
  required = false,
  fullWidth = true,
  icon,
  className = '',
  ...props
}, ref) => {
  const hasError = Boolean(error);
  const hasSuccess = Boolean(success);
  
  const sizeMap: Record<string, 'sm' | 'lg' | undefined> = {
    sm: 'sm',
    md: undefined,
    lg: 'lg',
  };

  return (
    <Form.Group className={`mb-3 ${fullWidth ? 'w-100' : ''}`}>
      {label && (
        <Form.Label>
          {icon && (
            <i className={`${icon} me-2`} aria-hidden="true"></i>
          )}
          {label}
          {required && <span className="text-danger ms-1">*</span>}
        </Form.Label>
      )}
      
      <Form.Select
        {...props}
        ref={ref}
        size={sizeMap[size]}
        className={className}
        isInvalid={hasError}
        isValid={hasSuccess}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </Form.Select>
      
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