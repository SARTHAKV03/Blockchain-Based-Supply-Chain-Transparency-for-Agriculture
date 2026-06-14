import React, { useState, useEffect } from 'react';
import { QualityScore, QualityGrade } from '../../types';

interface RatingHistory {
  id: string;
  userId: string;
  userName: string;
  timestamp: Date;
  scores: Record<string, number>;
  averageScore: number;
  reason?: string; // Why they updated
  isValid: boolean; // Can be invalidated if suspicious
}

interface SmartRatingProps {
  productId: string;
  userId: string;
  userRole: 'farmer' | 'inspector' | 'buyer';
  onRatingChange?: (rating: number, grade: QualityGrade) => void;
}

export const SmartRating: React.FC<SmartRatingProps> = ({
  productId,
  userId,
  userRole,
  onRatingChange
}) => {
  const [currentRating, setCurrentRating] = useState<Record<string, number>>({});
  const [ratingHistory, setRatingHistory] = useState<RatingHistory[]>([]);
  const [canUpdate, setCanUpdate] = useState(true);
  const [updateCooldown, setUpdateCooldown] = useState(0);
  const [showWarning, setShowWarning] = useState(false);

  // Rating rules based on role
  const ratingRules = {
    farmer: {
      maxUpdatesPerDay: 2,
      cooldownHours: 8,
      warningThreshold: 3, // Warn if always rating high
      credibilityWeight: 0.3
    },
    inspector: {
      maxUpdatesPerDay: 5,
      cooldownHours: 2,
      warningThreshold: 5,
      credibilityWeight: 0.8
    },
    buyer: {
      maxUpdatesPerDay: 3,
      cooldownHours: 4,
      warningThreshold: 4,
      credibilityWeight: 0.5
    }
  };

  const checkRatingPattern = () => {
    if (ratingHistory.length < 3) return;

    const recentRatings = ratingHistory.slice(-5);
    const avgRating = recentRatings.reduce((sum, r) => sum + r.averageScore, 0) / recentRatings.length;

    // Check for suspicious patterns
    if (userRole === 'farmer' && avgRating >= 4.5) {
      setShowWarning(true);
    }

    // Check for frequent updates
    const today = new Date();
    const todayRatings = ratingHistory.filter(r => 
      r.timestamp.toDateString() === today.toDateString()
    );

    if (todayRatings.length >= ratingRules[userRole].maxUpdatesPerDay) {
      setCanUpdate(false);
    }
  };

  const checkCooldown = () => {
    if (ratingHistory.length === 0) return;

    const lastRating = ratingHistory[ratingHistory.length - 1];
    const hoursSinceLastUpdate = (Date.now() - lastRating.timestamp.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceLastUpdate < ratingRules[userRole].cooldownHours) {
      const remainingHours = ratingRules[userRole].cooldownHours - hoursSinceLastUpdate;
      setUpdateCooldown(Math.ceil(remainingHours));
      setCanUpdate(false);
    }
  };

  const handleRatingUpdate = (metricId: string, score: number, reason?: string) => {
    if (!canUpdate) return;

    const newScores = { ...currentRating, [metricId]: score };
    setCurrentRating(newScores);

    // Add to history
    const newHistoryEntry: RatingHistory = {
      id: Date.now().toString(),
      userId,
      userName: `${userRole.charAt(0).toUpperCase()}${userRole.slice(1)}`,
      timestamp: new Date(),
      scores: newScores,
      averageScore: Object.values(newScores).reduce((sum, s) => sum + s, 0) / Object.values(newScores).length,
      reason,
      isValid: true
    };

    setRatingHistory(prev => [...prev, newHistoryEntry]);
  };

  const getRoleCredibility = (): number => {
    return ratingRules[userRole].credibilityWeight;
  };

  const getPatternWarning = () => {
    if (!showWarning) return null;

    return (
      <div className="alert alert-warning">
        <h6 className="alert-heading">
          <i className="bi bi-exclamation-triangle me-2"></i>
          Rating Pattern Notice
        </h6>
        <p className="mb-2">
          Your recent ratings are consistently high. To maintain credibility:
        </p>
        <ul className="mb-0 small">
          <li>Provide specific reasons for high ratings</li>
          <li>Consider independent inspector verification</li>
          <li>Rate honestly to build long-term trust</li>
        </ul>
      </div>
    );
  };

  const getCooldownNotice = () => {
    if (updateCooldown === 0) return null;

    return (
      <div className="alert alert-info">
        <h6>
          <i className="bi bi-clock me-2"></i>
          Rating Update Cooldown
        </h6>
        <p className="mb-0">
          You can update your rating again in <strong>{updateCooldown} hours</strong>.
          This prevents frequent changes and maintains rating stability.
        </p>
      </div>
    );
  };

  useEffect(() => {
    checkRatingPattern();
    checkCooldown();
  }, [ratingHistory]);

  return (
    <div className="smart-rating-system">
      {/* Credibility Score */}
      <div className="card border-0 bg-light mb-3">
        <div className="card-body py-2">
          <div className="row align-items-center">
            <div className="col-sm-8">
              <div className="d-flex align-items-center">
                <span className="me-2">
                  {userRole === 'farmer' ? '🌾' : userRole === 'inspector' ? '🔍' : '🛒'}
                </span>
                <div>
                  <h6 className="mb-0">Your Rating Credibility</h6>
                  <small className="text-muted">
                    As {userRole}, your ratings have {(getRoleCredibility() * 100).toFixed(0)}% weight
                  </small>
                </div>
              </div>
            </div>
            <div className="col-sm-4 text-sm-end">
              <div className="progress" style={{ height: '8px' }}>
                <div 
                  className="progress-bar bg-info" 
                  style={{ width: `${getRoleCredibility() * 100}%` }}
                ></div>
              </div>
              <small className="text-muted">{(getRoleCredibility() * 100).toFixed(0)}% weight</small>
            </div>
          </div>
        </div>
      </div>

      {/* Warnings & Notices */}
      {getPatternWarning()}
      {getCooldownNotice()}

      {/* Rating Limits */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body p-3">
          <h6 className="text-primary mb-3">
            <i className="bi bi-shield-check me-2"></i>
            Rating Limits & Rules
          </h6>
          
          <div className="row g-3">
            <div className="col-sm-6 col-md-3">
              <div className="text-center">
                <div className="h5 text-primary mb-1">
                  {ratingRules[userRole].maxUpdatesPerDay - ratingHistory.filter(r => 
                    r.timestamp.toDateString() === new Date().toDateString()
                  ).length}
                </div>
                <small className="text-muted">Updates Left Today</small>
              </div>
            </div>
            
            <div className="col-sm-6 col-md-3">
              <div className="text-center">
                <div className="h5 text-warning mb-1">{ratingRules[userRole].cooldownHours}h</div>
                <small className="text-muted">Update Cooldown</small>
              </div>
            </div>
            
            <div className="col-sm-6 col-md-3">
              <div className="text-center">
                <div className="h5 text-info mb-1">{ratingHistory.length}</div>
                <small className="text-muted">Total Ratings</small>
              </div>
            </div>
            
            <div className="col-sm-6 col-md-3">
              <div className="text-center">
                <div className="h5 text-success mb-1">
                  {ratingHistory.length > 0 ? 
                    (ratingHistory.reduce((sum, r) => sum + r.averageScore, 0) / ratingHistory.length).toFixed(1) 
                    : '0.0'
                  }
                </div>
                <small className="text-muted">Avg Rating</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rating History */}
      {ratingHistory.length > 0 && (
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-light">
            <h6 className="mb-0">
              <i className="bi bi-clock-history me-2"></i>
              Your Rating History
            </h6>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Date</th>
                    <th>Rating</th>
                    <th>Reason</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {ratingHistory.slice(-5).reverse().map((rating) => (
                    <tr key={rating.id}>
                      <td>
                        <small>{rating.timestamp.toLocaleDateString()}</small>
                      </td>
                      <td>
                        <span className="badge bg-primary">
                          {rating.averageScore.toFixed(1)}/5
                        </span>
                      </td>
                      <td>
                        <small className="text-muted">
                          {rating.reason || 'No reason provided'}
                        </small>
                      </td>
                      <td>
                        <span className={`badge bg-${rating.isValid ? 'success' : 'danger'}`}>
                          {rating.isValid ? 'Valid' : 'Flagged'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Blockchain Transparency Note */}
      <div className="alert alert-info mt-3">
        <h6 className="alert-heading">
          <i className="bi bi-link-45deg me-2"></i>
          Blockchain Transparency
        </h6>
        <p className="mb-0 small">
          All ratings are recorded on blockchain with timestamps. 
          Suspicious patterns are automatically flagged for review.
          This ensures rating integrity and prevents manipulation.
        </p>
      </div>
    </div>
  );
};