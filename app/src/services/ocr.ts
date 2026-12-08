import { extractTextFromImage, isSupported } from 'expo-text-extractor';

/** Runs on-device OCR (ML Kit on Android). Never sends the image anywhere. */
export async function recognizeText(uri: string): Promise<string> {
  if (!isSupported) throw new Error('Text recognition is not available on this device. Add the vaccines by hand instead.');
  // Each entry is a recognised block/line; keep them on separate lines so names and dates on a row stay together.
  const parts = await extractTextFromImage(uri);
  return parts.join('\n');
}
