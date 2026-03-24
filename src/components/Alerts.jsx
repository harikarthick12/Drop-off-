import React from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '../lib/utils'

export function Alerts({ alerts }) {
  if (alerts.length === 0) return null;

  return (
    <div className="fixed top-20 right-6 z-[1000] space-y-3 w-80 pointer-events-none">
      {alerts.map((alert, index) => (
        <div 
          key={alert.id} 
          className={cn(
            "pointer-events-auto p-4 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-start gap-3 animate-slide-up transition-all duration-500",
            alert.type === 'success' ? "bg-emerald-950/80 border-emerald-500/30 text-emerald-100" : 
            alert.type === 'warning' ? "bg-amber-950/80 border-amber-500/30 text-amber-100" : 
            "bg-blue-950/80 border-blue-500/30 text-blue-100"
          )}
          style={{ transitionDelay: `${index * 50}ms`, opacity: 1 - (index * 0.15) }}
        >
            <div className="p-1.5 rounded-xl bg-white/10 shrink-0">
                {alert.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : 
                 alert.type === 'warning' ? <AlertCircle className="w-5 h-5 text-amber-400" /> : 
                 <Info className="w-5 h-5 text-blue-400" />}
            </div>
            
            <div className="flex-1 min-w-0 pr-6">
                <p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-1">
                    System Event
                </p>
                <p className="text-sm font-medium leading-tight">
                    {alert.message}
                </p>
            </div>
            
            <button className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
                <X className="w-4 h-4" />
            </button>
        </div>
      ))}
    </div>
  )
}
