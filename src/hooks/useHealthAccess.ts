import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, ADMIN_EMAIL } from "@/lib/firebase";
import {
  canAccessHealthDeclarations,
  QUOTE_UNLOCKED_EVENT,
} from "@/lib/quoteGate";

/**
 * Returns true if the current user can open health declarations:
 * - They submitted a price quote via /quote, OR
 * - They opened a direct link (?direct=1), OR
 * - They are signed in as the clinic admin.
 */
export function useHealthAccess(search?: string): boolean {
  const compute = () => {
    const isAdmin =
      auth.currentUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
    return canAccessHealthDeclarations(search) || isAdmin;
  };

  const [allowed, setAllowed] = useState<boolean>(compute);

  useEffect(() => {
    setAllowed(compute());
    const onUnlock = () => setAllowed(compute());
    window.addEventListener(QUOTE_UNLOCKED_EVENT, onUnlock);
    const unsubAuth = onAuthStateChanged(auth, () => {
      setAllowed(compute());
    });
    return () => {
      window.removeEventListener(QUOTE_UNLOCKED_EVENT, onUnlock);
      unsubAuth();
    };
  }, [search]);

  return allowed;
}
