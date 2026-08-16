import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { 
  subscribeToUserWishlist, 
  addProductToUserWishlist, 
  removeProductFromUserWishlist, 
  getLocalWishlistIds 
} from '../services/wishlistService';

interface WishlistContextType {
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => getLocalWishlistIds());

  // Listen to Firestore wishlist subcollection when user is logged in
  useEffect(() => {
    if (!currentUser) {
      setWishlistIds(getLocalWishlistIds());
      return;
    }

    const unsubscribe = subscribeToUserWishlist(currentUser.uid, (ids) => {
      setWishlistIds(ids);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const toggleWishlist = async (productId: string) => {
    const isCurrentlySaved = wishlistIds.includes(productId);

    if (isCurrentlySaved) {
      const nextIds = wishlistIds.filter(id => id !== productId);
      setWishlistIds(nextIds);
      if (currentUser) {
        await removeProductFromUserWishlist(currentUser.uid, productId);
      }
    } else {
      const nextIds = [...wishlistIds, productId];
      setWishlistIds(nextIds);
      if (currentUser) {
        await addProductToUserWishlist(currentUser.uid, productId);
      }
    }
  };

  const isInWishlist = (productId: string) => wishlistIds.includes(productId);

  return (
    <WishlistContext.Provider value={{ wishlistIds, toggleWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
