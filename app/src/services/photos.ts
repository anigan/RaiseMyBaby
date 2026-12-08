import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

function photoDir(): Directory {
  const dir = new Directory(Paths.document, 'photos');
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

/** Lets the user take or choose a photo. Returns a temporary URI or undefined if cancelled/denied. */
export async function pickImage(source: 'camera' | 'library', quality = 0.7): Promise<string | undefined> {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Camera permission needed', 'Allow camera access in Settings to take photos.');
      return undefined;
    }
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality });
    return r.canceled ? undefined : r.assets[0]?.uri;
  }
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality });
  return r.canceled ? undefined : r.assets[0]?.uri;
}

/** Copies an image into app-private storage and returns its stored file name. */
export async function savePhoto(tempUri: string, id: string): Promise<string> {
  const name = `${id}.jpg`;
  const dest = new File(photoDir(), name);
  if (dest.exists) dest.delete();
  await new File(tempUri).copy(dest);
  return name;
}

export function photoUri(name: string): string {
  return new File(photoDir(), name).uri;
}

export function deletePhoto(name: string | undefined) {
  if (!name) return;
  try {
    const f = new File(photoDir(), name);
    if (f.exists) f.delete();
  } catch (e) {
    console.warn('deletePhoto failed', e);
  }
}

export async function readPhotosBase64(names: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const n of names) {
    const f = new File(photoDir(), n);
    if (f.exists) out[n] = await f.base64();
  }
  return out;
}

export function writePhotosBase64(photos: Record<string, string>) {
  const dir = photoDir();
  for (const [name, b64] of Object.entries(photos)) {
    if (!/^[\w.-]+$/.test(name)) continue;
    const f = new File(dir, name);
    f.create({ overwrite: true });
    f.write(b64, { encoding: 'base64' });
  }
}

export function clearPhotos() {
  const dir = photoDir();
  for (const entry of dir.list()) entry.delete();
}
