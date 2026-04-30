import React, { useState } from 'react';
import { UserProfile, Partnership } from '../types';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, updateDoc, setDoc, collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { Copy, Check, Users, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface LinkScreenProps {
  profile: UserProfile | null;
  partnership: Partnership | null;
  partnerProfile: UserProfile | null;
}

export default function LinkScreen({ profile, partnership, partnerProfile }: LinkScreenProps) {
  const [partnerCode, setPartnerCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!profile?.shareCode) return;
    navigator.clipboard.writeText(profile.shareCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLink = async () => {
    if (!profile || !partnerCode || loading) return;
    setLoading(true);

    try {
      // Find user with this share code
      const usersQuery = query(collection(db, 'users'), where('shareCode', '==', partnerCode.toUpperCase()));
      const snap = await getDocs(usersQuery);

      if (snap.empty) {
        alert("Partner code not found.");
        return;
      }

      const partnerData = snap.docs[0].data() as UserProfile;
      const partnerId = snap.docs[0].id;

      if (partnerId === profile.uid) {
        alert("You cannot link with yourself!");
        return;
      }

      // Create partnership
      const partnershipId = [profile.uid, partnerId].sort().join('_');
      const partnershipRef = doc(db, 'partnerships', partnershipId);
      
      await setDoc(partnershipRef, {
        user1: profile.uid,
        user2: partnerId,
        status: 'active',
        createdAt: new Date().toISOString()
      });

      // Update both user profiles
      await updateDoc(doc(db, 'users', profile.uid), { partnershipId, partnerId });
      await updateDoc(doc(db, 'users', partnerId), { partnershipId, partnerId: profile.uid });

      // Create notification for partner
      await addDoc(collection(db, 'notifications'), {
        userId: partnerId,
        message: `${profile.displayName || 'Your partner'} has linked calendars with you!`,
        type: 'link',
        read: false,
        createdAt: new Date().toISOString()
      });

      alert("Linked successfully!");
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'linking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 pb-24 space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
      {/* Share Code Card */}
      <div className="bg-primary text-white rounded-[2.5rem] p-10 text-center shadow-xl shadow-primary/10">
        <p className="text-xs font-bold uppercase tracking-[0.3em] opacity-60 mb-4">Your Share Code</p>
        <div className="text-5xl font-mono font-bold tracking-[0.2em] mb-8 select-all">
          {profile?.shareCode || '----'}
        </div>
        <p className="text-sm opacity-60 mb-8 max-w-[200px] mx-auto leading-relaxed">
          Share this with your partner to sync your calendars instantly.
        </p>
        <button 
          onClick={handleCopy}
          className="bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-white px-8 py-4 rounded-3xl flex items-center justify-center gap-3 w-full font-bold"
        >
          {copied ? <Check className="w-5 h-5 text-green-300" /> : <Copy className="w-5 h-5" />}
          {copied ? 'Copied to Clipboard' : 'Copy Share Code'}
        </button>
      </div>

      <div className="space-y-6">
        <div className="space-y-4">
          <h2 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-2">Connect with Partner</h2>
          <div className="flex gap-3">
            <input 
              placeholder="e.g. SA-3921"
              value={partnerCode}
              onChange={(e) => setPartnerCode(e.target.value.toUpperCase())}
              maxLength={7}
              className="flex-1 bg-surface border-2 border-gray-100 p-5 rounded-3xl outline-none focus:border-accent text-center text-xl font-bold tracking-[0.2em] placeholder:tracking-normal placeholder:font-medium placeholder:text-base font-mono"
            />
          </div>
          <button 
            onClick={handleLink}
            disabled={loading || !partnerCode}
            className="w-full bg-primary text-white p-5 rounded-3xl font-bold shadow-xl shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50"
          >
            {loading ? 'Linking...' : 'Link Partner Account'}
          </button>
        </div>

        {partnership && partnerProfile && (
          <div className="space-y-4 pt-4">
            <h2 className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-2">Current Connection</h2>
            <div className="bg-surface border-2 border-gray-100 p-6 rounded-[2rem] flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-3xl bg-secondary/10 flex items-center justify-center">
                  <Users className="w-7 h-7 text-secondary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-text-main">{partnerProfile.displayName || 'Partner'}</h3>
                  <p className="text-xs text-text-muted font-medium uppercase tracking-widest mt-0.5">Connected · Active</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-green-50 text-green-600 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                <Shield className="w-3.5 h-3.5" />
                Linked
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
