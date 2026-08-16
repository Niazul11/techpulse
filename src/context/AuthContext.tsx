import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  signInAnonymously,
  updateProfile as updateFirebaseProfile,
  User as FirebaseUser 
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import { UserProfile, BDAddress } from '../types';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, pass: string) => Promise<void>;
  signup: (email: string, pass: string, name: string, phone: string) => Promise<void>;
  loginGuest: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfileAddress: (address: BDAddress) => Promise<void>;
  updateUserProfileState: (profile: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const snap = await getDoc(userDocRef);
          
          if (snap.exists()) {
            setUserProfile(snap.data() as UserProfile);
          } else {
            // Standard customer profile on first sign-in
            const newProfile: UserProfile = {
              uid: user.uid,
              email: user.email || 'customer@store.local',
              name: user.displayName || user.email?.split('@')[0] || 'Store Customer',
              phone: '',
              role: 'customer',
              createdAt: new Date().toISOString()
            };
            await setDoc(userDocRef, newProfile, { merge: true });
            setUserProfile(newProfile);
          }
        } catch (e) {
          console.warn('[AuthContext] Error fetching user profile from Firestore:', e);
          // Fallback minimal profile
          setUserProfile({
            uid: user.uid,
            email: user.email || '',
            name: user.displayName || 'Store User',
            phone: '',
            role: 'customer',
            createdAt: new Date().toISOString()
          });
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    if (!isFirebaseConfigured()) {
      const mockUid = 'usr_' + Date.now().toString(36);
      setUserProfile({
        uid: mockUid,
        email,
        name: email.split('@')[0],
        phone: '',
        role: 'customer',
        createdAt: new Date().toISOString()
      });
      return;
    }
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signup = async (email: string, pass: string, name: string, phone: string) => {
    if (!isFirebaseConfigured()) {
      const mockUid = 'usr_' + Date.now().toString(36);
      setUserProfile({
        uid: mockUid,
        email,
        name,
        phone,
        role: 'customer',
        createdAt: new Date().toISOString()
      });
      return;
    }

    const res = await createUserWithEmailAndPassword(auth, email, pass);
    if (res.user) {
      await updateFirebaseProfile(res.user, { displayName: name });
    }

    const newProfile: UserProfile = {
      uid: res.user.uid,
      email,
      name,
      phone,
      role: 'customer',
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'users', res.user.uid), newProfile, { merge: true });
    } catch (err) {
      console.warn('[AuthContext] Could not write user profile doc:', err);
    }
    setUserProfile(newProfile);
  };

  const loginGuest = async () => {
    if (!isFirebaseConfigured()) {
      const guestUid = 'guest_' + Date.now().toString(36);
      setUserProfile({
        uid: guestUid,
        email: 'guest@store.local',
        name: 'Guest Customer',
        phone: '',
        role: 'customer',
        createdAt: new Date().toISOString()
      });
      return;
    }
    await signInAnonymously(auth);
  };

  const logout = async () => {
    if (isFirebaseConfigured()) {
      await signOut(auth);
    }
    setCurrentUser(null);
    setUserProfile(null);
  };

  const updateProfileAddress = async (address: BDAddress) => {
    if (!currentUser && !userProfile) return;
    const uid = currentUser?.uid || userProfile?.uid;
    if (!uid) return;

    setUserProfile(prev => prev ? { ...prev, address } : null);

    if (isFirebaseConfigured() && currentUser) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, { address });
      } catch (err) {
        console.warn('[AuthContext] Error updating address in Firestore:', err);
      }
    }
  };

  const updateUserProfileState = async (updates: Partial<UserProfile>) => {
    if (!currentUser && !userProfile) return;
    const uid = currentUser?.uid || userProfile?.uid;
    if (!uid) return;

    // Prevent client-side user role escalation
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { role: _ignoredRole, ...safeUpdates } = updates;

    setUserProfile(prev => prev ? { ...prev, ...safeUpdates } : null);

    if (isFirebaseConfigured() && currentUser) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userDocRef, safeUpdates);
      } catch (err) {
        console.warn('[AuthContext] Error updating profile in Firestore:', err);
      }
    }
  };

  const isAdmin = userProfile?.role === 'admin';

  return (
    <AuthContext.Provider value={{
      currentUser,
      userProfile,
      loading,
      isAdmin,
      login,
      signup,
      loginGuest,
      logout,
      updateProfileAddress,
      updateUserProfileState
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
