import { useEffect, useRef } from 'react';
import { useWishlistStore } from '@/store';
import { addWishlistItem, mergeWishlistOnLogin, removeWishlistItem } from '@/data/account';

/**
 * Keeps the wishlist in sync with the database for signed-in users.
 * On sign-in the guest's localStorage list is merged into the `wishlists`
 * table; afterwards every add/remove made in the UI is mirrored to the DB.
 * Guests keep using localStorage via the persist middleware.
 */
export function useWishlistSync(userId: string | undefined) {
  const prevRef = useRef<string[] | null>(null);

  useEffect(() => {
    if (!userId) {
      prevRef.current = null;
      return;
    }
    let cancelled = false;

    (async () => {
      const local = useWishlistStore.getState().items;
      const merged = await mergeWishlistOnLogin(local);
      if (cancelled) return;
      prevRef.current = merged;
      useWishlistStore.setState({ items: merged });
    })();

    const unsub = useWishlistStore.subscribe((state) => {
      const prev = prevRef.current;
      prevRef.current = state.items;
      if (!prev) return; // initial DB load still in flight
      state.items.filter((id) => !prev.includes(id)).forEach((id) => void addWishlistItem(id));
      prev.filter((id) => !state.items.includes(id)).forEach((id) => void removeWishlistItem(id));
    });

    return () => {
      cancelled = true;
      unsub();
    };
  }, [userId]);
}
