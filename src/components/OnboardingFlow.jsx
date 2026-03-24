import React, { useState, useEffect } from 'react'
import { ONBOARDING_STEPS } from '../data/mockData'
import { Check, Mail, Key, ShieldCheck, UserCircle, ArrowRight, Loader2, X, AlertTriangle, RefreshCcw } from 'lucide-react'
import { cn, delay } from '../lib/utils'

export function OnboardingFlow({ currentStepId, setCurrentStepId, onComplete, onAbandon, demoMode, trackOtpEvent }) {
  const [formData, setFormData] = useState({ email: '', otp: '', document: null, fullName: '', username: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [countdown, setCountdown] = useState(0);

  const currentStep = ONBOARDING_STEPS.find(s => s.id === currentStepId);

  // Countdown timer for Resend OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleNext = async () => {
    setLoading(true);
    setError(null);
    
    // STEP 1: Sending OTP (Proceed to Step 2)
    if (currentStepId === 1) {
      if (!formData.email.includes('@')) {
        setError("Please enter a valid email address");
        setLoading(false);
        return;
      }
      
      try {
        const response = await fetch('http://localhost:3001/api/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, demoMode })
        });
        const data = await response.json();
        
        if (data.success) {
          trackOtpEvent('START');
          setCurrentStepId(2);
          setCountdown(30);
        } else {
          setError(data.error || "System is busy.");
        }
      } catch (err) {
        setError("Connection to OTP server failed. Ensure `node server/server.js` is running.");
      }
      setLoading(false);
      return;
    }

    // STEP 2: Verifying OTP
    if (currentStepId === 2) {
      if (formData.otp.length < 6) {
        setError("Please enter the 6-digit code");
        setLoading(false);
        return;
      }

      trackOtpEvent('ATTEMPT');
      
      try {
        const response = await fetch('http://localhost:3001/api/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, otp: formData.otp })
        });
        const data = await response.json();
        
        if (data.success) {
          setCurrentStepId(3);
        } else {
          setError(data.error);
        }
      } catch (err) {
        setError("Verification server unavailable.");
      }
      setLoading(false);
      return;
    }

    // STEP 3: KYC Upload
    if (currentStepId === 3) {
      await delay(1500);
      setCurrentStepId(4);
      setLoading(false);
      return;
    }

    // STEP 4: Profile Completion
    if (currentStepId === ONBOARDING_STEPS.length) {
      await delay(1000);
      onComplete();
      setCurrentStepId(1);
      setFormData({ email: '', otp: '', document: null, fullName: '', username: '' });
    }
    setLoading(false);
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setLoading(true);
    trackOtpEvent('RESEND');
    
    try {
      await fetch('http://localhost:3001/api/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, demoMode })
      });
      setCountdown(60);
      setError("New OTP sent to your email!");
    } catch (err) {
      setError("Failed to resend.");
    }
    setLoading(false);
  };

  const icons = {
    1: <Mail className="w-8 h-8" />,
    2: <Key className="w-8 h-8" />,
    3: <ShieldCheck className="w-8 h-8" />,
    4: <UserCircle className="w-8 h-8" />,
  };

  return (
    <div className="max-w-md mx-auto h-full flex flex-col pt-4">
      {/* Simulation Info Bar */}
      <div className={cn(
        "mb-8 p-3 rounded-2xl border flex items-center justify-between transition-all",
        demoMode === 'STRUGGLE' ? "bg-amber-500/10 border-amber-500/20 shadow-lg shadow-amber-500/5" : "bg-slate-100 border-slate-200"
      )}>
        <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", demoMode === 'STRUGGLE' ? "bg-amber-500 animate-pulse" : "bg-slate-400")}></div>
            <span className="text-[10px] font-black uppercase tracking-tighter text-slate-500">
                Mode: {demoMode === 'STRUGGLE' ? "Friction Enabled" : "High Performance"}
            </span>
        </div>
        <div className="text-[10px] font-mono font-bold text-slate-400">
            LOC: {formData.email ? formData.email.split('@')[0] : "SESSION"}
        </div>
      </div>

      {/* Stepper Header */}
      <div className="relative mb-16 flex justify-between px-4">
        <div className="stepper-line"></div>
        <div className="stepper-line stepper-line-active" style={{ width: `${(currentStepId - 1) * 33.33}%` }}></div>
        {ONBOARDING_STEPS.map((step) => (
          <div key={step.id} className="relative z-10 flex flex-col items-center">
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 border-2 text-xs",
              currentStepId > step.id ? "bg-primary border-primary text-white" : 
              currentStepId === step.id ? "bg-white border-primary text-primary shadow-lg shadow-primary/20 scale-110" : 
              "bg-white border-muted text-slate-300"
            )}>
              {currentStepId > step.id ? <Check className="w-4 h-4 stroke-[3]" /> : <span>{step.id}</span>}
            </div>
            <span className={cn(
                "absolute -bottom-8 text-[9px] font-bold uppercase tracking-widest whitespace-nowrap",
                currentStepId === step.id ? "text-primary" : "text-slate-400"
            )}>
                {step.name.split(' ')[0]}
            </span>
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="flex-1 space-y-8 animate-slide-up">
        <div className="space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                {icons[currentStepId]}
            </div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">
               {currentStepId === 2 && demoMode === 'STRUGGLE' ? "Friction: Slow OTP" : currentStep.name}
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed">
               {currentStepId === 2 && demoMode === 'STRUGGLE' 
                ? "Simulating a technical bottleneck where email delivery is delayed by 10s. This helps demonstrate abandonment detection." 
                : currentStep.description}
            </p>
        </div>

        <div className="space-y-4">
            {currentStepId === 1 && (
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Connect with Email</label>
                    <input 
                        type="email" 
                        placeholder="your@email.com"
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-800"
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        onKeyDown={e => e.key === 'Enter' && handleNext()}
                    />
                </div>
            )}
            {currentStepId === 2 && (
                <div className="space-y-6">
                    <div className="relative h-14 w-full">
                        <div className="flex justify-between gap-2 h-full">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className={cn(
                                    "flex-1 bg-white border rounded-xl flex items-center justify-center text-xl font-bold transition-all",
                                    formData.otp.length === i - 1 ? "border-primary ring-2 ring-primary/20 scale-105" : "border-slate-200 text-slate-700",
                                    formData.otp.length >= i ? "border-primary/50" : ""
                                )}>
                                    {formData.otp[i-1] || ""}
                                </div>
                            ))}
                        </div>
                        <input 
                            className="absolute inset-0 w-full h-full opacity-0 cursor-text z-20"
                            id="otp-input"
                            autoFocus
                            maxLength={6}
                            value={formData.otp}
                            onChange={e => setFormData({ ...formData, otp: e.target.value.replace(/[^0-9]/g, '') })}
                            onKeyDown={e => e.key === 'Enter' && handleNext()}
                        />
                    </div>
                    
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between text-[11px] font-bold tracking-widest uppercase">
                            <span className="text-slate-400">Didn't receive code?</span>
                            <button 
                                onClick={handleResend}
                                disabled={countdown > 0 || loading}
                                className={cn(
                                    "flex items-center gap-1.5 transition-colors",
                                    countdown > 0 ? "text-slate-300" : "text-primary hover:underline hover:text-primary-dark"
                                )}
                            >
                                <RefreshCcw className={cn("w-3 h-3", loading && "animate-spin")} />
                                {countdown > 0 ? `Retry in ${countdown}s` : "Resend OTP"}
                            </button>
                        </div>
                        <p className="text-[10px] text-slate-400 italic text-center">
                            Check your inbox for a message from "Verification Team".
                        </p>
                    </div>
                </div>
            )}
            {currentStepId === 3 && (
                <div className="space-y-4">
                    <div 
                        onClick={() => document.getElementById('file-upload')?.click()}
                        className={cn(
                            "border-2 border-dashed rounded-2xl p-12 text-center flex flex-col items-center gap-4 transition-all cursor-pointer group",
                            formData.document ? "border-primary bg-primary/5 shadow-inner" : "border-slate-200 bg-slate-50/50 hover:bg-slate-50"
                        )}
                    >
                        <div className={cn(
                            "w-12 h-12 rounded-full shadow-sm flex items-center justify-center transition-transform group-hover:scale-110",
                            formData.document ? "bg-primary text-white" : "bg-white text-slate-400"
                        )}>
                            {formData.document ? <Check className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
                        </div>
                        <div className="space-y-1">
                            {formData.document ? (
                                <>
                                    <p className="font-bold text-primary">Document Captured</p>
                                    <p className="text-[10px] text-slate-500 font-mono">{formData.document.name}</p>
                                </>
                            ) : (
                                <>
                                    <p className="font-bold text-slate-700">Click to upload your ID</p>
                                    <p className="text-xs text-slate-400 font-medium">Any image file will work for demo</p>
                                </>
                            )}
                        </div>
                        <input 
                            type="file" 
                            id="file-upload" 
                            className="hidden" 
                            onChange={e => setFormData({ ...formData, document: e.target.files[0] })}
                        />
                    </div>
                </div>
            )}
            {currentStepId === 4 && (
                <div className="space-y-3 animate-slide-up">
                    <input 
                        placeholder="Full Name"
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-800"
                        value={formData.fullName}
                        onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    />
                    <input 
                        placeholder="Pick a Username"
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-slate-800"
                        value={formData.username}
                        onChange={e => setFormData({ ...formData, username: e.target.value })}
                        onKeyDown={e => e.key === 'Enter' && handleNext()}
                    />
                </div>
            )}

            {error && (
                <div className={cn(
                    "flex items-center gap-2 p-3.5 rounded-xl border text-xs font-bold animate-shake transition-all shadow-sm",
                    error.includes("sent") ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-red-50 text-red-600 border-red-100"
                )}>
                    {error.includes("sent") ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                    {error}
                </div>
            )}
        </div>

        <div className="pt-8 space-y-4">
            <button 
                onClick={handleNext}
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-primary/20"
            >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Continue <ArrowRight className="w-5 h-5" /></>}
            </button>
            <button 
                onClick={() => onAbandon("USER_DROPPED")}
                className="w-full py-2 text-slate-400 text-[10px] font-black hover:text-red-500 transition-colors uppercase tracking-[0.2em]"
            >
                Abandon Flow
            </button>
        </div>
      </div>
    </div>
  )
}
