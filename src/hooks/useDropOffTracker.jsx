import { useState, useCallback, useMemo, useEffect } from "react"
import { INITIAL_STATS, ONBOARDING_STEPS } from "../data/mockData"

export function useDropOffTracker() {
  const [stats, setStats] = useState(INITIAL_STATS);
  const [sessions, setSessions] = useState([]);
  const [currentStepId, setCurrentStepId] = useState(1);
  const [isSimulating, setIsSimulating] = useState(false);
  const [alerts, setAlerts] = useState([]);

  // Use state ref for simulation to avoid staleness
  const addSession = (session) => {
    setSessions(prev => [...prev.slice(-100), session]); // Keep last 100 for recent UI
    
    setStats(prev => {
      const newStats = { ...prev };
      
      session.steps.forEach((step, idx) => {
        const stepId = idx + 1;
        const currentStepStats = { ...prev[stepId] };
        currentStepStats.reasons = { ...currentStepStats.reasons };
        
        currentStepStats.visits += 1;
        currentStepStats.totalTime += step.time;
        currentStepStats.retries += (step.retries || 0);
        
        if (step.completed) {
          currentStepStats.completions += 1;
        } else {
          currentStepStats.drops += 1;
          if (step.reason) {
            currentStepStats.reasons[step.reason] += 1;
          }
        }
        
        currentStepStats.avgTime = currentStepStats.totalTime / currentStepStats.visits;
        newStats[stepId] = currentStepStats;
      });
      
      return newStats;
    });
  };

  const simulateOneUser = useCallback(() => {
    const sessionSteps = [];
    let dropped = false;
    
    for (let i = 0; i < ONBOARDING_STEPS.length; i++) {
        const stepDefinition = ONBOARDING_STEPS[i];
        
        // Random friction calculation
        const chance = Math.random();
        const baseFriction = stepDefinition.baseFriction;
        
        const time = 2000 + Math.random() * 8000; // 2-10s
        const retries = Math.random() > 0.8 ? Math.floor(Math.random() * 3) : 0;
        
        if (chance < baseFriction) {
            // Drop off
            let reason = "FRICTION";
            if (i === 1) reason = "TECHNICAL"; // OTP is tech-heavy
            if (i === 2) reason = "TRUST"; // KYC is trust-heavy
            if (i === 3) reason = "COGNITIVE"; // Profile is cognitive
            
            sessionSteps.push({
                completed: false,
                time,
                retries,
                reason
            });
            dropped = true;
            break;
        } else {
            sessionSteps.push({
                completed: true,
                time,
                retries,
            });
        }
    }
    
    addSession({ steps: sessionSteps, timestamp: Date.now() });
  }, []);

  const simulateManyUsers = useCallback((count = 100) => {
    setIsSimulating(true);
    let i = 0;
    const interval = setInterval(() => {
        simulateOneUser();
        i++;
        if (i >= count) {
            clearInterval(interval);
            setIsSimulating(false);
        }
    }, 300); // 300ms - manageable for the CPU and Recharts
  }, [simulateOneUser]);

  const addAlert = (message, type = "info") => {
    const id = Date.now();
    setAlerts(prev => [{ id, message, type }, ...prev].slice(0, 5));
    setTimeout(() => {
        setAlerts(prev => prev.filter(a => a.id !== id));
    }, 5000);
  };

  const [demoMode, setDemoMode] = useState('NORMAL'); // 'NORMAL' or 'STRUGGLE'
  const [otpLog, setOtpLog] = useState({ attempts: 0, resends: 0, startTime: null });

  const trackOtpEvent = useCallback((type) => {
    setOtpLog(prev => {
      const newLog = { ...prev };
      if (type === 'START') newLog.startTime = Date.now();
      if (type === 'ATTEMPT') newLog.attempts += 1;
      if (type === 'RESEND') newLog.resends += 1;
      return newLog;
    });

    // Also update existing dashboard stats in real-time
    setStats(prev => {
        const newStats = { ...prev };
        const otpStats = { ...newStats[2] };
        if (type === 'ATTEMPT' || type === 'RESEND') {
            otpStats.retries += 1;
        }
        newStats[2] = otpStats;
        return newStats;
    });
  }, []);

  return {
    stats,
    sessions,
    isSimulating,
    alerts,
    currentStepId,
    demoMode,
    otpLog,
    setDemoMode,
    setCurrentStepId,
    simulateOneUser,
    simulateManyUsers,
    addAlert,
    trackOtpEvent
  };
}
