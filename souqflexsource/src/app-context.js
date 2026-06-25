import { createContext, useContext } from 'react';

// Shared app state: routing, current user, modals, filters and toasts.
export const AppContext = createContext(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppContext');
  return ctx;
}
