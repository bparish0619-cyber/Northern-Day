// Real GitHub Releases update checker & direct Android APK installer.
import { Linking, Platform } from 'react-native';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';

export const GITHUB_REPO = 'bparish0619-cyber/Northern-Day';
export const RELEASES_PAGE_URL = `https://github.com/${GITHUB_REPO}/releases/latest`;
const LATEST_RELEASE_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

// FLAG_ACTIVITY_NEW_TASK | FLAG_GRANT_READ_URI_PERMISSION
const INSTALL_FLAGS = 0x10000000 | 0x00000001;

export interface UpdateInfo {
  currentVersion: string;
  latestVersion: string;
  tagName: string;
  hasUpdate: boolean;
  releaseUrl: string;
  apkUrl: string | null;
  apkName: string | null;
  apkSizeBytes: number;
  notesPreview: string;
}

export function getInstalledVersion(): string {
  return Constants.expoConfig?.version || '2.3.0';
}

function parseSemver(v: string): [number, number, number] {
  const clean = v.trim().replace(/^v/i, '').split('-')[0];
  const parts = clean.split('.').map((n) => parseInt(n, 10) || 0);
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

export function isNewerVersion(latest: string, current: string): boolean {
  const a = parseSemver(latest);
  const b = parseSemver(current);
  for (let i = 0; i < 3; i += 1) {
    if (a[i] > b[i]) return true;
    if (a[i] < b[i]) return false;
  }
  return false;
}

export function formatBytesMB(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function checkForAppUpdate(): Promise<UpdateInfo> {
  const currentVersion = getInstalledVersion();
  const res = await fetch(LATEST_RELEASE_API, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) {
    throw new Error(`Could not check updates (HTTP ${res.status}).`);
  }
  const data = await res.json();
  const tagName = String(data?.tag_name || '').trim();
  const latestVersion = tagName.replace(/^v/i, '') || currentVersion;
  const assets: any[] = Array.isArray(data?.assets) ? data.assets : [];
  const apkAsset =
    assets.find((a) => typeof a?.name === 'string' && a.name.toLowerCase().endsWith('.apk')) ?? null;

  const rawBody = String(data?.body || '');
  const highlights = rawBody
    .split('\n')
    .filter((line) => line.trim().startsWith('- '))
    .slice(0, 4)
    .map((line) => line.replace(/[*`]/g, '').trim())
    .join('\n');

  return {
    currentVersion,
    latestVersion,
    tagName: tagName || `v${latestVersion}`,
    hasUpdate: isNewerVersion(latestVersion, currentVersion),
    releaseUrl: String(data?.html_url || RELEASES_PAGE_URL),
    apkUrl: apkAsset?.browser_download_url ?? null,
    apkName: apkAsset?.name ?? null,
    apkSizeBytes: Number(apkAsset?.size || 0),
    notesPreview: highlights,
  };
}

export async function downloadAndInstallApk(
  info: UpdateInfo,
  onProgress?: (fraction: number) => void
): Promise<'installed' | 'opened_browser'> {
  if (Platform.OS !== 'android' || !info.apkUrl) {
    await WebBrowser.openBrowserAsync(info.apkUrl || info.releaseUrl).catch(() =>
      Linking.openURL(info.apkUrl || info.releaseUrl).catch(() => {})
    );
    return 'opened_browser';
  }

  const fileName = info.apkName || `NorthernDay-${info.tagName}.apk`;
  const destUri = `${FileSystem.cacheDirectory ?? ''}${fileName}`;

  try {
    // Clean any old cached copy before downloading
    const existing = await FileSystem.getInfoAsync(destUri);
    if (existing.exists) {
      await FileSystem.deleteAsync(destUri, { idempotent: true });
    }

    const downloader = FileSystem.createDownloadResumable(
      info.apkUrl,
      destUri,
      {},
      (prog) => {
        if (prog.totalBytesExpectedToWrite > 0 && onProgress) {
          onProgress(prog.totalBytesWritten / prog.totalBytesExpectedToWrite);
        }
      }
    );
    const result = await downloader.downloadAsync();
    if (!result?.uri) throw new Error('Download did not finish.');

    const contentUri = await FileSystem.getContentUriAsync(result.uri);
    await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
      data: contentUri,
      type: 'application/vnd.android.package-archive',
      flags: INSTALL_FLAGS,
    });
    return 'installed';
  } catch {
    await WebBrowser.openBrowserAsync(info.apkUrl).catch(() =>
      Linking.openURL(info.apkUrl!).catch(() => {})
    );
    return 'opened_browser';
  }
}
