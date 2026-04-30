import React from 'react';
import { UserProfile } from '../types';
import { LogOut, User, Link2, Bell, Shield, Palette, RefreshCw } from 'lucide-react';
import { cn } from '../lib/utils';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

interface SettingsScreenProps {
  profile: UserProfile | null;
  handleSignOut: () => void;
}

const THEMES = [
  { id: 'A', name: 'SyncSpace Pro', colors: ['#0B3A5A', '#D9A441', '#0E6B66'] },
  { id: 'B', name: 'Warm Couple', colors: ['#c45', '#FFD3B6', '#3a9fd8'] },
  { id: 'C', name: 'Productivity', colors: ['#0052CC', '#36B37E', '#FF5630'] },
  { id: 'D', name: 'Deep Dark', colors: ['#1E88E5', '#90CAF9', '#FFAB40'] }
];

export default function SettingsScreen({ profile, handleSignOut }: SettingsScreenProps) {
  
  const updateTheme = async (themeId: string) => {
    if (!profile) return;
    try {
      await updateDoc(doc(db, 'users', profile.uid), { theme: themeId });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${profile.uid}`);
    }
  };

  return (
    <div className="p-6 pb-24 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <h2 className="text-2xl font-bold font-serif tracking-tight text-primary px-2">Account Preference</h2>

      <div className="space-y-6">
        {/* User Card */}
        <section className="bg-surface border-2 border-gray-100 p-6 rounded-[2.5rem] shadow-sm flex items-center gap-6">
          <div className="w-20 h-20 rounded-[2rem] bg-primary/10 flex items-center justify-center text-3xl font-bold text-primary shrink-0">
            {profile?.photoURL ? (
              <img src={profile.photoURL} alt="Avatar" className="w-full h-full object-cover rounded-[2rem]" referrerPolicy="no-referrer" />
            ) : (
              profile?.displayName?.charAt(0) || '?'
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-xl text-primary truncate leading-none mb-2">{profile?.displayName}</h3>
            <p className="text-sm text-text-muted truncate mb-3">{profile?.email}</p>
            <button 
              onClick={handleSignOut}
              className="flex items-center gap-2 text-xs font-bold text-red-500 uppercase tracking-widest hover:opacity-70 transition-opacity"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </section>

        {/* Global Settings */}
        <section className="space-y-4">
          <h2 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-4">Preferences</h2>
          <div className="bg-surface border-2 border-gray-100 rounded-[2.5rem] overflow-hidden shadow-sm divide-y divide-gray-100">
            <SettingsItem icon={<RefreshCw className="w-5 h-5" />} label="Sync Settings" sub="Real-time updates enabled" />
            <SettingsItem icon={<Bell className="w-5 h-5" />} label="Notifications" sub="30 min before shared events" />
            <SettingsItem icon={<Shield className="w-5 h-5" />} label="Privacy & Security" sub="End-to-end sync encryption" />
            <SettingsItem icon={<Link2 className="w-5 h-5" />} label="Google Integration" sub="Google Calendar connected" />
          </div>
        </section>

        {/* Appearance */}
        <section className="space-y-4">
          <h2 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-4">Visual Theme</h2>
          <div className="grid grid-cols-2 gap-4">
            {THEMES.map((theme) => (
              <button 
                key={theme.id}
                onClick={() => updateTheme(theme.id)}
                className={cn(
                  "p-5 rounded-[2rem] border-2 text-left transition-all relative overflow-hidden group hover:scale-[1.02] active:scale-[0.98]",
                  profile?.theme === theme.id ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" : "bg-surface border-gray-100 hover:border-gray-200"
                )}
              >
                <div className="flex gap-1 mb-4">
                  {theme.colors.map(c => <div key={c} className="w-4 h-4 rounded-lg shadow-sm" style={{ background: c }} />)}
                </div>
                <p className={cn("font-bold text-sm", profile?.theme === theme.id ? "text-white" : "text-primary")}>{theme.name}</p>
                {/* Visual indicator for selection */}
                {profile?.theme === theme.id && <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center"><Shield className="w-3 h-3 text-white" /></div>}
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="text-center opacity-30 pt-4 pb-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.4em]">SyncSpace Beta v1.2</p>
      </div>
    </div>
  );
}

function SettingsItem({ icon, label, sub }: { icon: React.ReactNode, label: string, sub: string }) {
  return (
    <button className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors group">
      <div className="flex items-center gap-5 text-left">
        <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-primary leading-none mb-1">{label}</p>
          <p className="text-xs text-text-muted truncate">{sub}</p>
        </div>
      </div>
      <RefreshCw className="w-4 h-4 text-text-muted opacity-40 -rotate-90 group-hover:opacity-100 group-hover:rotate-0 transition-all" />
    </button>
  );
}
