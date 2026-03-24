import React from 'react'
import { LayoutDashboard, Users, Zap, TrendingDown, Info, Settings, MousePointer2 } from 'lucide-react'

export function Layout({ children, activeTab, setActiveTab }) {
  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 selection:bg-primary/30">
      {/* Background decoration */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[150px] -z-10 rounded-full animate-pulse-slow"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[150px] -z-10 rounded-full animate-pulse-slow delay-1000"></div>

      {/* Sidebar / Top Nav */}
      <nav className="fixed top-0 left-0 right-0 h-16 border-b border-white/5 bg-slate-950/50 backdrop-blur-xl z-[100] grid grid-cols-12 items-center px-6">
        <div className="col-span-3 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400 tracking-tighter">
                DROP-OFF RADAR
            </span>
        </div>
        
        <div className="col-span-6 flex justify-center gap-1 bg-slate-900/40 p-1 rounded-2xl w-fit mx-auto border border-white/5">
            <button 
                onClick={() => setActiveTab('onboarding')}
                className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === 'onboarding' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-slate-400 hover:text-white'}`}
            >
                <MousePointer2 className="w-4 h-4" /> Simulation View
            </button>
            <button 
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ${activeTab === 'dashboard' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-slate-400 hover:text-white'}`}
            >
                <LayoutDashboard className="w-4 h-4" /> Insight Engine
            </button>
        </div>

        <div className="col-span-3 flex justify-end gap-3 text-slate-400 whitespace-nowrap overflow-hidden">
            <span className="text-xs bg-slate-900/80 px-3 py-1.5 rounded-full border border-white/5 flex items-center gap-2">
                <Users className="w-3 h-3 text-blue-400" /> Total Users: <span className="text-white font-mono">1.2k+</span>
            </span>
        </div>
      </nav>

      <main className="pt-24 pb-12 w-full max-w-[1600px] mx-auto min-h-screen">
        {children}
      </main>
      
      {/* Small notification bar */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full border border-white/5 bg-slate-900/80 backdrop-blur text-[10px] text-slate-500 flex items-center gap-4 z-50">
        <span className="flex items-center gap-1"><Info className="w-3 h-3" /> System Operational</span>
        <span className="w-1 h-3 border-r border-white/10"></span>
        <span>Version 1.0.4 - Hackathon Edition</span>
      </div>
    </div>
  )
}
