import React from 'react';
import { UserProfile, SharedEvent } from '../types';
import { format, isSameDay, parseISO } from 'date-fns';
import { cn, formatTime } from '../lib/utils';
import { Clock, Trash2, Calendar as CalIcon, Edit2, Bell } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { deleteDoc, doc } from 'firebase/firestore';

import { motion } from 'motion/react';

interface TodayScreenProps {
  profile: UserProfile | null;
  partnerProfile: UserProfile | null;
  sharedEvents: SharedEvent[];
  selectedDate: Date;
  weekDays: Date[];
  setSelectedDate: (d: Date) => void;
  onEditEvent: (event: SharedEvent) => void;
}

export default function TodayScreen({ 
  profile, 
  partnerProfile, 
  sharedEvents, 
  selectedDate, 
  weekDays,
  setSelectedDate,
  onEditEvent
}: TodayScreenProps) {
  
  const dailyEvents = sharedEvents.filter(e => {
    try {
      const eventDate = parseISO(e.date);
      return isSameDay(eventDate, selectedDate);
    } catch {
      return e.date === format(selectedDate, 'yyyy-MM-dd');
    }
  }).sort((a,b) => a.time.localeCompare(b.time));

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'events', id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `events/${id}`);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Week Navigation */}
      <div className="bg-surface border-b border-gray-100 p-4 pb-2 z-10 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <span className="font-bold text-text-main text-lg">{format(selectedDate, 'MMMM yyyy')}</span>
          <div className="flex gap-1">
             {/* Shift controls are in App header, but we could add mini ones here */}
          </div>
        </div>
        <div className="flex gap-2">
          {weekDays.map((date) => {
            const isSelected = isSameDay(date, selectedDate);
            const isToday = isSameDay(date, new Date());
            return (
              <button
                key={date.toISOString()}
                onClick={() => setSelectedDate(date)}
                className={cn(
                  "flex-1 flex flex-col items-center py-3 rounded-2xl transition-all relative overflow-hidden",
                  isSelected ? "bg-primary text-white shadow-lg" : "hover:bg-gray-50",
                  isToday && !isSelected && "border-2 border-primary/20"
                )}
              >
                <span className={cn("text-[10px] font-bold uppercase tracking-widest mb-1", isSelected ? "text-white/70" : "text-text-muted")}>
                  {format(date, 'EEE')}
                </span>
                <span className={cn("text-lg font-semibold", isSelected ? "text-white" : "text-text-main")}>
                  {format(date, 'd')}
                </span>
                {/* Dots for events */}
                <div className="flex gap-1 mt-1.5 h-1">
                  {sharedEvents.some(e => e.date === format(date, 'yyyy-MM-dd')) && (
                    <div className={cn("w-1 h-1 rounded-full", isSelected ? "bg-white/80" : "bg-accent")} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {dailyEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 opacity-40">
            <div className="w-16 h-16 rounded-3xl bg-gray-100 flex items-center justify-center mb-4">
              <CalIcon className="w-8 h-8 text-text-muted" />
            </div>
            <p className="font-semibold text-lg">Clear day</p>
            <p className="text-sm">Enjoy your time together</p>
          </div>
        ) : (
          dailyEvents.map((event) => (
            <motion.div 
              key={event.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative group"
            >
              <div className={cn(
                "p-4 rounded-3xl border-l-[6px] shadow-sm hover:shadow-md transition-all group-active:scale-[0.98]",
                event.tag === 'date night' ? "bg-accent/5 border-l-accent" : 
                event.tag === 'errand' ? "bg-secondary/10 border-l-secondary" :
                "bg-primary/5 border-l-primary"
              )}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-text-muted opacity-60" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted opacity-80">
                      {formatTime(event.time)}
                    </span>
                    {event.reminder && event.reminder !== 'none' && (
                      <span className="text-[10px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-md flex items-center gap-1 uppercase tracking-tighter">
                        <Bell className="w-2.5 h-2.5" />
                        {event.reminder}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button 
                      onClick={() => onEditEvent(event)}
                      className="p-1 hover:bg-primary/10 text-primary rounded-lg transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(event.id)}
                      className="p-1 hover:bg-red-50 text-red-500 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3 className={cn(
                  "font-bold text-lg leading-tight mb-1",
                  event.tag === 'date night' ? "text-accent" : 
                  event.tag === 'errand' ? "text-[#8a6a26]" :
                  "text-primary"
                )}>
                  {event.title}
                </h3>
                {event.notes && (
                  <p className="text-sm text-text-muted line-clamp-2 leading-relaxed italic opacity-80">
                    "{event.notes}"
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between">
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full",
                    event.tag === 'date night' ? "bg-accent/10 text-accent" : 
                    event.tag === 'errand' ? "bg-secondary/20 text-[#8a6a26]" :
                    "bg-primary/10 text-primary"
                  )}>
                    {event.tag}
                  </span>
                  <div className="flex -space-x-2">
                    <div className="w-6 h-6 rounded-full border-2 border-white bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary shrink-0">JA</div>
                    <div className="w-6 h-6 rounded-full border-2 border-white bg-secondary/20 flex items-center justify-center text-[10px] font-bold text-secondary shrink-0">SA</div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
