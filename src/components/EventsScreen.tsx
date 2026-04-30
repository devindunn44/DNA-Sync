import React from 'react';
import { SharedEvent } from '../types';
import { formatDate, formatTime, cn } from '../lib/utils';
import { Calendar, Trash2, Edit2, Clock, MessageSquare } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { deleteDoc, doc } from 'firebase/firestore';

interface EventsScreenProps {
  sharedEvents: SharedEvent[];
  onAddEvent: () => void;
  onEditEvent: (event: SharedEvent) => void;
}

export default function EventsScreen({ sharedEvents, onAddEvent, onEditEvent }: EventsScreenProps) {
  
  const sortedEvents = [...sharedEvents].sort((a,b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this event? It will be removed for both partners.")) return;
    try {
      await deleteDoc(doc(db, 'events', id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `events/${id}`);
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="p-6 shrink-0 flex justify-between items-center">
        <h2 className="text-2xl font-bold font-serif tracking-tight text-primary">Shared Events</h2>
        <button 
          onClick={onAddEvent}
          className="text-accent text-sm font-bold uppercase tracking-widest hover:opacity-70 transition-opacity"
        >
          + New Event
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-20 space-y-4">
        {sortedEvents.length === 0 ? (
          <div className="text-center py-20 opacity-40">
            <Calendar className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <p className="font-semibold text-lg text-text-main">No shared events yet</p>
            <p className="text-sm">Start planning your future together</p>
          </div>
        ) : (
          sortedEvents.map((event) => (
            <div key={event.id} className="bg-surface border-2 border-gray-100 p-6 rounded-[2rem] shadow-sm relative group overflow-hidden transition-all hover:shadow-md">
              <div className="flex justify-between items-start mb-3">
                <div className="flex flex-col gap-1">
                  <h3 className="font-bold text-xl text-primary leading-tight">{event.title}</h3>
                  <div className="flex items-center gap-2 text-text-muted">
                    <Clock className="w-3.5 h-3.5 opacity-60" />
                    <span className="text-xs font-semibold tracking-wide">{formatDate(event.date)} · {formatTime(event.time)}</span>
                  </div>
                </div>
                <div className={cn(
                  "px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest",
                  event.tag === 'date night' ? "bg-accent/10 text-accent" : 
                  event.tag === 'errand' ? "bg-secondary/20 text-[#8a6a26]" :
                  "bg-primary/10 text-primary"
                )}>
                  {event.tag}
                </div>
              </div>

              {event.notes && (
                <div className="flex gap-3 bg-background/50 p-4 rounded-2xl mb-4">
                  <MessageSquare className="w-4 h-4 text-text-muted shrink-0 mt-1" />
                  <p className="text-sm text-text-muted italic leading-relaxed">"{event.notes}"</p>
                </div>
              )}

              <div className="flex justify-between items-center mt-4">
                <div className="flex -space-x-3">
                  <div className="w-8 h-8 rounded-full border-2 border-surface bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">JA</div>
                  <div className="w-8 h-8 rounded-full border-2 border-surface bg-secondary/20 flex items-center justify-center text-[10px] font-bold text-secondary">SA</div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => onEditEvent(event)}
                    className="p-2.5 rounded-xl bg-primary/5 text-primary hover:bg-primary/10 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(event.id)}
                    className="p-2.5 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
