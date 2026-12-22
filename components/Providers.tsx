'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { FlyLayer } from './Fly';
import { USE_SUPABASE } from '@/lib/api';

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    Promise.resolve(useStore.persist.rehydrate()).then(() => {
      const s = useStore.getState();
      if (USE_SUPABASE) {
        const load = s.admin ? s.loadAdmin().then(() => s.loadCatalog()) : s.loadCatalog();
        load.catch((error) => {
          useStore.setState({ ready: true });
          if (typeof window !== 'undefined') window.alert((error as Error).message);
        });
      }
    });
  }, []);
  return (
    <>
      {children}
      <FlyLayer />
    </>
  );
}

/** True after the saved cart/orders have loaded from the browser. */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => {
    if (useStore.persist.hasHydrated()) setH(true);
    return useStore.persist.onFinishHydration(() => setH(true));
  }, []);
  return h;
}
