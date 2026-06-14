import React from 'react';
import { Button as BootstrapButton, ButtonProps as BootstrapButtonProps, Spinner } from 'react-bootstrap';

export interface ButtonProps extends Omit<BootstrapButtonProps, 'size'> {
  /** Button size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Loading state - shows spinner and disables button */
  loading?: boolean;
  /** Icon to display before text */
  icon?: string;
  /** Icon to display after text */
  iconRight?: string;
  /** Full width button */
  fullWidth?: boolean;
  /** Gradient variant */
  gradient?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  loading = false,
  icon,
  iconRight,
  fullWidth = false,
  gradient,
  size = 'md',
  className = '',
  disabled = false,
  ...props
}) => {
  const sizeMap: Record<string, 'sm' | 'lg' | undefined> = {
    sm: 'sm',
    md: undefined,
    lg: 'lg',
  };

  const gradientClass = gradient ? `btn-gradient-${gradient}` : '';
  const widthClass = fullWidth ? 'w-100' : '';
  const combinedClassName = `${className} ${gradientClass} ${widthClass}`.trim();

  return (
    <>
      <BootstrapButton
        {...props}
        size={sizeMap[size]}
        className={combinedClassName}
        disabled={disabled || loading}
      >
        {loading && (
          <Spinner
            as="span"
            animation="border"
            size="sm"
            role="status"
            aria-hidden="true"
            className="me-2"
          />
        )}
        
        {!loading && icon && (
          <i className={`${icon} me-2`} aria-hidden="true"></i>
        )}
        
        {children}
        
        {!loading && iconRight && (
          <i className={`${iconRight} ms-2`} aria-hidden="true"></i>
        )}
      </BootstrapButton>

      <style>{`
        .btn-gradient-primary {
          background: linear-gradient(45deg, #007bff, #0056b3);
          border: none;
          color: white;
        }
        .btn-gradient-primary:hover {
          background: linear-gradient(45deg, #0056b3, #003d82);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 123, 255, 0.3);
        }
        
        .btn-gradient-success {
          background: linear-gradient(45deg, #28a745, #1e7e34);
          border: none;
          color: white;
        }
        .btn-gradient-success:hover {
          background: linear-gradient(45deg, #1e7e34, #155724);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(40, 167, 69, 0.3);
        }
        
        .btn-gradient-warning {
          background: linear-gradient(45deg, #ffc107, #e0a800);
          border: none;
          color: #212529;
        }
        .btn-gradient-warning:hover {
          background: linear-gradient(45deg, #e0a800, #d39e00);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(255, 193, 7, 0.3);
        }
        
        .btn-gradient-danger {
          background: linear-gradient(45deg, #dc3545, #c82333);
          border: none;
          color: white;
        }
        .btn-gradient-danger:hover {
          background: linear-gradient(45deg, #c82333, #bd2130);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);
        }
        
        .btn-gradient-info {
          background: linear-gradient(45deg, #17a2b8, #138496);
          border: none;
          color: white;
        }
        .btn-gradient-info:hover {
          background: linear-gradient(45deg, #138496, #117a8b);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(23, 162, 184, 0.3);
        }
        
        .btn:not(:disabled) {
          transition: all 0.2s ease-in-out;
        }
        
        .btn:not(:disabled):hover {
          transform: translateY(-1px);
        }
        
        .btn:active {
          transform: translateY(0) !important;
        }
      `}</style>
    </>
  );
};