import React from 'react';

export interface AvatarProps {
  /** Avatar source image URL */
  src?: string;
  /** Alt text for image */
  alt?: string;
  /** Avatar size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Fallback initials when no image */
  initials?: string;
  /** Avatar shape */
  shape?: 'circle' | 'rounded' | 'square';
  /** Background color for initials */
  bg?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark';
  /** Status indicator */
  status?: 'online' | 'offline' | 'away' | 'busy';
  /** Custom className */
  className?: string;
  /** Click handler */
  onClick?: () => void;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = 'Avatar',
  size = 'md',
  initials,
  shape = 'circle',
  bg = 'primary',
  status,
  className = '',
  onClick,
}) => {
  const sizeClasses = {
    xs: 'avatar-xs',
    sm: 'avatar-sm', 
    md: 'avatar-md',
    lg: 'avatar-lg',
    xl: 'avatar-xl',
  };

  const shapeClasses = {
    circle: 'rounded-circle',
    rounded: 'rounded',
    square: 'rounded-0',
  };

  const statusColors = {
    online: '#28a745',
    offline: '#6c757d', 
    away: '#ffc107',
    busy: '#dc3545',
  };

  const clickableClass = onClick ? 'avatar-clickable' : '';
  
  const combinedClassName = `
    avatar 
    ${sizeClasses[size]} 
    ${shapeClasses[shape]} 
    ${clickableClass} 
    ${className}
  `.trim();

  return (
    <>
      <div
        className={combinedClassName}
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
      >
        {src ? (
          <img
            src={src}
            alt={alt}
            className={`avatar-img ${shapeClasses[shape]}`}
            loading="lazy"
          />
        ) : (
          <div className={`avatar-initials bg-${bg} ${shapeClasses[shape]} text-white`}>
            {initials || <i className="fas fa-user"></i>}
          </div>
        )}
        
        {status && (
          <div 
            className={`avatar-status ${shapeClasses[shape]}`}
            style={{ backgroundColor: statusColors[status] }}
            title={`Status: ${status}`}
          />
        )}
      </div>

      <style>{`
        .avatar {
          position: relative;
          display: inline-block;
          vertical-align: middle;
        }
        
        .avatar-xs {
          width: 24px;
          height: 24px;
        }
        .avatar-sm {
          width: 32px;
          height: 32px;
        }
        .avatar-md {
          width: 40px;
          height: 40px;
        }
        .avatar-lg {
          width: 56px;
          height: 56px;
        }
        .avatar-xl {
          width: 72px;
          height: 72px;
        }
        
        .avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .avatar-initials {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 0.875em;
        }
        
        .avatar-xs .avatar-initials {
          font-size: 0.6rem;
        }
        .avatar-sm .avatar-initials {
          font-size: 0.75rem;
        }
        .avatar-md .avatar-initials {
          font-size: 0.875rem;
        }
        .avatar-lg .avatar-initials {
          font-size: 1.1rem;
        }
        .avatar-xl .avatar-initials {
          font-size: 1.4rem;
        }
        
        .avatar-status {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 25%;
          height: 25%;
          min-width: 8px;
          min-height: 8px;
          border: 2px solid white;
        }
        
        .avatar-clickable {
          cursor: pointer;
          transition: transform 0.2s ease;
        }
        
        .avatar-clickable:hover {
          transform: scale(1.1);
        }
        
        .avatar:focus {
          outline: 2px solid #0d6efd;
          outline-offset: 2px;
        }
      `}</style>
    </>
  );
};