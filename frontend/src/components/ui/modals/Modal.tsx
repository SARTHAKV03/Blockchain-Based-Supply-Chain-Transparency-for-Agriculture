import React from 'react';
import { Modal as BootstrapModal, ModalProps as BootstrapModalProps } from 'react-bootstrap';
import { Button } from '../buttons/Button';
import { IconButton } from '../buttons/IconButton';

export interface ModalProps extends Omit<BootstrapModalProps, 'size'> {
  /** Modal title */
  title?: string;
  /** Modal size */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Show close button */
  showCloseButton?: boolean;
  /** Custom close handler */
  onClose?: () => void;
  /** Modal variant for different styles */
  variant?: 'default' | 'danger' | 'warning' | 'success' | 'info';
}

export const Modal: React.FC<ModalProps> = ({
  children,
  title,
  size = 'md',
  showCloseButton = true,
  onClose,
  variant = 'default',
  className = '',
  ...props
}) => {
  const sizeMap: Record<string, 'sm' | 'lg' | 'xl' | undefined> = {
    sm: 'sm',
    md: undefined,
    lg: 'lg',
    xl: 'xl',
  };

  const variantClasses = {
    default: 'modal-default',
    danger: 'modal-danger',
    warning: 'modal-warning',
    success: 'modal-success',
    info: 'modal-info',
  };

  const combinedClassName = `${className} ${variantClasses[variant]}`.trim();

  return (
    <>
      <BootstrapModal
        {...props}
        size={sizeMap[size]}
        className={combinedClassName}
        onHide={onClose}
      >
        {children}
      </BootstrapModal>

      <style>{`
        .modal-danger .modal-header {
          background-color: #dc3545;
          color: white;
          border-bottom: none;
        }
        .modal-danger .modal-header .btn-close {
          filter: invert(1);
        }
        
        .modal-warning .modal-header {
          background-color: #ffc107;
          color: #212529;
          border-bottom: none;
        }
        
        .modal-success .modal-header {
          background-color: #198754;
          color: white;
          border-bottom: none;
        }
        .modal-success .modal-header .btn-close {
          filter: invert(1);
        }
        
        .modal-info .modal-header {
          background-color: #0dcaf0;
          color: #212529;
          border-bottom: none;
        }
        
        .modal-content {
          border-radius: 12px;
          border: none;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }
        
        .modal-header {
          border-radius: 12px 12px 0 0;
          padding: 1.5rem;
        }
        
        .modal-body {
          padding: 1.5rem;
        }
        
        .modal-footer {
          border-radius: 0 0 12px 12px;
          padding: 1rem 1.5rem;
          border-top: 1px solid #dee2e6;
        }
      `}</style>
    </>
  );
};

// Modal sub-components
export interface ModalHeaderProps {
  children: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
  onClose?: () => void;
  icon?: string;
}

export const ModalHeader: React.FC<ModalHeaderProps> = ({
  children,
  className = '',
  showCloseButton = true,
  onClose,
  icon,
}) => (
  <BootstrapModal.Header className={className} closeButton={showCloseButton} onHide={onClose}>
    <BootstrapModal.Title className="d-flex align-items-center">
      {icon && <i className={`${icon} me-2`} aria-hidden="true"></i>}
      {children}
    </BootstrapModal.Title>
  </BootstrapModal.Header>
);

export interface ModalBodyProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const ModalBody: React.FC<ModalBodyProps> = ({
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
    <BootstrapModal.Body className={`${paddingClasses[padding]} ${className}`}>
      {children}
    </BootstrapModal.Body>
  );
};

export interface ModalFooterProps {
  children: React.ReactNode;
  className?: string;
  justify?: 'start' | 'center' | 'end' | 'between';
}

export const ModalFooter: React.FC<ModalFooterProps> = ({
  children,
  className = '',
  justify = 'end',
}) => {
  const justifyClasses = {
    start: 'justify-content-start',
    center: 'justify-content-center',
    end: 'justify-content-end',
    between: 'justify-content-between',
  };

  return (
    <BootstrapModal.Footer className={`${justifyClasses[justify]} ${className}`}>
      {children}
    </BootstrapModal.Footer>
  );
};

// Confirmation Modal
export interface ConfirmationModalProps {
  show: boolean;
  onHide: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  variant?: 'danger' | 'warning' | 'info';
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  show,
  onHide,
  onConfirm,
  title,
  message,
  variant = 'warning',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  loading = false,
}) => {
  const variantConfig = {
    danger: {
      icon: 'fas fa-exclamation-triangle',
      buttonVariant: 'danger' as const,
    },
    warning: {
      icon: 'fas fa-exclamation-circle',
      buttonVariant: 'warning' as const,
    },
    info: {
      icon: 'fas fa-info-circle',
      buttonVariant: 'info' as const,
    },
  };

  const config = variantConfig[variant];

  return (
    <Modal show={show} onClose={onHide} size="sm" variant={variant}>
      <ModalHeader icon={config.icon} onClose={onHide}>
        {title}
      </ModalHeader>
      <ModalBody>
        <p className="mb-0">{message}</p>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline-secondary" onClick={onHide} className="me-2">
          {cancelText}
        </Button>
        <Button
          variant={config.buttonVariant}
          onClick={onConfirm}
          loading={loading}
        >
          {confirmText}
        </Button>
      </ModalFooter>
    </Modal>
  );
};