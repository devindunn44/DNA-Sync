import React, { useState, useEffect, useMemo } from 'react';
import { 
  onAuthStateChanged, 
  User as FirebaseUser,
  signOut
} from 'firebase/auth';
import { 
  doc, 
  onSnapshot, 
  setDoc, 
  updateDoc, 
  serverTimestamp,
  collection,
  query,
  where,
  getDoc,
  getDocs
} from 'firebase/firestore';
import { auth, db, signInWithGoogle, handleFirestoreError, OperationType } from './lib/firebase';
import { UserProfile, Partnership, SharedEvent, Notification } from './types';
import { generateShareCode, cn } from './lib/utils';
import { 
  Calendar, 
  Users, 
  Globe, 
  List, 
  Settings, 
  Bell, 
  Plus, 
  LogOut, 
  Copy, 
  RefreshCw, 
  Check, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  Trash2,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, addDays, startOfWeek, isSameDay, parseISO } from 'date-fns';

// Components
import AuthScreen from './components/AuthScreen';
import TodayScreen from './components/TodayScreen';
import PartnerScreen from './components/PartnerScreen';
import GoogleScreen from './components/GoogleScreen';
import EventsScreen from './components/EventsScreen';
import SettingsScreen from './components/SettingsScreen';
import NotificationScreen from './components/NotificationScreen';
import LinkScreen from './components/LinkScreen';
import Modal from './components/Modal';
import CreateEventModal from './components/CreateEventModal';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [partnership, setPartnership] = useState<Partnership | null>(null);
  const [partnerProfile, setPartnerProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('today');
  const [sharedEvents, setSharedEvents] = useState<SharedEvent[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SharedEvent | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Week View Logic
  const weekStart = useMemo(() => startOfWeek(selectedDate, { weekStartsOn: 0 }), [selectedDate]);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (event: SharedEvent) => {
    setEditingEvent(event);
    setIsCreateModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsCreateModalOpen(false);
    setEditingEvent(null);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) {
        setProfile(null);
        setPartnership(null);
        setPartnerProfile(null);
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;

    const userRef = doc(db, 'users', user.uid);
    const unsub = onSnapshot(userRef, async (snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        setProfile(data);
        
        // Load partnership if exists
        if (data.partnershipId) {
          const partnershipRef = doc(db, 'partnerships', data.partnershipId);
          onSnapshot(partnershipRef, (pSnap) => {
            if (pSnap.exists()) {
              setPartnership({ id: pSnap.id, ...pSnap.data() } as Partnership);
              const partnerId = pSnap.data().user1 === user.uid ? pSnap.data().user2 : pSnap.data().user1;
              
              // Load partner profile
              onSnapshot(doc(db, 'users', partnerId), (partnerSnap) => {
                if (partnerSnap.exists()) {
                  setPartnerProfile(partnerSnap.data() as UserProfile);
                }
              });
            }
          });
        }
      } else {
        // Create profile if first time
        const newProfile: UserProfile = {
          uid: user.uid,
          email: user.email!,
          displayName: user.displayName || 'New User',
          photoURL: user.photoURL,
          shareCode: generateShareCode(),
          theme: 'A',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        try {
          await setDoc(userRef, newProfile);
        } catch (e) {
          handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}`);
        }
      }
      setLoading(false);
    });

    return unsub;
  }, [user]);

  useEffect(() => {
    if (!profile?.uid) {
      setSharedEvents([]);
      return;
    }

    // Query for events belonging to the partnership OR personal events
    const queryId = profile.partnershipId || profile.uid;
    const eventsQuery = query(
      collection(db, 'events'),
      where('partnershipId', '==', queryId)
    );

    const unsub = onSnapshot(eventsQuery, (snap) => {
      const evs = snap.docs.map(d => ({ id: d.id, ...d.data() } as SharedEvent));
      setSharedEvents(evs);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'events');
    });

    return unsub;
  }, [profile?.partnershipId, profile?.uid]);

  useEffect(() => {
    if (!user) return;

    const notifQuery = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid)
    );

    const unsub = onSnapshot(notifQuery, (snap) => {
      const ns = snap.docs.map(d => ({ id: d.id, ...d.data() } as Notification));
      setNotifications(ns.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    });

    return unsub;
  }, [user]);

  const handleSignOut = () => signOut(auth);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return <AuthScreen />;

  const renderScreen = () => {
    switch (activeTab) {
      case 'today': return <TodayScreen profile={profile} partnerProfile={partnerProfile} sharedEvents={sharedEvents} selectedDate={selectedDate} weekDays={weekDays} setSelectedDate={setSelectedDate} onEditEvent={handleOpenEdit} />;
      case 'partner': return <PartnerScreen partnerProfile={partnerProfile} sharedEvents={sharedEvents} />;
      case 'gcal': return <GoogleScreen />;
      case 'events': return <EventsScreen sharedEvents={sharedEvents} onAddEvent={handleOpenCreate} onEditEvent={handleOpenEdit} />;
      case 'settings': return <SettingsScreen profile={profile} handleSignOut={handleSignOut} />;
      case 'link': return <LinkScreen profile={profile} partnership={partnership} partnerProfile={partnerProfile} />;
      case 'notifications': return <NotificationScreen notifications={notifications} />;
      default: return <TodayScreen profile={profile} partnerProfile={partnerProfile} sharedEvents={sharedEvents} selectedDate={selectedDate} weekDays={weekDays} setSelectedDate={setSelectedDate} onEditEvent={handleOpenEdit} />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-text-main font-sans overflow-hidden">
      {/* Top Status Bar */}
      <div className="bg-primary text-white px-4 pt-2 pb-1 flex justify-between items-center text-xs font-semibold shrink-0">
        <span>{format(new Date(), 'HH:mm')}</span>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white/10 rounded-full px-2 py-0.5 cursor-pointer hover:bg-white/20 transition-colors" onClick={() => setIsSyncing(true)}>
            <div className={cn("w-2 h-2 rounded-full", isSyncing ? "bg-secondary animate-pulse" : "bg-green-400")} />
            <span>{isSyncing ? 'Syncing...' : 'Synced'}</span>
          </div>
          <Clock className="w-3 h-3 opacity-60" />
        </div>
      </div>

      {/* Header */}
      <header className="bg-primary text-white p-4 pb-5 shrink-0 flex justify-between items-center">
        <div>
          <h1 className="font-serif text-2xl font-light tracking-tight">SyncSpace</h1>
          <p className="text-xs opacity-60 mt-0.5">{format(selectedDate, 'EEEE, MMMM d')}</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSelectedDate(d => addDays(d, -7))}
            className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setSelectedDate(new Date())}
            className="px-3 h-8 rounded-xl bg-white/10 flex items-center justify-center text-[10px] font-bold uppercase tracking-widest hover:bg-white/20 transition-colors"
          >
            Today
          </button>
          <button 
            onClick={() => setSelectedDate(d => addDays(d, 7))}
            className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        <div 
          className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-semibold cursor-pointer overflow-hidden border-2 border-white/10 shadow-lg"
          onClick={() => setActiveTab('settings')}
        >
          {profile?.photoURL ? (
            <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            profile?.displayName?.charAt(0) || user.email?.charAt(0).toUpperCase()
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab + format(selectedDate, 'yyyyMMdd')}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="h-full"
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>

        {/* Floating Action Button */}
        {['today', 'events'].includes(activeTab) && (
          <div className="fixed right-4 bottom-28 z-40">
            <button 
              onClick={handleOpenCreate}
              className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all"
            >
              <Plus className="w-8 h-8" />
            </button>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-gray-100 flex justify-around items-center px-2 pt-2 pb-6 z-50">
        <NavItem id="today" label="Today" active={activeTab === 'today'} icon={<Calendar className="w-5 h-5" />} onClick={setActiveTab} />
        <NavItem id="partner" label="Partner" active={activeTab === 'partner'} icon={<Users className="w-5 h-5" />} onClick={setActiveTab} />
        <NavItem id="gcal" label="Google" active={activeTab === 'gcal'} icon={<Globe className="w-5 h-5" />} onClick={setActiveTab} />
        <NavItem id="events" label="Events" active={activeTab === 'events'} icon={<List className="w-5 h-5" />} onClick={setActiveTab} />
        <NavItem id="notifications" label="Alerts" active={activeTab === 'notifications'} icon={<Bell className="w-5 h-5" />} onClick={setActiveTab} />
        <NavItem id="settings" label="Settings" active={activeTab === 'settings'} icon={<Settings className="w-5 h-5" />} onClick={setActiveTab} />
      </nav>

      <CreateEventModal 
        isOpen={isCreateModalOpen} 
        onClose={handleCloseModal} 
        partnershipId={profile?.partnershipId || profile?.uid}
        selectedDate={selectedDate}
        eventToEdit={editingEvent}
      />

      {/* Sync Status Modal */}
      <Modal isOpen={isSyncing} onClose={() => setIsSyncing(false)}>
        <div className="text-center p-6 bg-surface rounded-3xl shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
            <RefreshCw className="w-10 h-10 text-accent animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-text-main mb-2">Syncing calendars</h2>
          <p className="text-sm text-text-muted mb-6">Updating events with {partnerProfile?.displayName || 'partner'}...</p>
          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mb-6">
            <motion.div 
              className="bg-accent h-full shadow-[0_0_10px_rgba(14,107,102,0.5)]"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 2, ease: "easeInOut" }}
              onAnimationComplete={() => setTimeout(() => setIsSyncing(false), 500)}
            />
          </div>
          <button 
            onClick={() => setIsSyncing(false)}
            className="text-text-muted text-sm font-semibold hover:text-text-main"
          >
            Cancel
          </button>
        </div>
      </Modal>
    </div>
  );
}

function NavItem({ id, label, active, icon, onClick }: { id: string, label: string, active: boolean, icon: React.ReactNode, onClick: (id: string) => void }) {
  return (
    <button 
      onClick={() => onClick(id)}
      className={cn(
        "flex flex-col items-center gap-1 flex-1 py-1 transition-all duration-300",
        active ? "text-primary scale-110" : "text-text-muted opacity-40 hover:opacity-100"
      )}
    >
      <div className="relative">
        {icon}
        {active && <motion.div layoutId="nav-glow" className="absolute -inset-2 bg-primary/5 rounded-full -z-10 blur-sm" />}
      </div>
      <span className={cn("text-[10px] font-bold tracking-tight uppercase", active ? "opacity-100" : "opacity-0")}>{label}</span>
    </button>
  );
}
