export function isOwnedProfileStoragePath(storagePath: string, userId: string): boolean {
  return storagePath.startsWith(`profiles/${userId}/`);
}
