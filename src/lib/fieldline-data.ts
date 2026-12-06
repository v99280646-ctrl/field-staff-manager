export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface FieldJob {
  id: string;
  customer: string;
  location: string;
  quantity: number;
  date: string;
  time: string;
  status: "Assigned" | "Pending";
  category: "Retail" | "Industrial";
  coordinates: Coordinates;
}

export interface AttendanceRecord {
  date: string;
  checkIn: string;
  checkOut: string;
  duration: string;
  site: string;
}

export const FIELD_JOBS: FieldJob[] = [
  {
    id: "abc-traders",
    customer: "ABC Traders",
    location: "Mumbai, Maharashtra",
    quantity: 50,
    date: "Dec 6, 2026",
    time: "10:00 AM",
    status: "Assigned",
    category: "Retail",
    coordinates: { latitude: 19.076, longitude: 72.8777 },
  },
  {
    id: "sunrise-mart",
    customer: "Sunrise Mart",
    location: "Chennai, Tamil Nadu",
    quantity: 30,
    date: "Dec 6, 2026",
    time: "02:00 PM",
    status: "Pending",
    category: "Retail",
    coordinates: { latitude: 13.0827, longitude: 80.2707 },
  },
  {
    id: "global-industries",
    customer: "Global Industries",
    location: "Bengaluru, Karnataka",
    quantity: 100,
    date: "Dec 7, 2026",
    time: "09:00 AM",
    status: "Assigned",
    category: "Industrial",
    coordinates: { latitude: 12.9716, longitude: 77.5946 },
  },
];

export const ATTENDANCE_RECORDS: AttendanceRecord[] = [
  { date: "Dec 6, 2026", checkIn: "08:42 AM", checkOut: "05:18 PM", duration: "8h 36m", site: "ABC Traders" },
  { date: "Dec 5, 2026", checkIn: "09:05 AM", checkOut: "05:12 PM", duration: "8h 07m", site: "Sunrise Mart" },
  { date: "Dec 4, 2026", checkIn: "08:53 AM", checkOut: "05:30 PM", duration: "8h 37m", site: "Global Industries" },
  { date: "Dec 3, 2026", checkIn: "08:48 AM", checkOut: "05:03 PM", duration: "8h 15m", site: "ABC Traders" },
  { date: "Dec 2, 2026", checkIn: "09:01 AM", checkOut: "05:24 PM", duration: "8h 23m", site: "Sunrise Mart" },
];

export function distanceInKilometers(from: Coordinates, to: Coordinates): number {
  const earthRadiusKm = 6371;
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) * Math.cos(toLatitude) * Math.sin(longitudeDelta / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export function sortJobsByProximity(
  jobs: readonly FieldJob[],
  location: Coordinates | null,
): FieldJob[] {
  if (!location) return [...jobs];

  return [...jobs].sort(
    (first, second) =>
      distanceInKilometers(location, first.coordinates) -
      distanceInKilometers(location, second.coordinates),
  );
}