export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  partnerId?: string;
  partnershipId?: string;
  shareCode?: string;
  theme?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Partnership {
  id: string;
  user1: string;
  user2: string;
  status: 'pending' | 'active';
  createdAt: string;
}

export interface SharedEvent {
  id: string;
  title: string;
  tag: string;
  date: string;
  time: string;
  notes?: string;
  reminder?: string;
  createdBy: string;
  partnershipId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}
