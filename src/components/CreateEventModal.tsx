import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { SharedEvent } from '../types';
import { format } from 'date-fns';
import { X, Calendar, Clock, Tag, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  partnershipId?: string;
  selectedDate: Date;
  eventToEdit?: SharedEvent | null;
}

const TAGS = ["date night", "family", "errand", "fitness", "travel", "other"];

export default function CreateEventModal({ 
  isOpen, 
  onClose, 
  partnershipId, 
  selectedDate,
  eventToEdit 
}: CreateEventModalProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(format(selectedDate, 'yyyy-MM-dd'));
  const [time, setTime] = useState('19:00');
  const [notes, setNotes] = useState('');
  const [tag, setTag] = useState('date night');
  const [reminder, setReminder] = useState('30m');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (eventToEdit) {
      setTitle(eventToEdit.title);
      setDate(eventToEdit.date);
      setTime(eventToEdit.time);
      setNotes(eventToEdit.notes || '');
      setTag(eventToEdit.tag);
      setReminder(eventToEdit.reminder || '30m');
    } else {
      setTitle('');
      setDate(format(selectedDate, 'yyyy-MM-dd'));
      setTime('19:00');
      setNotes('');
      setTag('date night');
      setReminder('30m');
    }
  }, [eventToEdit, selectedDate, isOpen]);

  const handleSave = async () => {
    if (!auth.currentUser || !partnershipId || !title) return;
    setLoading(true);
    const eventData = {
      title,
      date,
      time,
      notes,
      tag,
      reminder,
      partnershipId,
      createdBy: auth.currentUser.uid,
      updatedAt: new Date().toISOString(),
    };

    try {
      if (eventToEdit) {
        await updateDoc(doc(db, 'events', eventToEdit.id), eventData);
      } else {
        await addDoc(collection(db, 'events'), {
          ...eventData,
          createdAt: new Date().toISOString(),
        });
      }
      onClose();
    } catch (e) {
      handleFirestoreError(e, eventToEdit ? OperationType.UPDATE : OperationType.CREATE, 'events');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
      />
      
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-lg bg-surface rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold font-serif tracking-tight text-primary">
              {eventToEdit ? 'Edit Event' : 'New Shared Event'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-full transition-colors text-text-muted">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-2">What's happening?</label>
              <div className="relative">
                <input 
                  autoFocus
                  placeholder="e.g. Dinner at our favorite spot"
                  className="w-full bg-background border-2 border-transparent p-5 rounded-3xl outline-none focus:border-accent text-lg font-medium transition-all"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-2">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input 
                    type="date"
                    className="w-full bg-background border-2 border-transparent py-4 pl-12 pr-4 rounded-3xl outline-none focus:border-accent font-semibold transition-all"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-2">Time</label>
                <div className="relative">
                  <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                  <input 
                    type="time"
                    className="w-full bg-background border-2 border-transparent py-4 pl-12 pr-4 rounded-3xl outline-none focus:border-accent font-semibold transition-all"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-2">Reminder</label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <select 
                  className="w-full bg-background border-2 border-transparent py-4 pl-12 pr-4 rounded-3xl outline-none focus:border-accent font-semibold transition-all appearance-none"
                  value={reminder}
                  onChange={(e) => setReminder(e.target.value)}
                >
                  <option value="none">No reminder</option>
                  <option value="5m">5 minutes before</option>
                  <option value="15m">15 minutes before</option>
                  <option value="30m">30 minutes before</option>
                  <option value="1h">1 hour before</option>
                  <option value="1d">1 day before</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-2">Category</label>
              <div className="flex flex-wrap gap-2">
                {TAGS.map(t => (
                  <button
                    key={t}
                    onClick={() => setTag(t)}
                    className={cn(
                      "px-4 py-2 rounded-2xl text-xs font-bold uppercase tracking-wider border-2 transition-all",
                      tag === t ? "bg-accent border-accent text-white shadow-md shadow-accent/20" : "bg-background border-transparent text-text-muted hover:border-gray-200"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-2">Notes</label>
              <div className="relative">
                <MessageSquare className="absolute left-5 top-5 w-4 h-4 text-text-muted" />
                <textarea 
                  rows={2}
                  placeholder="Any details or links?"
                  className="w-full bg-background border-2 border-transparent py-4 pl-14 pr-5 rounded-3xl outline-none focus:border-accent transition-all resize-none"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="mt-10 pb-4">
            <button 
              disabled={loading || !title}
              onClick={handleSave}
              className="w-full bg-primary text-white p-5 rounded-3xl font-bold shadow-xl shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50"
            >
              {loading ? 'Saving...' : eventToEdit ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
