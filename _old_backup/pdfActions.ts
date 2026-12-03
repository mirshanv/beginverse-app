import { Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';

/** Render HTML to an A4 PDF and give it a readable file name (cache directory only). */
export async function createPdf(html: string, baseName: string): Promise<string> {
  const { uri } = await Print.printToFileAsync({
    html,
    width: 595, // A4 in points
    height: 842,
    margins: Platform.OS === 'ios' ? { top: 34, bottom: 34, left: 0, right: 0 } : undefined,
  });
  const dest = `${FileSystem.cacheDirectory}${baseName}.pdf`;
  await FileSystem.deleteAsync(dest, { idempotent: true });
  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
}

export async function sharePdf(uri: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device.');
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Share PDF' });
}

/**
 * Android: lets the user pick a folder (Storage Access Framework) and writes the PDF there.
 * iOS: opens the share sheet, where "Save to Files" stores the PDF.
 * Returns a message to show, or null if the user cancelled.
 */
export async function savePdf(uri: string, baseName: string): Promise<string | null> {
  if (Platform.OS === 'android') {
    const SAF = FileSystem.StorageAccessFramework;
    const perm = await SAF.requestDirectoryPermissionsAsync();
    if (!perm.granted) return null;
    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
    const dest = await SAF.createFileAsync(perm.directoryUri, baseName, 'application/pdf');
    await FileSystem.writeAsStringAsync(dest, base64, { encoding: FileSystem.EncodingType.Base64 });
    return 'PDF saved to the selected folder.';
  }
  await sharePdf(uri);
  return 'Choose "Save to Files" in the share sheet to store the PDF.';
}
