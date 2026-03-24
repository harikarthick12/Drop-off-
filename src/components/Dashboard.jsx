import React, { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area } from 'recharts'
import { TrendingDown, Clock, AlertCircle, Sparkles, Filter, MoreHorizontal, Activity, ArrowUpRight, Zap } from 'lucide-react'
import { DROP_OFF_REASONS, ONBOARDING_STEPS } from '../data/mockData'
import { cn } from '../lib/utils'

export function Dashboard({ stats, sessions, isSimulating, onSimulateMany, onSimulateOne, demoMode, onSetDemoMode }) {
  // Safety guard for stats
  if (!stats) return <div className="p-8 text-center text-slate-500">Initializing Insights...</div>;

  const chartData = useMemo(() => {
    try {
        return ONBOARDING_STEPS.map(step => {
            const s = stats[step.id] || {};
            return {
                name: step.name.split(' ')[0],
                visits: Number(s.visits || 0),
                completions: Number(s.completions || 0),
                drops: Number(s.drops || 0),
                rate: s.visits > 0 ? ((s.drops / s.visits) * 100).toFixed(1) : "0"
            };
        });
    } catch (e) {
        console.error("Chart data calculation failed", e);
        return [];
    }
  }, [stats]);

  const totalVisits = chartData.length > 0 ? chartData[0].visits : 0;
  const totalCompletions = chartData.length > 0 ? chartData[chartData.length - 1].completions : 0;
  const overallConversion = totalVisits > 0 ? ((totalCompletions / totalVisits) * 100).toFixed(1) : "0";

  const recommendations = useMemo(() => {
    try {
        return ONBOARDING_STEPS
            .map(step => stats[step.id])
            .filter(s => s && s.visits > 0)
            .map(s => {
                const dropRate = (s.drops || 0) / (s.visits || 1) * 100;
                const reasonKeys = Object.keys(s.reasons || {});
                const maxReasonKey = reasonKeys.length > 0 
                  ? reasonKeys.reduce((a, b) => (s.reasons[a] || 0) >= (s.reasons[b] || 0) ? a : b)
                  : null;
                
                const avgTimeMs = s.avgTime || 0;
                const retryRate = (s.retries || 0) / (s.visits || 1);
                const impact = (dropRate * 0.5) + (avgTimeMs / 10000 * 30) + (retryRate * 20);
                
                return {
                    id: s.id,
                    name: s.name,
                    dropRate: dropRate.toFixed(1),
                    avgTime: (avgTimeMs / 1000).toFixed(1),
                    reason: maxReasonKey && DROP_OFF_REASONS[maxReasonKey] ? DROP_OFF_REASONS[maxReasonKey].label : "Friction",
                    impact: impact.toFixed(1),
                    priority: impact > 25 ? "CRITICAL" : impact > 10 ? "HIGH" : "MODERATE",
                    fix: getFix(s.id, maxReasonKey)
                };
            })
            .sort((a, b) => Number(b.impact) - Number(a.impact));
    } catch (e) {
        console.error("Recommendations calculation failed", e);
        return [];
    }
  }, [stats]);

  function getFix(id, reason) {
    const fixes = {
      1: "Enable social login to reduce email friction.",
      2: "Implement auto-OTP detection or WhatsApp backup.",
      3: "Clarify document photo requirements with overlay guides.",
      4: "Make non-essential fields optional or deferred."
    };
    return fixes[id] || "Target high-friction fields for simplification.";
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Simulation Controls */}
      <div className="flex items-center justify-between p-1 bg-slate-900/40 rounded-2xl border border-white/5 pr-4">
        <div className="flex gap-2 p-1 border-r border-white/5 pr-2 mr-2">
            <button 
                onClick={() => onSetDemoMode('NORMAL')}
                className={cn(
                    "px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all",
                    demoMode === 'NORMAL' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/20" : "text-slate-500 hover:text-slate-300"
                )}
            >
                Normal Flow
            </button>
            <button 
                onClick={() => onSetDemoMode('STRUGGLE')}
                className={cn(
                    "px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all",
                    demoMode === 'STRUGGLE' ? "bg-amber-500/20 text-amber-400 border border-amber-500/20" : "text-slate-500 hover:text-slate-300"
                )}
            >
                Struggle Mode
            </button>
        </div>
        <div className="flex gap-2 p-1">
            <button 
                onClick={onSimulateOne}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl transition-all active:scale-95"
            >
                Add 1 User
            </button>
            <button 
                onClick={() => onSimulateMany(100)}
                disabled={isSimulating}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
            >
                {isSimulating ? "Simulating..." : <><Activity className="w-4 h-4" /> Simulate 100 Users</>}
            </button>
        </div>
        <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold hidden sm:block">
            {isSimulating ? "Receiving Data Packets..." : "Live Feed Ready"}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard 
            title="Overall Conversion" 
            value={`${overallConversion}%`} 
            trend="+2.4%" 
            icon={<Filter className="text-blue-400" />} 
        />
        <StatCard 
            title="Drop-off Users" 
            value={Math.round(chartData.reduce((a, b) => a + b.drops, 0))} 
            trend="-12%" 
            icon={<TrendingDown className="text-red-400" />} 
        />
        <StatCard 
            title="Avg User Time" 
            value="2m 45s" 
            trend="+5s" 
            icon={<Clock className="text-purple-400" />} 
        />
      </div>

      {/* Funnel Visualization */}
      <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 min-h-[400px]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
                Conversion Funnel
            </h3>
            <div className="flex gap-4 text-[10px] uppercase font-bold tracking-widest">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Success</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500"></span> Abandoned</span>
            </div>
        </div>

        <div className="h-[300px] w-full min-h-[300px]">
            {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} 
                            dy={10}
                        />
                        <YAxis hide />
                        <Tooltip 
                            cursor={{ fill: 'rgba(255,255,255,0.05)' }} 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Bar dataKey="completions" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} barSize={40} />
                        <Bar dataKey="drops" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            ) : (
                <div className="h-full flex items-center justify-center text-slate-500 text-sm">No data to visualize</div>
            )}
        </div>
      </div>

      {/* Insights */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-500" /> Actionable Insights
        </h3>
        
        <div className="grid grid-cols-1 gap-3">
            {recommendations.length > 0 ? recommendations.slice(0, 3).map((rec, i) => (
                <div key={rec.id || i} className="group glass-dark p-5 rounded-2xl flex flex-col gap-4 hover:border-white/20 transition-all border border-white/5 relative overflow-hidden">
                    <div className={cn(
                        "absolute top-0 left-0 w-1.5 h-full",
                        rec.priority === "CRITICAL" ? "bg-red-500" : 
                        rec.priority === "HIGH" ? "bg-orange-500" : "bg-blue-500"
                    )} />
                    
                    <div className="flex items-start gap-4">
                        <div className="p-2.5 rounded-xl bg-slate-800/50 text-slate-400 group-hover:text-white transition-colors">
                            <AlertCircle className="w-5 h-5" />
                        </div>
                        
                        <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-200">{rec.name}</span>
                                <span className={cn(
                                    "text-[10px] font-black px-2.5 py-1 rounded-full",
                                    rec.priority === "CRITICAL" ? "bg-red-500/20 text-red-400" : 
                                    rec.priority === "HIGH" ? "bg-orange-500/20 text-orange-400" : "bg-blue-500/20 text-blue-400"
                                )}>
                                    {rec.priority}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500">
                                <span className="text-red-400 font-bold">{rec.dropRate}%</span> abandonment via <span className="text-slate-300 font-medium">{rec.reason}</span>.
                            </p>
                        </div>
                    </div>

                    <div className="bg-slate-900/60 p-4 rounded-xl border border-white/5 space-y-3">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                            <Zap className="w-3 h-3" /> Proposed Solution
                        </div>
                        <p className="text-sm font-semibold text-slate-200">{rec.fix}</p>
                        <p className="text-[10px] text-slate-500 italic leading-relaxed">
                            Data Rationale: Users are consistently dropping at this step with {rec.avgTime}s median friction. 
                            Implementing this fix targets the primary {rec.reason} bottleneck to improve conversion by an estimated 12-18%.
                        </p>
                    </div>
                </div>
            )) : (
                <div className="p-12 text-center border-2 border-dashed border-white/5 rounded-3xl text-slate-600 text-sm italic">
                    Once data flows in, AI-driven recommendations will appear here.
                </div>
            )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, trend, icon }) {
    return (
        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 relative group hover:border-white/10 transition-colors">
            <div className="flex justify-between items-start">
                <div className="p-2.5 rounded-xl bg-slate-800/50">
                    {icon}
                </div>
                <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                    <ArrowUpRight className="w-3 h-3" /> {trend}
                </div>
            </div>
            <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{title}</p>
                <p className="text-2xl font-black text-white">{value}</p>
            </div>
        </div>
    )
}
