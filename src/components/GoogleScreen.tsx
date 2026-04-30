import React, { useState } from 'react';
import { Globe, Shield, Check, RefreshCw, Calendar as CalIcon, Settings, Info } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export default function GoogleScreen() {
  const [connected, setConnected] = useState(true);
  const [calSubs, setCalSubs] = useState({
    "Personal": true,
    "Work": true,
    "Holidays": false,
    "Birthdays": true
  });

  const toggleCal = (name: string) => {
    setCalSubs(prev => ({ ...prev, [name]: !prev[name as keyof typeof prev] }));
  };

  return (
    <div className="p-6 pb-24 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex justify-between items-center px-2">
        <h2 className="text-2xl font-bold font-serif tracking-tight text-primary">Google Sync</h2>
        <div className="flex items-center gap-2 bg-green-50 text-green-600 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
          <Check className="w-3.5 h-3.5" />
          Connected
        </div>
      </div>

      {/* Integration Card */}
      <div className="bg-surface border-2 border-gray-100 p-8 rounded-[2.5rem] shadow-sm space-y-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-[2rem] bg-[#e8f0fe] flex items-center justify-center shrink-0 shadow-sm border-2 border-white">
            <svg width="40" height="40" viewBox="0 0 20 20">
              <rect x="2" y="3" width="16" height="15" rx="2" fill="#4285F4"/>
              <rect x="2" y="3" width="16" height="6" rx="2" fill="#EA4335"/>
              <rect x="2" y="7" width="16" height="2" fill="#EA4335"/>
              <path d="M6 10h3v3H6zM11 10h3v3h-3zM6 14h3v2" fill="#fff" opacity=".8"/>
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-xl text-primary leading-tight mb-2">Google Calendar</h3>
            <p className="text-sm text-text-muted leading-relaxed">Your external schedule is being imported automatically into SyncSpace.</p>
          </div>
        </div>

        <div className="bg-background/50 p-4 rounded-3xl flex items-start gap-3">
          <Shield className="w-4 h-4 text-accent mt-0.5 shrink-0" />
          <p className="text-[10px] font-bold text-accent uppercase tracking-widest leading-relaxed">Privacy Protected: Your work notes are never shared with partners unless explicitly moved to SyncSpace.</p>
        </div>
      </div>

      {/* Calendar Selection */}
      <div className="space-y-4">
        <div className="flex justify-between items-center ml-4">
          <h2 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Active Subscriptions</h2>
          <button className="text-[10px] font-bold text-accent uppercase tracking-[0.2em] flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>
        </div>
        
        <div className="space-y-3">
          {Object.entries(calSubs).map(([name, active]) => (
            <div key={name} className="bg-surface border-2 border-gray-100 p-5 rounded-[2rem] flex items-center justify-between shadow-sm group hover:border-gray-200 transition-all">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                  active ? "bg-primary/5 text-primary" : "bg-gray-100 text-text-muted opacity-50"
                )}>
                  <CalIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className={cn("font-bold transition-all", active ? "text-primary" : "text-text-muted")}>{name}</p>
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest opacity-60">
                    {active ? 'Synced' : 'Inactive'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => toggleCal(name)}
                className={cn(
                  "w-12 h-7 rounded-full relative transition-all duration-300",
                  active ? "bg-accent" : "bg-gray-200"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-5 h-5 rounded-full bg-white transition-all duration-300 shadow-sm",
                  active ? "left-6" : "left-1"
                )} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Pro Tip */}
      <div className="bg-accent/5 p-6 rounded-[2.5rem] border-2 border-accent/10 flex items-start gap-4 mx-2">
        <Info className="w-6 h-6 text-accent shrink-0 mt-1" />
        <div className="space-y-2">
          <p className="font-bold text-accent text-sm uppercase tracking-wide">Sync Tip</p>
          <p className="text-sm text-text-main/80 leading-relaxed">
            Events from your Google Calendars appear in the Today view so you can see your partner's availability alongside your own.
          </p>
        </div>
      </div>
    </div>
  );
}
