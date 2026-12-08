export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface JobWithCoordinates {
  coordinates: Coordinates | null;
}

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

export function sortJobsByProximity<T extends JobWithCoordinates>(
  jobs: readonly T[],
  location: Coordinates | null,
): T[] {
  if (!location) return [...jobs];

  return [...jobs].sort((first, second) => {
    const firstDistance = first.coordinates
      ? distanceInKilometers(location, first.coordinates)
      : Number.POSITIVE_INFINITY;
    const secondDistance = second.coordinates
      ? distanceInKilometers(location, second.coordinates)
      : Number.POSITIVE_INFINITY;
    return firstDistance - secondDistance;
  });
}
