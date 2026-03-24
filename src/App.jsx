import React, { useState } from 'react'
import { DropOffDetector } from './components/DropOffDetector'
import { OnboardingFlow } from './components/OnboardingFlow'
import { Dashboard } from './components/Dashboard'
import { useDropOffTracker } from './hooks/useDropOffTracker'
import { Layout } from './components/Layout'
import { Alerts } from './components/Alerts'

function App() {
  const { 
    stats, 
    sessions, 
    isSimulating, 
    alerts, 
    currentStepId, 
    demoMode,
    setDemoMode,
    setCurrentStepId, 
    simulateOneUser, 
    simulateManyUsers, 
    addAlert,
    trackOtpEvent
  } = useDropOffTracker();

  const [activeTab, setActiveTab] = useState('onboarding'); // 'onboarding' or 'dashboard'

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full p-6">
        {/* Left Column: The Interactive App Simulation */}
        <div className={`col-span-1 shadow-2xl rounded-3xl overflow-hidden glass min-h-[600px] transition-all duration-300 ${activeTab === 'onboarding' ? 'lg:col-span-8' : 'lg:col-span-4 lg:opacity-60 grayscale-[0.5]'}`}>
          <div className="flex flex-col h-full bg-slate-50/50">
            <div className="p-4 border-b bg-white/20 backdrop-blur pb-4">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-primary animate-pulse"></span>
                Product Onboarding
              </h2>
            </div>
            
            <div className="flex-1 p-8 relative overflow-y-auto">
              {activeTab === 'onboarding' ? (
                <OnboardingFlow 
                  currentStepId={currentStepId} 
                  setCurrentStepId={setCurrentStepId}
                  demoMode={demoMode}
                  trackOtpEvent={trackOtpEvent}
                  onComplete={() => {
                    addAlert("User completed onboarding!", "success");
                    // Stats are already updated in simulation-like logic but for manual testing:
                    // we could add real tracker here.
                  }}
                  onAbandon={(reason) => {
                    addAlert(`User abandoned at step ${currentStepId}: ${reason}`, "warning");
                  }}
                />
              ) : (
                <div className="flex items-center justify-center h-full text-slate-400 italic">
                  Switch to Onboarding to interact
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: The Analytics Dashboard */}
        <div className={`col-span-1 rounded-3xl overflow-hidden glass-dark transition-all duration-300 ${activeTab === 'dashboard' ? 'lg:col-span-8' : 'lg:col-span-4'}`}>
          <div className="flex flex-col h-full">
            <div className="p-4 border-b border-slate-700 bg-slate-900/40 pb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-400"></span>
                Insights Engine
              </h2>
            </div>
            
            <div className="flex-1 p-6 overflow-y-auto">
                <Dashboard 
                  stats={stats} 
                  sessions={sessions}
                  isSimulating={isSimulating}
                  demoMode={demoMode}
                  onSetDemoMode={setDemoMode}
                  onSimulateMany={simulateManyUsers}
                  onSimulateOne={simulateOneUser}
                />
            </div>
          </div>
        </div>
      </div>
      
      <DropOffDetector 
        currentStepId={currentStepId} 
        stats={stats} 
        addAlert={addAlert} 
        isSimulating={isSimulating}
      />
      <Alerts alerts={alerts} />
    </Layout>
  )
}

export default App
