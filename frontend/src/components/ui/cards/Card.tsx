import React from 'react';
import { Card as BootstrapCard, CardProps as BootstrapCardProps } from 'react-bootstrap';

export interface CardProps extends BootstrapCardProps {
  /** Card variant */
  variant?: 'default' | 'bordered' | 'elevated' | 'flat';
  /** Hover effect */
  hover?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Click handler for entire card */
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  hover = false,
  loading = false,
  onClick,
  className = '',
  ...props
}) => {
  const variantClasses = {
    default: 'card-default',
    bordered: 'card-bordered',
    elevated: 'card-elevated',
    flat: 'card-flat',
  };

  const hoverClass = hover || onClick ? 'card-hover' : '';
  const loadingClass = loading ? 'card-loading' : '';
  const clickableClass = onClick ? 'card-clickable' : '';
  
  const combinedClassName = `
    ${className} 
    ${variantClasses[variant]} 
    ${hoverClass} 
    ${loadingClass} 
    ${clickableClass}
  `.trim();

  return (
    <>
      <BootstrapCard
        {...props}
        className={combinedClassName}
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
      >
        {loading && (
          <div className="card-loading-overlay">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )}
        {children}
      </BootstrapCard>

      <style>{`
        .card-default {
          border: 1px solid rgba(0, 0, 0, 0.125);
          border-radius: 0.375rem;
        }
        
        .card-bordered {
          border: 2px solid #dee2e6;
          border-radius: 0.5rem;
        }
        
        .card-elevated {
          border: none;
          box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
          border-radius: 0.5rem;
        }
        
        .card-flat {
          border: none;
          box-shadow: none;
          background: transparent;
        }
        
        .card-hover {
          transition: all 0.3s ease-in-out;
        }
        
        .card-hover:hover {
          transform: translateY(-2px);
          box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
        }
        
        .card-clickable {
          cursor: pointer;
        }
        
        .card-clickable:hover {
          border-color: #0d6efd;
        }
        
        .card-loading {
          position: relative;
          pointer-events: none;
        }
        
        .card-loading-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(255, 255, 255, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
          border-radius: inherit;
        }
        
        .card:focus {
          outline: 2px solid #0d6efd;
          outline-offset: 2px;
        }
      `}</style>
    </>
  );
};

// Card sub-components
export interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
  icon?: string;
  actions?: React.ReactNode;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  children,
  className = '',
  icon,
  actions,
}) => (
  <BootstrapCard.Header className={`d-flex align-items-center justify-content-between ${className}`}>
    <div className="d-flex align-items-center">
      {icon && <i className={`${icon} me-2`} aria-hidden="true"></i>}
      {children}
    </div>
    {actions && <div className="card-actions">{actions}</div>}
  </BootstrapCard.Header>
);

export interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const CardBody: React.FC<CardBodyProps> = ({
  children,
  className = '',
  padding = 'md',
}) => {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-2',
    md: 'p-3',
    lg: 'p-4',
  };

  return (
    <BootstrapCard.Body className={`${paddingClasses[padding]} ${className}`}>
      {children}
    </BootstrapCard.Body>
  );
};

export interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
}

export const CardFooter: React.FC<CardFooterProps> = ({
  children,
  className = '',
  actions,
}) => (
  <BootstrapCard.Footer className={`d-flex align-items-center justify-content-between ${className}`}>
    <div>{children}</div>
    {actions && <div className="card-actions">{actions}</div>}
  </BootstrapCard.Footer>
);