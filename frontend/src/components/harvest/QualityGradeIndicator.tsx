import React, { useState, useEffect } from 'react';
import { QualityGrade } from '../../types';

interface QualityGradeIndicatorProps {
  harvestId: string;
  currentGrade: QualityGrade;
  className?: string;
}

export const QualityGradeIndicator: React.FC<QualityGradeIndicatorProps> = ({
  harvestId,
  currentGrade,
  className = ''
}) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [displayGrade, setDisplayGrade] = useState(currentGrade);

  useEffect(() => {
    setDisplayGrade(currentGrade);
  }, [currentGrade]);

  useEffect(() => {
    const handleHarvestUpdate = (event: CustomEvent) => {
      const { harvestId: updatedHarvestId, qualityGrade } = event.detail;
      
      if (updatedHarvestId === harvestId) {
        // Show updating state
        setIsUpdating(true);
        
        // Update grade after a brief delay for visual feedback
        setTimeout(() => {
          setDisplayGrade(qualityGrade);
          setIsUpdating(false);
        }, 300);
      }
    };

    window.addEventListener('harvestUpdated', handleHarvestUpdate as EventListener);
    window.addEventListener('harvestGradeUpdated', handleHarvestUpdate as EventListener);

    return () => {
      window.removeEventListener('harvestUpdated', handleHarvestUpdate as EventListener);
      window.removeEventListener('harvestGradeUpdated', handleHarvestUpdate as EventListener);
    };
  }, [harvestId]);

  const getGradeBadgeClass = (grade: QualityGrade) => {
    switch (grade) {
      case QualityGrade.A:
        return 'bg-success';
      case QualityGrade.B:
        return 'bg-warning';
      case QualityGrade.C:
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  };

  if (isUpdating) {
    return (
      <span className={`badge bg-info position-relative ${className}`}>
        <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
        Updating...
      </span>
    );
  }

  return (
    <span className={`badge ${getGradeBadgeClass(displayGrade)} ${className}`}>
      Grade {displayGrade}
    </span>
  );
};