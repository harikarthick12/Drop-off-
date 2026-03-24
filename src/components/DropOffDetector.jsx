import React, { useEffect } from 'react'

export function DropOffDetector({ currentStepId, stats, addAlert, isSimulating }) {
  // Logic to detect if the CURRENT ACTIVE USER is struggling
  // This is a simulation of real-time monitoring
  useEffect(() => {
    if (isSimulating) return; // Don't alert for simulated bots
    
    // In a real app, this would monitor field changes, focus time, etc.
    const step = stats[currentStepId];
    if (step && step.retries > 0 && Math.random() > 0.5) {
        addAlert(`Warning: Elevated friction detected at ${step.name}. User is retrying.`, "warning");
    }
  }, [currentStepId, stats, isSimulating]);

  return null; // Invisible monitor
}
