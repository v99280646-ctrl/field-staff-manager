import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouterState } from "@tanstack/react-router";

import type { Coordinates } from "@/lib/fieldline-data";

export type LocationStatus = "checking" | "ready" | "unavailable";

export interface CheckedLocation extends Coordinates {
  checkedAt: number;
}

interface FieldlineSessionValue {
  isSignedIn: boolean;
  signIn: () => void;
  signOut: () => void;
  location: CheckedLocation | null;
  locationStatus: LocationStatus;
  refreshLocation: () => void;
}

const FieldlineSessionContext = createContext<FieldlineSessionValue | null>(null);

export function FieldlineSessionProvider({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [location, setLocation] = useState<CheckedLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("checking");

  const signIn = useCallback(() => setIsSignedIn(true), []);
  const signOut = useCallback(() => setIsSignedIn(false), []);
  const refreshLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocation(null);
      setLocationStatus("unavailable");
      return;
    }

    setLocationStatus("checking");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          checkedAt: Date.now(),
        });
        setLocationStatus("ready");
      },
      () => {
        setLocation(null);
        setLocationStatus("unavailable");
      },
      { enableHighAccuracy: true, maximumAge: 60000, timeout: 20000 },
    );
  }, []);

  useEffect(() => {
    if (isSignedIn) refreshLocation();
  }, [isSignedIn, pathname, refreshLocation]);

  const value = useMemo(
    () => ({ isSignedIn, signIn, signOut, location, locationStatus, refreshLocation }),
    [isSignedIn, signIn, signOut, location, locationStatus, refreshLocation],
  );

  return <FieldlineSessionContext.Provider value={value}>{children}</FieldlineSessionContext.Provider>;
}

export function useFieldlineSession() {
  const session = useContext(FieldlineSessionContext);
  if (!session) throw new Error("FieldlineSessionProvider is missing");
  return session;
}
