import React, { useState, useEffect } from 'react';
import { QualityScore, QualityGrade } from '../../types';

interface RatingParty {
  id: string;
  name: string;
  role: 'farmer' | 'inspector' | 'buyer' | 'distributor';
  weight: number; // How much their rating counts
  canEdit: boolean;
  timestamp?: Date;
}

interface MultiPartyRatingProps {
  productId: string;
  currentUserRole: 'farmer' | 'inspector' | 'buyer' | 'distributor';
  onFinalRatingChange?: (rating: number, grade: QualityGrade) => void;
}

export const MultiPartyRating: React.FC<MultiPartyRatingProps> = ({
  productId,
  currentUserRole,
  onFinalRatingChange
}) => {
  const [ratings, setRatings] = useState<Record<string, { party: RatingParty; scores: Record<string, number> }>>({});
  const [finalRating, setFinalRating] = useState<number>(0);
  const [finalGrade, setFinalGrade] = useState<QualityGrade>(QualityGrade.C);

  // Rating weights based on role credibility
  const roleWeights = {
    farmer: 0.2,      // 20% weight (self-rating, less credible)
    inspector: 0.5,   // 50% weight (most credible, trained professional)
    buyer: 0.2,       // 20% weight (market feedback)
    distributor: 0.1  // 10% weight (logistics perspective)
  };

  const calculateWeightedRating = () => {
    let totalWeightedScore = 0;
    let totalWeight = 0;

    Object.values(ratings).forEach(({ party, scores }) => {
      const avgScore = Object.values(scores).reduce((sum, score) => sum + score, 0) / Object.values(scores).length;
      const weight = roleWeights[party.role];
      
      totalWeightedScore += avgScore * weight;
      totalWeight += weight;
    });

    const weightedAverage = totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
    setFinalRating(weightedAverage);
    
    // Calculate grade based on weighted average
    let grade: QualityGrade;
    if (weightedAverage >= 4.0) grade = QualityGrade.A;
    else if (weightedAverage >= 3.0) grade = QualityGrade.B;
    else grade = QualityGrade.C;
    
    setFinalGrade(grade);
    
    if (onFinalRatingChange) {
      onFinalRatingChange(weightedAverage, grade);
    }
  };

  useEffect(() => {
    calculateWeightedRating();
  }, [ratings]);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'farmer': return '🌾';
      case 'inspector': return '🔍';
      case 'buyer': return '🛒';
      case 'distributor': return '🚛';
      default: return '👤';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'farmer': return 'success';
      case 'inspector': return 'primary';
      case 'buyer': return 'warning';
      case 'distributor': return 'info';
      default: return 'secondary';
    }
  };

  return (
    <div className="multi-party-rating">
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-light">
          <h5 className="mb-0">
            <i className="bi bi-people me-2"></i>
            Multi-Party Quality Rating
          </h5>
          <small className="text-muted">
            Multiple stakeholders rate for transparency & credibility
          </small>
        </div>
        
        <div className="card-body">
          {/* Current Final Rating */}
          <div className="row mb-4">
            <div className="col-md-6">
              <div className="text-center p-3 bg-light rounded">
                <h6 className="text-muted mb-2">Weighted Final Rating</h6>
                <div className="h2 mb-1">
                  <span className={`badge bg-${finalGrade === 'A' ? 'success' : finalGrade === 'B' ? 'warning' : 'danger'} fs-4`}>
                    Grade {finalGrade}
                  </span>
                </div>
                <p className="mb-0 text-muted">{finalRating.toFixed(2)}/5.0</p>
              </div>
            </div>
            <div className="col-md-6">
              <div className="text-center p-3 bg-light rounded">
                <h6 className="text-muted mb-2">Rating Parties</h6>
                <div className="h4 mb-1">{Object.keys(ratings).length}</div>
                <p className="mb-0 text-muted">Stakeholders Rated</p>
              </div>
            </div>
          </div>

          {/* Rating Weight Legend */}
          <div className="mb-4">
            <h6>Rating Weight System</h6>
            <div className="row g-2">
              <div className="col-sm-6 col-md-3">
                <div className="d-flex align-items-center">
                  <span className="me-2">🔍</span>
                  <span className="fw-bold text-primary">Inspector: 50%</span>
                </div>
                <small className="text-muted">Most credible (trained)</small>
              </div>
              <div className="col-sm-6 col-md-3">
                <div className="d-flex align-items-center">
                  <span className="me-2">🌾</span>
                  <span className="fw-bold text-success">Farmer: 20%</span>
                </div>
                <small className="text-muted">Self-rating (biased)</small>
              </div>
              <div className="col-sm-6 col-md-3">
                <div className="d-flex align-items-center">
                  <span className="me-2">🛒</span>
                  <span className="fw-bold text-warning">Buyer: 20%</span>
                </div>
                <small className="text-muted">Market feedback</small>
              </div>
              <div className="col-sm-6 col-md-3">
                <div className="d-flex align-items-center">
                  <span className="me-2">🚛</span>
                  <span className="fw-bold text-info">Distributor: 10%</span>
                </div>
                <small className="text-muted">Logistics view</small>
              </div>
            </div>
          </div>

          {/* Individual Ratings */}
          <div className="row">
            {Object.entries(ratings).map(([partyId, { party, scores }]) => {
              const avgScore = Object.values(scores).reduce((sum, score) => sum + score, 0) / Object.values(scores).length;
              return (
                <div key={partyId} className="col-md-6 mb-3">
                  <div className="card border-0 bg-light">
                    <div className="card-body p-3">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex align-items-center">
                          <span className="me-2">{getRoleIcon(party.role)}</span>
                          <div>
                            <h6 className="mb-0">{party.name}</h6>
                            <small className={`text-${getRoleColor(party.role)}`}>
                              {party.role.toUpperCase()}
                            </small>
                          </div>
                        </div>
                        <div className="text-end">
                          <div className="fw-bold">{avgScore.toFixed(1)}/5</div>
                          <small className="text-muted">
                            {roleWeights[party.role] * 100}% weight
                          </small>
                        </div>
                      </div>
                      
                      {party.timestamp && (
                        <small className="text-muted">
                          <i className="bi bi-clock me-1"></i>
                          {party.timestamp.toLocaleDateString()}
                        </small>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Rating Button for Current User */}
          {!Object.values(ratings).some(r => r.party.role === currentUserRole) && (
            <div className="text-center">
              <button className="btn btn-primary btn-lg">
                <span className="me-2">{getRoleIcon(currentUserRole)}</span>
                Rate as {currentUserRole.toUpperCase()}
                <small className="d-block">
                  Your rating weight: {roleWeights[currentUserRole] * 100}%
                </small>
              </button>
            </div>
          )}

          {/* Transparency Note */}
          <div className="alert alert-info mt-4">
            <h6 className="alert-heading">
              <i className="bi bi-shield-check me-2"></i>
              Transparency & Credibility
            </h6>
            <ul className="mb-0 small">
              <li><strong>Inspector ratings</strong> have highest weight (trained professionals)</li>
              <li><strong>Farmer ratings</strong> have lower weight (self-rating bias)</li>
              <li><strong>Multiple parties</strong> ensure balanced assessment</li>
              <li><strong>Blockchain records</strong> prevent rating manipulation</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};