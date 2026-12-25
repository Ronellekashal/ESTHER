import { readdir, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { MediaFile } from "@/types/database";

const COUPLE_PHOTO_DIRECTORY = resolve(process.cwd(), "img", "Hervé & Esther");
const PUBLIC_GALLERY_DIRECTORY = resolve(
  process.cwd(),
  "public",
  "images",
  "gallery"
);
const PHOTO_DIRECTORIES = ["", "INITIAL"];
const PHOTO_FILE_NAME = /^[\w .()-]+\.jpe?g$/i;

export function getCoupleArchivePhotoPath(filePath: string): string | null {
  const segments = filePath.replace(/\\/g, "/").split("/");
  let directory = "";
  let fileName = "";

  if (segments.length === 1) {
    [fileName] = segments;
  } else if (segments.length === 2 && segments[0] === "INITIAL") {
    [directory, fileName] = segments;
  } else {
    return null;
  }

  if (!PHOTO_FILE_NAME.test(fileName)) return null;
  return join(COUPLE_PHOTO_DIRECTORY, directory, fileName);
}

export async function getCoupleArchivePhotos(): Promise<MediaFile[]> {
  const photoGroups = await Promise.all(
    PHOTO_DIRECTORIES.map(async (directory) => {
      const absoluteDirectory = join(COUPLE_PHOTO_DIRECTORY, directory);
      let fileNames: string[];
      try {
        fileNames = await readdir(absoluteDirectory);
      } catch {
        return [];
      }

      return Promise.all(
        fileNames.map(async (fileName): Promise<MediaFile | null> => {
          const relativePath = directory ? `${directory}/${fileName}` : fileName;
          const filePath = getCoupleArchivePhotoPath(relativePath);
          if (!filePath) return null;

          try {
            const fileStats = await stat(filePath);
            if (!fileStats.isFile()) return null;

            const url = `/api/couple-photos?file=${encodeURIComponent(relativePath)}`;
            return {
              id: `archive:${relativePath}`,
              album_id: null,
              file_name: relativePath,
              title: null,
              media_type: "photo",
              category: "meilleurs-souvenirs",
              storage_provider: "external_stream",
              storage_bucket: null,
              storage_path: relativePath,
              public_url: url,
              thumbnail_url: null,
              mime_type: "image/jpeg",
              file_size_bytes: fileStats.size,
              duration_seconds: null,
              width: null,
              height: null,
              allow_download: true,
              is_visible: true,
              published_at: fileStats.mtime.toISOString(),
            };
          } catch {
            return null;
          }
        })
      );
    })
  );

  const archivePhotos = photoGroups
    .flat()
    .filter((photo): photo is MediaFile => photo !== null);

  if (archivePhotos.length > 10) {
    return archivePhotos.sort((left, right) =>
      left.file_name.localeCompare(right.file_name, undefined, { numeric: true })
    );
  }

  // Sur Vercel (où les photos brutes 800 Mo ne sont pas déployées), charger les 30 photos optimisées de public/images/gallery/
  try {
    const galleryFiles = await readdir(PUBLIC_GALLERY_DIRECTORY);
    const cdnPhotos: MediaFile[] = [];
    for (const fileName of galleryFiles) {
      if (!PHOTO_FILE_NAME.test(fileName)) continue;
      const fullPath = join(PUBLIC_GALLERY_DIRECTORY, fileName);
      const fileStats = await stat(fullPath);
      if (!fileStats.isFile()) continue;
      const url = `/images/gallery/${encodeURIComponent(fileName)}`;
      cdnPhotos.push({
        id: `gallery:${fileName}`,
        album_id: null,
        file_name: fileName,
        title: null,
        media_type: "photo",
        category: "meilleurs-souvenirs",
        storage_provider: "external_stream",
        storage_bucket: null,
        storage_path: url,
        public_url: url,
        thumbnail_url: url,
        mime_type: "image/jpeg",
        file_size_bytes: fileStats.size,
        duration_seconds: null,
        width: null,
        height: null,
        allow_download: true,
        is_visible: true,
        published_at: fileStats.mtime.toISOString(),
      });
    }
    return [...archivePhotos, ...cdnPhotos].sort((left, right) =>
      left.file_name.localeCompare(right.file_name, undefined, { numeric: true })
    );
  } catch {
    return archivePhotos.sort((left, right) =>
      left.file_name.localeCompare(right.file_name, undefined, { numeric: true })
    );
  }
}