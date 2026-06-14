import React from 'react';
import { Button, ButtonProps as BootstrapButtonProps, Spinner, OverlayTrigger, Tooltip } from 'react-bootstrap';

export interface IconButtonProps extends Omit<BootstrapButtonProps, 'children'> {
  /** Icon class name (e.g., 'fas fa-plus') */
  icon: string;
  /** Loading state */
  loading?: boolean;
  /** Tooltip text */
  tooltip?: string;
  /** Tooltip placement */
  tooltipPlacement?: 'top' | 'bottom' | 'left' | 'right';
  /** Circle variant */
  circle?: boolean;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  loading = false,
  tooltip,
  tooltipPlacement = 'top',
  circle = false,
  className = '',
  ...props
}) => {
  const circleClass = circle ? 'rounded-circle' : '';
  const combinedClassName = `${className} ${circleClass}`.trim();

  const buttonElement = (
    <Button
      {...props}
      className={combinedClassName}
      disabled={props.disabled || loading}
    >
      {loading ? (
        <Spinner
          as="span"
          animation="border"
          size="sm"
          role="status"
          aria-hidden="true"
        />
      ) : (
        <i className={icon} aria-hidden="true"></i>
      )}
    </Button>
  );

  if (tooltip) {
    return (
      <OverlayTrigger
        placement={tooltipPlacement}
        overlay={<Tooltip id={`tooltip-${icon.replace(/\s+/g, '-')}`}>{tooltip}</Tooltip>}
      >
        {buttonElement}
      </OverlayTrigger>
    );
  }

  return buttonElement;
};