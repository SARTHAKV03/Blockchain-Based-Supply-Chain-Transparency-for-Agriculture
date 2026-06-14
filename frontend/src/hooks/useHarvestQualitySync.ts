import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { updateHarvestQualityGrade } from '../store/slices/harvestSlice';
import { QualityGrade } from '../types';

/**
 * Custom hook to listen for harvest quality grade updates from quality inspections
 * This enables real-time UI updates when quality inspections update harvest grades
 */
export const useHarvestQualitySync = () => {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const handleHarvestGradeUpdate = (event: CustomEvent) => {
      const { harvestId, qualityGrade, harvest } = event.detail;
      
      console.log('🔄 useHarvestQualitySync: Received harvest grade update', {
        harvestId,
        qualityGrade,
        timestamp: new Date().toISOString()
      });

      // Dispatch Redux action to update harvest in store
      dispatch(updateHarvestQualityGrade({
        harvestId,
        qualityGrade: qualityGrade as QualityGrade,
        updatedAt: harvest?.updatedAt || new Date().toISOString()
      }));
    };

    const handleGeneralHarvestUpdate = (event: CustomEvent) => {
      const { harvestId, qualityGrade, updatedHarvest } = event.detail;
      
      if (qualityGrade && harvestId) {
        console.log('🔄 useHarvestQualitySync: Received general harvest update', {
          harvestId,
          qualityGrade,
          timestamp: new Date().toISOString()
        });

        // Dispatch Redux action for general harvest updates too
        dispatch(updateHarvestQualityGrade({
          harvestId,
          qualityGrade: qualityGrade as QualityGrade,
          updatedAt: updatedHarvest?.updatedAt || new Date().toISOString()
        }));
      }
    };

    // Listen for specific harvest grade update events
    window.addEventListener('harvestGradeUpdated', handleHarvestGradeUpdate as EventListener);
    
    // Also listen for general harvest update events (backward compatibility)
    window.addEventListener('harvestUpdated', handleGeneralHarvestUpdate as EventListener);

    // Cleanup event listeners
    return () => {
      window.removeEventListener('harvestGradeUpdated', handleHarvestGradeUpdate as EventListener);
      window.removeEventListener('harvestUpdated', handleGeneralHarvestUpdate as EventListener);
    };
  }, [dispatch]);

  return null; // This hook doesn't return anything, it just manages side effects
};