import attractions from './nearby.json';

export const NEARBY = attractions;
export type NearbyAttraction = (typeof NEARBY)[number];

export function nearbyPath(slug: string) {
  return `/nearby/${slug}/`;
}

export function attractionMap(name: string, address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address}`)}`;
}
