import React from 'react';
import { Notification } from '../types';
import { Bell, Clock, Trash2, CheckCircle2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { formatDistanceToNow, parseISO } from 'date-fns';

interface NotificationScreenProps {
  notifications: Notification[];
}

export default function NotificationScreen({ notifications }: NotificationScreenProps) {
  
  const handleMarkAsRead = async (id: string, read: boolean) => {
    if (read) return;
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `notifications/${id}`);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'notifications', id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `notifications/${id}`);
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="p-6 shrink-0 flex justify-between items-center">
        <h2 className="text-2xl font-bold font-serif tracking-tight text-primary">Notifications</h2>
        <span className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Latest First</span>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-24 space-y-4">
        {notifications.length === 0 ? (
          <div className="text-center py-20 opacity-30">
            <Bell className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <p className="font-semibold text-lg text-text-main">No alerts right now</p>
            <p className="text-sm">We'll let you know when things change</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div 
              key={n.id} 
              onMouseEnter={() => handleMarkAsRead(n.id, n.read)}
              className={`p-5 rounded-[2rem] border-2 transition-all relative group flex items-start gap-4 ${n.read ? 'bg-surface border-gray-100 opacity-60' : 'bg-accent/5 border-accent shadow-sm'}`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${n.read ? 'bg-gray-100 text-text-muted' : 'bg-accent/20 text-accent'}`}>
                {n.read ? <CheckCircle2 className="w-6 h-6" /> : <Bell className="w-6 h-6" />}
              </div>
              <div className="flex-1 min-w-0 pr-4">
                <p className={`text-sm leading-relaxed mb-2 ${n.read ? 'text-text-muted' : 'text-text-main font-semibold'}`}>
                  {n.message}
                </p>
                <div className="flex items-center gap-2 opacity-60">
                  <Clock className="w-3 h-3" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">
                    {formatDistanceToNow(parseISO(n.createdAt))} ago
                  </span>
                </div>
              </div>
              <button 
                onClick={() => handleDelete(n.id)}
                className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-50 text-red-500 rounded-xl transition-all h-fit"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
