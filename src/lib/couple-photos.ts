export const COUPLE_PHOTO_URLS = [
  "/images/couple/home-couple.jpg",
  "/images/couple/story-2.jpg",
  "/images/couple/story-3.jpg",
  "/images/couple/story-4.jpg",
  "/images/couple/story-5.jpg",
  "/images/couple/story-6.jpg",
  "/images/couple/evening-red-dress.jpeg",
  "/images/couple/couple-black-white.jpeg",
] as const;

export const DEFAULT_COUPLE_PHOTO = COUPLE_PHOTO_URLS[0];
export const BRIDE_CEREMONY_PHOTO = "/images/couple/hero.jpg";
export const CIVIL_CEREMONY_PHOTO = "/images/couple/theme-civil.jpeg";
export const EVENING_CEREMONY_PHOTO = "/images/couple/evening-red-dress.jpeg";

const SOLO_PHOTO_PATHS = [
  "/images/couple/hero.jpg",
  "/images/couple/story-1.jpg",
];

export function isSoloPhotoUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const path = url.split(/[?#]/, 1)[0];
  return SOLO_PHOTO_PATHS.some((soloPath) => path.endsWith(soloPath));
}

export function getCouplePhotoUrl(url: string | null | undefined): string {
  return url && !isSoloPhotoUrl(url) ? url : DEFAULT_COUPLE_PHOTO;
}

export function getApprovedCouplePhotoUrl(
  url: string | null | undefined
): string {
  return (
    COUPLE_PHOTO_URLS.find((photoUrl) => photoUrl === url) ||
    DEFAULT_COUPLE_PHOTO
  );
}
