import React from 'react';
import { IQualityInspection, QualityGrade, QualityScore } from '../../types';
import '../../styles/QualityTimeline.css';

interface QualityHistoryTimelineProps {
  inspections: IQualityInspection[];
  harvestId: string;
}

export const QualityHistoryTimeline: React.FC<QualityHistoryTimelineProps> = ({ 
  inspections, 
  harvestId 
}) => {
  const getGradeColor = (grade: QualityGrade) => {
    switch (grade) {
      case QualityGrade.A:
        return 'success';
      case QualityGrade.B:
        return 'warning';
      case QualityGrade.C:
        return 'danger';
      default:
        return 'secondary';
    }
  };

  const getScoreColor = (score: QualityScore) => {
    if (score >= 4) return 'success';
    if (score >= 3) return 'warning';
    return 'danger';
  };

  const getScoreText = (score: QualityScore) => {
    switch (score) {
      case QualityScore.EXCELLENT:
        return 'Excellent';
      case QualityScore.GOOD:
        return 'Good';
      case QualityScore.AVERAGE:
        return 'Average';
      case QualityScore.POOR:
        return 'Poor';
      case QualityScore.UNACCEPTABLE:
        return 'Unacceptable';
      default:
        return 'Unknown';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatFullDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Sort inspections by date (newest first)
  const sortedInspections = [...inspections].sort(
    (a, b) => new Date(b.inspectionDate).getTime() - new Date(a.inspectionDate).getTime()
  );

  return (
    <div className="quality-timeline">
      {sortedInspections.map((inspection, index) => (
        <div key={inspection.id} className={`timeline-item ${index === sortedInspections.length - 1 ? 'last' : ''}`}>
          {/* Timeline connector */}
          <div className="timeline-marker">
            <div className={`timeline-dot bg-${getGradeColor(inspection.metrics.overallGrade)}`}>
              <i className="bi bi-clipboard-check text-white"></i>
            </div>
            {index < sortedInspections.length - 1 && <div className="timeline-line"></div>}
          </div>

          {/* Timeline content */}
          <div className="timeline-content">
            <div className="timeline-card">
              {/* Header */}
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h6 className="mb-1 fw-bold">
                    Quality Inspection #{inspection.id.slice(-4)}
                  </h6>
                  <small className="text-muted">
                    {formatFullDate(inspection.inspectionDate)}
                  </small>
                </div>
                <span className={`badge bg-${getGradeColor(inspection.metrics.overallGrade)}`}>
                  Grade {inspection.metrics.overallGrade}
                </span>
              </div>

              {/* Inspection Type */}
              <div className="mb-2">
                <span className="badge bg-light text-dark">
                  {inspection.inspectionType.replace(/_/g, ' ')}
                </span>
              </div>

              {/* Quality Metrics Summary */}
              <div className="quality-metrics-summary">
                <div className="row g-1 mb-2">
                  <div className="col-6">
                    <div className="metric-item">
                      <small className="text-muted d-block">Appearance</small>
                      <span className={`badge badge-sm bg-${getScoreColor(inspection.metrics.appearance)}`}>
                        {getScoreText(inspection.metrics.appearance)}
                      </span>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="metric-item">
                      <small className="text-muted d-block">Freshness</small>
                      <span className={`badge badge-sm bg-${getScoreColor(inspection.metrics.freshness)}`}>
                        {getScoreText(inspection.metrics.freshness)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Additional Quality Details */}
                <div className="additional-details">
                  <div className="row g-1">
                    <div className="col-6">
                      <small className="text-muted d-block">Defects</small>
                      <span className="small fw-medium">
                        {inspection.metrics.defectPercentage}%
                      </span>
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">Organic</small>
                      <span className={`badge badge-sm ${inspection.metrics.organicCertified ? 'bg-success' : 'bg-secondary'}`}>
                        {inspection.metrics.organicCertified ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {inspection.notes && (
                <div className="mt-2">
                  <small className="text-muted d-block">Notes</small>
                  <p className="small mb-0 text-dark">{inspection.notes}</p>
                </div>
              )}

              {/* Batch ID */}
              <div className="mt-2 pt-2 border-top">
                <small className="text-muted">
                  Batch: <code className="small">{inspection.batchId}</code>
                </small>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};