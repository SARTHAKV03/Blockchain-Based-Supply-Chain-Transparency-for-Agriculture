import React, { useState, useEffect } from 'react';
import { QualityGrade, IQualityInspection } from '../../types';
import { qualityService } from '../../services/qualityService';

interface QualityStats {
  totalInspections: number;
  passRate: number;
  failRate: number;
  averageScore: number;
  gradeDistribution: {
    A: number;
    B: number;
    C: number;
  };
  recentTrend: 'up' | 'down' | 'stable';
  weeklyData: {
    week: string;
    inspections: number;
    passRate: number;
  }[];
}

export const QualityMetricsDashboard: React.FC = () => {
  const [stats, setStats] = useState<QualityStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQualityStats();
  }, []);

  const loadQualityStats = async () => {
    try {
      setLoading(true);
      
      // Get all quality inspections
      const response = await qualityService.getInspections();
      const inspections = response.data.inspections;
      
      if (inspections.length === 0) {
        setStats({
          totalInspections: 0,
          passRate: 0,
          failRate: 0,
          averageScore: 0,
          gradeDistribution: { A: 0, B: 0, C: 0 },
          recentTrend: 'stable',
          weeklyData: []
        });
        return;
      }

      // Calculate statistics
      const totalInspections = inspections.length;
      
      // Calculate grade distribution
      const gradeDistribution = { A: 0, B: 0, C: 0 };
      let totalScore = 0;
      let passCount = 0;

      inspections.forEach((inspection: IQualityInspection) => {
        const grade = inspection.metrics?.overallGrade || QualityGrade.C;
        gradeDistribution[grade as keyof typeof gradeDistribution]++;
        
        // Calculate average score (assuming 3-point scale for A, B, C)
        const gradeToScore: Record<QualityGrade, number> = { A: 3, B: 2, C: 1 };
        totalScore += gradeToScore[grade as QualityGrade];
        
        // Count as pass if grade is A or B (C is considered borderline/fail)
        if (['A', 'B'].includes(grade)) {
          passCount++;
        }
      });

      const averageScore = totalScore / totalInspections;
      const passRate = (passCount / totalInspections) * 100;
      const failRate = 100 - passRate;

      // Calculate weekly data (last 4 weeks)
      const weeklyData = calculateWeeklyData(inspections);
      
      // Determine trend
      const recentTrend = calculateTrend(weeklyData);

      setStats({
        totalInspections,
        passRate,
        failRate,
        averageScore,
        gradeDistribution,
        recentTrend,
        weeklyData
      });

    } catch (error) {
      console.error('Failed to load quality stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateWeeklyData = (inspections: IQualityInspection[]) => {
    const weeks = [];
    const now = new Date();
    
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(now.getTime() - (i * 7 * 24 * 60 * 60 * 1000));
      const weekEnd = new Date(weekStart.getTime() + (7 * 24 * 60 * 60 * 1000));
      
      const weekInspections = inspections.filter(inspection => {
        const inspectionDate = new Date(inspection.inspectionDate);
        return inspectionDate >= weekStart && inspectionDate < weekEnd;
      });

      const weekPassCount = weekInspections.filter(inspection => 
        ['A', 'B'].includes(inspection.metrics?.overallGrade || 'C')
      ).length;

      weeks.push({
        week: `Week ${4 - i}`,
        inspections: weekInspections.length,
        passRate: weekInspections.length > 0 ? (weekPassCount / weekInspections.length) * 100 : 0
      });
    }
    
    return weeks;
  };

  const calculateTrend = (weeklyData: { week: string; inspections: number; passRate: number; }[]) => {
    if (weeklyData.length < 2) return 'stable';
    
    const lastWeek = weeklyData[weeklyData.length - 1];
    const previousWeek = weeklyData[weeklyData.length - 2];
    
    if (lastWeek.passRate > previousWeek.passRate + 5) return 'up';
    if (lastWeek.passRate < previousWeek.passRate - 5) return 'down';
    return 'stable';
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'success';
      case 'B': return 'info';
      case 'C': return 'warning';
      default: return 'secondary';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return 'bi-trending-up text-success';
      case 'down': return 'bi-trending-down text-danger';
      default: return 'bi-dash text-muted';
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '300px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="alert alert-warning">
        <i className="bi bi-exclamation-triangle me-2"></i>
        Failed to load quality statistics. Please try again.
      </div>
    );
  }

  return (
    <div className="quality-metrics-dashboard">
      {/* Summary Cards */}
      <div className="row mb-4">
        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center">
              <div className="flex-shrink-0 me-3">
                <div className="bg-primary bg-gradient rounded-3 p-3">
                  <i className="bi bi-clipboard-data text-white fs-4"></i>
                </div>
              </div>
              <div>
                <div className="fs-5 fw-bold text-dark">{stats.totalInspections}</div>
                <div className="text-muted small">Total Inspections</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center">
              <div className="flex-shrink-0 me-3">
                <div className="bg-success bg-gradient rounded-3 p-3">
                  <i className="bi bi-check-circle text-white fs-4"></i>
                </div>
              </div>
              <div>
                <div className="fs-5 fw-bold text-success">{stats.passRate.toFixed(1)}%</div>
                <div className="text-muted small">Pass Rate</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center">
              <div className="flex-shrink-0 me-3">
                <div className="bg-warning bg-gradient rounded-3 p-3">
                  <i className="bi bi-star text-white fs-4"></i>
                </div>
              </div>
              <div>
                <div className="fs-5 fw-bold text-warning">{stats.averageScore.toFixed(1)}/3</div>
                <div className="text-muted small">Average Score</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-3 col-md-6 mb-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center">
              <div className="flex-shrink-0 me-3">
                <div className="bg-info bg-gradient rounded-3 p-3">
                  <i className={`bi ${getTrendIcon(stats.recentTrend)} text-white fs-4`}></i>
                </div>
              </div>
              <div>
                <div className="fs-5 fw-bold text-info text-capitalize">{stats.recentTrend}</div>
                <div className="text-muted small">Recent Trend</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {stats.totalInspections === 0 ? (
        <div className="row">
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-body text-center py-5">
                <i className="bi bi-clipboard-x display-1 text-muted mb-3"></i>
                <h4 className="text-muted">No Quality Inspections Yet</h4>
                <p className="text-muted mb-4">
                  Start conducting quality inspections to see detailed metrics and analytics here.
                </p>
                <button 
                  className="btn btn-success"
                  onClick={() => window.location.hash = '#inspections'}
                >
                  <i className="bi bi-plus-circle me-2"></i>
                  Create First Inspection
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Charts Row */}
          <div className="row mb-4">
            {/* Grade Distribution */}
            <div className="col-lg-6 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-white border-bottom-0 pb-0">
                  <h6 className="fw-bold mb-0">
                    <i className="bi bi-pie-chart me-2 text-primary"></i>
                    Quality Grade Distribution
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row g-2">
                    {Object.entries(stats.gradeDistribution).map(([grade, count]) => {
                      const percentage = stats.totalInspections > 0 ? (count / stats.totalInspections) * 100 : 0;
                      return (
                        <div key={grade} className="col-12 mb-2">
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className={`badge bg-${getGradeColor(grade)} me-2`}>Grade {grade}</span>
                            <small className="text-muted">{count} ({percentage.toFixed(1)}%)</small>
                          </div>
                          <div className="progress" style={{ height: '8px' }}>
                            <div 
                              className={`progress-bar bg-${getGradeColor(grade)}`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Pass/Fail Chart */}
            <div className="col-lg-6 mb-4">
              <div className="card border-0 shadow-sm h-100">
                <div className="card-header bg-white border-bottom-0 pb-0">
                  <h6 className="fw-bold mb-0">
                    <i className="bi bi-check-square me-2 text-success"></i>
                    Pass/Fail Analysis
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row g-3">
                    <div className="col-6">
                      <div className="text-center">
                        <div className="display-4 text-success fw-bold">{stats.passRate.toFixed(0)}%</div>
                        <div className="text-muted small">Pass Rate</div>
                        <div className="small text-success">Grades A, B</div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="text-center">
                        <div className="display-4 text-danger fw-bold">{stats.failRate.toFixed(0)}%</div>
                        <div className="text-muted small">Fail Rate</div>
                        <div className="small text-danger">Grade C</div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="progress" style={{ height: '12px' }}>
                      <div 
                        className="progress-bar bg-success" 
                        style={{ width: `${stats.passRate}%` }}
                      ></div>
                      <div 
                        className="progress-bar bg-danger" 
                        style={{ width: `${stats.failRate}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Weekly Trend */}
          <div className="row">
            <div className="col-12">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-bottom-0 pb-0">
                  <h6 className="fw-bold mb-0">
                    <i className="bi bi-graph-up me-2 text-info"></i>
                    Weekly Quality Trends
                  </h6>
                </div>
                <div className="card-body">
                  <div className="row g-3">
                    {stats.weeklyData.map((week, index) => (
                      <div key={index} className="col-lg-3 col-md-6">
                        <div className="border rounded p-3 text-center">
                          <h6 className="fw-bold mb-1">{week.week}</h6>
                          <div className="fs-5 fw-bold text-primary">{week.inspections}</div>
                          <div className="small text-muted mb-2">Inspections</div>
                          <div className={`small fw-bold ${week.passRate >= 80 ? 'text-success' : week.passRate >= 60 ? 'text-warning' : 'text-danger'}`}>
                            {week.passRate.toFixed(1)}% Pass
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default QualityMetricsDashboard;