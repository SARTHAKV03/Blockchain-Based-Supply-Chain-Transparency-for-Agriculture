import React from 'react';
import { Card, CardBody } from './Card';

export interface StatsCardProps {
  /** Card title */
  title: string;
  /** Main value to display */
  value: string | number;
  /** Icon for the stat */
  icon: string;
  /** Change percentage */
  change?: number;
  /** Change description */
  changeText?: string;
  /** Card color variant */
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary';
  /** Loading state */
  loading?: boolean;
  /** Click handler */
  onClick?: () => void;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  change,
  changeText,
  variant = 'primary',
  loading = false,
  onClick,
}) => {
  const isPositiveChange = change && change > 0;
  const isNegativeChange = change && change < 0;

  return (
    <>
      <Card
        variant="elevated"
        hover={Boolean(onClick)}
        loading={loading}
        onClick={onClick}
        className={`stats-card stats-card-${variant}`}
      >
        <CardBody padding="lg">
          <div className="d-flex align-items-center justify-content-between">
            <div className="stats-content">
              <h6 className="stats-title text-muted mb-2">{title}</h6>
              <h2 className="stats-value mb-0">{value}</h2>
              
              {(change !== undefined || changeText) && (
                <div className="stats-change mt-2 d-flex align-items-center">
                  {change !== undefined && (
                    <span
                      className={`badge ${
                        isPositiveChange
                          ? 'bg-success'
                          : isNegativeChange
                          ? 'bg-danger'
                          : 'bg-secondary'
                      } me-2`}
                    >
                      <i
                        className={`fas fa-${
                          isPositiveChange
                            ? 'arrow-up'
                            : isNegativeChange
                            ? 'arrow-down'
                            : 'minus'
                        } me-1`}
                      ></i>
                      {Math.abs(change)}%
                    </span>
                  )}
                  {changeText && (
                    <small className="text-muted">{changeText}</small>
                  )}
                </div>
              )}
            </div>
            
            <div className={`stats-icon stats-icon-${variant}`}>
              <i className={icon}></i>
            </div>
          </div>
        </CardBody>
      </Card>

      <style>{`
        .stats-card {
          border-left: 4px solid transparent;
          transition: all 0.3s ease;
        }
        
        .stats-card-primary {
          border-left-color: #0d6efd;
        }
        .stats-card-success {
          border-left-color: #198754;
        }
        .stats-card-warning {
          border-left-color: #ffc107;
        }
        .stats-card-danger {
          border-left-color: #dc3545;
        }
        .stats-card-info {
          border-left-color: #0dcaf0;
        }
        .stats-card-secondary {
          border-left-color: #6c757d;
        }
        
        .stats-title {
          font-size: 0.875rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .stats-value {
          font-size: 2rem;
          font-weight: 700;
          color: #212529;
        }
        
        .stats-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          color: white;
        }
        
        .stats-icon-primary {
          background: linear-gradient(45deg, #0d6efd, #0056b3);
        }
        .stats-icon-success {
          background: linear-gradient(45deg, #198754, #146c43);
        }
        .stats-icon-warning {
          background: linear-gradient(45deg, #ffc107, #fd7e14);
        }
        .stats-icon-danger {
          background: linear-gradient(45deg, #dc3545, #b02a37);
        }
        .stats-icon-info {
          background: linear-gradient(45deg, #0dcaf0, #087990);
        }
        .stats-icon-secondary {
          background: linear-gradient(45deg, #6c757d, #495057);
        }
        
        .stats-change .badge {
          font-size: 0.75rem;
        }
        
        .stats-card:hover {
          border-left-width: 6px;
        }
      `}</style>
    </>
  );
};