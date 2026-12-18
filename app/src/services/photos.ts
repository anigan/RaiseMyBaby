import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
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

/** Photos are synced inside Firestore documents (1 MB limit), so keep them comfortably small. */
const MAX_EDGE = 1280;
const MAX_BYTES = 600_000;

async function shrink(uri: string): Promise<string> {
  const original = await ImageManipulator.manipulate(uri).renderAsync();
  const { width, height } = original;
  const ctx = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > MAX_EDGE) ctx.resize(width >= height ? { width: MAX_EDGE } : { height: MAX_EDGE });
  const out = await (await ctx.renderAsync()).saveAsync({ compress: 0.6, format: SaveFormat.JPEG });
  return out.uri;
}

/** Shrinks an image and copies it into app-private storage; returns its stored file name. */
export async function savePhoto(tempUri: string, id: string): Promise<string> {
  const name = `${id}.jpg`;
  const dest = new File(photoDir(), name);
  if (dest.exists) dest.delete();
  let src = tempUri;
  try {
    src = await shrink(tempUri);
  } catch (e) {
    console.warn('Photo resize failed, keeping original', e);
  }
  await new File(src).copy(dest);
  return name;
}

export function hasPhoto(name: string): boolean {
  return new File(photoDir(), name).exists;
}

/** Base64 of a stored photo, shrinking older full-size photos first so they fit in the cloud. */
export async function readPhotoForUpload(name: string): Promise<string | undefined> {
  const f = new File(photoDir(), name);
  if (!f.exists) return undefined;
  if ((f.size ?? 0) > MAX_BYTES) {
    const small = new File(await shrink(f.uri));
    f.delete();
    await small.copy(f);
  }
  return f.base64();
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
