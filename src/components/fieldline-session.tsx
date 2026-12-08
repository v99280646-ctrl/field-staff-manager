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
import {
  getStaffProfile,
  staffSignIn,
  staffSignOut,
  type AttendanceRequirements,
  type FieldStaff,
} from "@/lib/fieldline-api";

export type LocationStatus = "checking" | "ready" | "unavailable";

export interface CheckedLocation extends Coordinates {
  checkedAt: number;
  accuracy?: number;
}

interface FieldlineSessionValue {
  isSignedIn: boolean;
  isReady: boolean;
  staff: FieldStaff | null;
  token: string | null;
  attendanceRequirements: AttendanceRequirements;
  updateToken: (token: string) => void;
  signIn: (phoneOrEmail: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  location: CheckedLocation | null;
  locationStatus: LocationStatus;
  refreshLocation: () => Promise<CheckedLocation | null>;
}

const FieldlineSessionContext = createContext<FieldlineSessionValue | null>(null);
const emptyRequirements: AttendanceRequirements = {
  requireLocation: false,
  requireSelfie: false,
  requireSitePhoto: false,
};

export function FieldlineSessionProvider({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [token, setToken] = useState<string | null>(null);
  const [staff, setStaff] = useState<FieldStaff | null>(null);
  const [attendanceRequirements, setAttendanceRequirements] = useState(emptyRequirements);
  const [isReady, setIsReady] = useState(false);
  const [location, setLocation] = useState<CheckedLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("unavailable");

  const saveToken = useCallback((nextToken: string) => {
    setToken(nextToken);
    if (typeof window !== "undefined") sessionStorage.setItem("fieldline-token", nextToken);
  }, []);

  const clearSession = useCallback(() => {
    setToken(null);
    setStaff(null);
    setAttendanceRequirements(emptyRequirements);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("fieldline-token");
      sessionStorage.removeItem("fieldline-staff");
      sessionStorage.removeItem("fieldline-attendance-requirements");
    }
  }, []);

  const signIn = useCallback(async (phoneOrEmail: string, password: string) => {
    const result = await staffSignIn(phoneOrEmail, password);
    setToken(result.token);
    setStaff(result.staff);
    setAttendanceRequirements({ ...emptyRequirements, ...result.attendanceRequirements });
    sessionStorage.setItem("fieldline-token", result.token);
    sessionStorage.setItem("fieldline-staff", JSON.stringify(result.staff));
    sessionStorage.setItem(
      "fieldline-attendance-requirements",
      JSON.stringify(result.attendanceRequirements),
    );
  }, []);

  const signOut = useCallback(async () => {
    if (token) {
      try {
        await staffSignOut(token, saveToken);
      } finally {
        clearSession();
      }
    } else {
      clearSession();
    }
  }, [clearSession, saveToken, token]);

  const refreshLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocation(null);
      setLocationStatus("unavailable");
      return Promise.resolve(null);
    }
    setLocationStatus("checking");
    return new Promise<CheckedLocation | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const nextLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            checkedAt: Date.now(),
          };
          setLocation(nextLocation);
          setLocationStatus("ready");
          resolve(nextLocation);
        },
        () => {
          setLocation(null);
          setLocationStatus("unavailable");
          resolve(null);
        },
        { enableHighAccuracy: true, maximumAge: 60000, timeout: 20000 },
      );
    });
  }, []);

  useEffect(() => {
    const savedToken = sessionStorage.getItem("fieldline-token");
    const savedStaff = sessionStorage.getItem("fieldline-staff");
    const savedRequirements = sessionStorage.getItem("fieldline-attendance-requirements");
    if (savedToken && savedStaff) {
      try {
        setToken(savedToken);
        setStaff(JSON.parse(savedStaff) as FieldStaff);
        setAttendanceRequirements({
          ...emptyRequirements,
          ...(savedRequirements ? (JSON.parse(savedRequirements) as AttendanceRequirements) : {}),
        });
      } catch {
        clearSession();
      }
    }
    setIsReady(true);
  }, [clearSession]);

  useEffect(() => {
    if (!isReady || !token) return;
    let cancelled = false;
    getStaffProfile(token, saveToken)
      .then((profile) => {
        if (cancelled) return;
        setStaff(profile.staff);
        setAttendanceRequirements({ ...emptyRequirements, ...profile.attendanceRequirements });
        sessionStorage.setItem("fieldline-staff", JSON.stringify(profile.staff));
        sessionStorage.setItem(
          "fieldline-attendance-requirements",
          JSON.stringify(profile.attendanceRequirements),
        );
      })
      .catch(() => clearSession());
    return () => {
      cancelled = true;
    };
  }, [clearSession, isReady, saveToken, token]);

  useEffect(() => {
    if (isReady && token) void refreshLocation();
  }, [isReady, pathname, refreshLocation, token]);

  const value = useMemo(
    () => ({
      isSignedIn: Boolean(token && staff),
      isReady,
      staff,
      token,
      attendanceRequirements,
      updateToken: saveToken,
      signIn,
      signOut,
      location,
      locationStatus,
      refreshLocation,
    }),
    [
      attendanceRequirements,
      isReady,
      location,
      locationStatus,
      refreshLocation,
      signIn,
      signOut,
      staff,
      saveToken,
      token,
    ],
  );

  return (
    <FieldlineSessionContext.Provider value={value}>{children}</FieldlineSessionContext.Provider>
  );
}

export function useFieldlineSession() {
  const session = useContext(FieldlineSessionContext);
  if (!session) throw new Error("FieldlineSessionProvider is missing");
  return session;
}
