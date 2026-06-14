import React from 'react';
import { Badge as BootstrapBadge, BadgeProps as BootstrapBadgeProps } from 'react-bootstrap';

export interface BadgeProps extends BootstrapBadgeProps {
  /** Badge variant */
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark';
  /** Badge size */
  size?: 'sm' | 'md' | 'lg';
  /** Icon before text */
  icon?: string;
  /** Icon after text */
  iconRight?: string;
  /** Pulse animation */
  pulse?: boolean;
  /** Dot variant (small circular badge) */
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  pulse = false,
  dot = false,
  className = '',
  ...props
}) => {
  const sizeClasses = {
    sm: 'badge-sm',
    md: '',
    lg: 'badge-lg',
  };

  const pulseClass = pulse ? 'badge-pulse' : '';
  const dotClass = dot ? 'badge-dot' : '';
  
  const combinedClassName = `
    ${className} 
    ${sizeClasses[size]} 
    ${pulseClass} 
    ${dotClass}
  `.trim();

  if (dot) {
    return (
      <>
        <BootstrapBadge
          {...props}
          bg={variant}
          className={combinedClassName}
        />
        <style>{`
          .badge-dot {
            width: 8px;
            height: 8px;
            padding: 0;
            border-radius: 50%;
            display: inline-block;
          }
          
          .badge-pulse {
            animation: pulse 2s infinite;
          }
          
          @keyframes pulse {
            0% {
              box-shadow: 0 0 0 0 rgba(13, 110, 253, 0.7);
            }
            70% {
              box-shadow: 0 0 0 10px rgba(13, 110, 253, 0);
            }
            100% {
              box-shadow: 0 0 0 0 rgba(13, 110, 253, 0);
            }
          }
        `}</style>
      </>
    );
  }

  return (
    <>
      <BootstrapBadge
        {...props}
        bg={variant}
        className={combinedClassName}
      >
        {icon && (
          <i className={`${icon} me-1`} aria-hidden="true"></i>
        )}
        {children}
        {iconRight && (
          <i className={`${iconRight} ms-1`} aria-hidden="true"></i>
        )}
      </BootstrapBadge>

      <style>{`
        .badge-sm {
          font-size: 0.65em;
          padding: 0.25em 0.4em;
        }
        
        .badge-lg {
          font-size: 0.85em;
          padding: 0.5em 0.75em;
        }
        
        .badge-pulse {
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 rgba(13, 110, 253, 0.7);
          }
          70% {
            box-shadow: 0 0 0 10px rgba(13, 110, 253, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(13, 110, 253, 0);
          }
        }
      `}</style>
    </>
  );
};