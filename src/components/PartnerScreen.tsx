import React from 'react';
import { UserProfile, SharedEvent } from '../types';
import { Users, Clock, Smile, MessageSquare, Zap } from 'lucide-react';
import { format, isSameDay, parseISO } from 'date-fns';
import { cn, formatTime } from '../lib/utils';

interface PartnerScreenProps {
  partnerProfile: UserProfile | null;
  sharedEvents: SharedEvent[];
}

export default function PartnerScreen({ partnerProfile, sharedEvents }: PartnerScreenProps) {
  
  const todayKey = format(new Date(), 'yyyy-MM-dd');
  const partnerTodayEvents = sharedEvents.filter(e => e.date === todayKey);

  const availability = [
    { day: 'Mon', start: 20, end: 80 },
    { day: 'Tue', start: 30, end: 90 },
    { day: 'Wed', start: 10, end: 70 },
    { day: 'Thu', start: 40, end: 100 },
    { day: 'Fri', start: 20, end: 60 },
  ];

  if (!partnerProfile) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-full opacity-40">
        <Users className="w-16 h-16 mb-4 text-text-muted" />
        <h2 className="text-xl font-bold mb-2">No partner linked</h2>
        <p className="text-sm">Link with your partner to see their schedule and find time together.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background animate-in fade-in slide-in-from-right-4 duration-500 overflow-y-auto pb-24">
      {/* Partner Banner */}
      <div className="bg-secondary/10 p-8 flex items-center gap-6 border-b border-gray-100 mb-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-[2.5rem] bg-secondary flex items-center justify-center text-3xl font-bold text-white shadow-xl shadow-secondary/20">
            {partnerProfile.displayName?.charAt(0) || 'P'}
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 border-4 border-white rounded-full shadow-sm" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-primary tracking-tight leading-none mb-2">{partnerProfile.displayName}</h2>
          <div className="flex items-center gap-2 text-text-muted">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <p className="text-xs font-bold uppercase tracking-widest opacity-80">Active now · {partnerTodayEvents.length} events today</p>
          </div>
        </div>
      </div>

      <div className="px-6 space-y-8">
        {/* Availability Card */}
        <section className="bg-surface border-2 border-gray-100 p-8 rounded-[2.5rem] shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />
          
          <div className="flex justify-between items-center mb-8 relative">
            <h3 className="font-bold text-lg text-primary">Weekly Overlap</h3>
            <span className="bg-accent/10 text-accent font-bold text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-xl">18 hrs free together</span>
          </div>

          <div className="space-y-4 relative">
            {availability.map((a) => (
              <div key={a.day} className="flex items-center gap-4">
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] w-8">{a.day}</span>
                <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden relative">
                  <div 
                    className="absolute h-full bg-accent/30 rounded-full" 
                    style={{ left: `${a.start}%`, right: `${100 - a.end}%` }} 
                  />
                  {/* Indicators for busy times */}
                  <div className="absolute h-full w-[10%] bg-primary/20 left-[10%]" />
                  <div className="absolute h-full w-[15%] bg-secondary/30 left-[35%]" />
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4 mt-8 pt-6 border-t border-gray-50 flex-wrap">
            <LegendItem color="bg-accent/30" label="Overlap" />
            <LegendItem color="bg-primary/20" label="You busy" />
            <LegendItem color="bg-secondary/30" label="Partner busy" />
          </div>
        </section>

        {/* Schedule Preview */}
        <section className="space-y-4 pb-4">
          <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-4">Schedule Preview</h3>
          {partnerTodayEvents.length === 0 ? (
            <div className="bg-surface border-2 border-dashed border-gray-200 p-10 rounded-[2.5rem] text-center opacity-50">
              <Smile className="w-10 h-10 mx-auto mb-3 text-text-muted" />
              <p className="text-sm font-semibold">No public events shared today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {partnerTodayEvents.map((e) => (
                <div key={e.id} className="bg-surface border-2 border-gray-100 p-5 rounded-[2rem] shadow-sm hover:border-gray-200 transition-all flex items-center justify-between group">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-secondary/5 flex items-center justify-center text-secondary">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-primary leading-tight">{e.title}</p>
                      <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest opacity-60 mt-1">{formatTime(e.time)}</p>
                    </div>
                  </div>
                  <MessageSquare className="w-5 h-5 text-text-muted opacity-0 group-hover:opacity-40 transition-opacity" />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Action Blocks */}
        <div className="grid grid-cols-2 gap-4">
          <button className="bg-primary/5 p-6 rounded-[2rem] text-left hover:bg-primary/10 transition-all group">
            <Zap className="w-6 h-6 text-primary mb-3" />
            <p className="font-bold text-primary mb-1">Suggest Date</p>
            <p className="text-[10px] uppercase font-bold text-primary/60 tracking-wider">Smart feature</p>
          </button>
          <button className="bg-accent/5 p-6 rounded-[2rem] text-left hover:bg-accent/10 transition-all group">
            <Smile className="w-6 h-6 text-accent mb-3" />
            <p className="font-bold text-accent mb-1">Send Nudge</p>
            <p className="text-[10px] uppercase font-bold text-accent/60 tracking-wider">Quick reaction</p>
          </button>
        </div>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string, label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-3 h-3 rounded-full", color)} />
      <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{label}</span>
    </div>
  );
}
