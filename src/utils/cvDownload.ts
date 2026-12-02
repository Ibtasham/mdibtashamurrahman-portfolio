import { resolvePublicAssetUrl } from './virtualGuide';

export const PORTFOLIO_CV_MODAL_EVENT = 'portfolio-cv-modal:open';

export interface DownloadResult {
  ok: boolean;
  fallbackOpened: boolean;
  filename: string;
  resolvedUrl: string;
  error?: string;
}

export function extractDownloadFilename(
  assetPath: string,
  explicitFilename?: string,
): string {
  const custom = explicitFilename?.trim();
  if (custom) {
    return custom;
  }

  const stripped = assetPath.split('#')[0]?.split('?')[0] ?? assetPath;
  const segments = stripped.split('/').filter(Boolean);
  const candidate = segments[segments.length - 1] ?? 'download';
  return candidate || 'download';
}

export function requestOpenCvModal(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(PORTFOLIO_CV_MODAL_EVENT));
}

export interface DownloadDependencies {
  fetchFn?: typeof fetch;
  createObjectUrl?: (blob: Blob) => string;
  revokeObjectUrl?: (url: string) => void;
  baseUrl?: string;
}

export async function triggerAssetDownload(
  assetPath: string,
  explicitFilename?: string,
  deps: DownloadDependencies = {},
): Promise<DownloadResult> {
  const resolvedUrl = resolvePublicAssetUrl(assetPath, deps.baseUrl);
  const filename = extractDownloadFilename(assetPath, explicitFilename);

  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return {
      ok: false,
      fallbackOpened: false,
      filename,
      resolvedUrl,
      error: 'Browser document context unavailable',
    };
  }

  const fetchImpl = deps.fetchFn ?? window.fetch.bind(window);
  const createUrl =
    deps.createObjectUrl ?? window.URL.createObjectURL.bind(window.URL);
  const revokeUrl =
    deps.revokeObjectUrl ?? window.URL.revokeObjectURL.bind(window.URL);

  try {
    const response = await fetchImpl(resolvedUrl, { credentials: 'same-origin' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const blob = await response.blob();
    if (!blob || blob.size === 0) {
      throw new Error('Downloaded file was empty');
    }

    const blobUrl = createUrl(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Delay revocation so mobile Safari / Chrome finish reading the blob payload
    window.setTimeout(() => {
      try {
        revokeUrl(blobUrl);
      } catch {
        // Ignore cleanup errors
      }
    }, 20000);

    return {
      ok: true,
      fallbackOpened: false,
      filename,
      resolvedUrl,
    };
  } catch (err) {
    // Fallback direct download / new-tab navigation so users still receive the asset
    try {
      const fallbackLink = document.createElement('a');
      fallbackLink.href = resolvedUrl;
      fallbackLink.download = filename;
      fallbackLink.target = '_blank';
      fallbackLink.rel = 'noopener noreferrer';
      fallbackLink.style.display = 'none';
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      document.body.removeChild(fallbackLink);

      return {
        ok: false,
        fallbackOpened: true,
        filename,
        resolvedUrl,
        error: err instanceof Error ? err.message : 'Download fallback triggered',
      };
    } catch {
      return {
        ok: false,
        fallbackOpened: false,
        filename,
        resolvedUrl,
        error: err instanceof Error ? err.message : 'Download failed',
      };
    }
  }
}
