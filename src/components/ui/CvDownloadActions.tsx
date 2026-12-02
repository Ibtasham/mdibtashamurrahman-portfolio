import { useEffect, useRef, useState } from 'react';
import { Check, Download, Eye, Loader2 } from 'lucide-react';
import { PROFILE } from '../../data/portfolio';
import { requestOpenCvModal, triggerAssetDownload } from '../../utils/cvDownload';

interface AssetDownloadButtonProps {
  assetPath: string;
  filename?: string;
  label: string;
  variant?: 'primary' | 'secondary' | 'inline';
  size?: 'sm' | 'md';
  className?: string;
}

type DownloadStatus = 'idle' | 'downloading' | 'done';

export function AssetDownloadButton({
  assetPath,
  filename,
  label,
  variant = 'secondary',
  size = 'sm',
  className = '',
}: AssetDownloadButtonProps) {
  const [status, setStatus] = useState<DownloadStatus>('idle');
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleClick = async () => {
    if (status === 'downloading') return;
    setStatus('downloading');
    await triggerAssetDownload(assetPath, filename);
    setStatus('done');
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setStatus('idle');
    }, 2400);
  };

  const baseStyles =
    variant === 'inline'
      ? 'inline-flex min-h-[36px] sm:min-h-0 items-center gap-1.5 py-1 sm:py-0 font-medium text-blue-700 dark:text-blue-400 transition-colors duration-150 hover:text-blue-800 dark:hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 rounded-[4px] cursor-pointer'
      : variant === 'primary'
        ? `inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#1d4ed8] dark:bg-[#2563eb] font-medium text-white transition-colors duration-150 hover:bg-[#1e40af] dark:hover:bg-[#3b82f6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 whitespace-nowrap cursor-pointer ${
            size === 'md' ? 'min-h-[42px] px-4 py-2 text-sm' : 'min-h-[38px] px-3.5 py-1.5 text-xs'
          }`
        : `inline-flex items-center justify-center gap-2 rounded-[10px] border border-wood-default dark:border-[#252d3d] bg-wood-surface dark:bg-[#131823] font-medium text-wood-ink dark:text-slate-100 transition-colors duration-150 hover:border-blue-600/60 dark:hover:border-blue-500/60 hover:bg-wood-hover dark:hover:bg-[#19202e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 whitespace-nowrap cursor-pointer ${
            size === 'md' ? 'min-h-[42px] px-4 py-2 text-sm' : 'min-h-[38px] px-3.5 py-1.5 text-xs'
          }`;

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={status === 'downloading'}
      className={`${baseStyles} ${className}`}
    >
      {status === 'downloading' ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
      ) : status === 'done' ? (
        <Check
          className={`h-3.5 w-3.5 shrink-0 ${variant === 'primary' ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`}
          aria-hidden="true"
        />
      ) : (
        <Download
          className={`h-3.5 w-3.5 shrink-0 ${variant === 'primary' ? 'text-white' : 'text-blue-700 dark:text-blue-400'}`}
          aria-hidden="true"
        />
      )}
      <span>
        {status === 'downloading'
          ? 'Preparing...'
          : status === 'done'
            ? 'Downloaded'
            : label}
      </span>
    </button>
  );
}

interface CvActionBarProps {
  showPreview?: boolean;
  layout?: 'row' | 'grid';
  pdfVariant?: 'primary' | 'secondary';
}

export function CvActionBar({
  showPreview = true,
  layout = 'row',
  pdfVariant = 'secondary',
}: CvActionBarProps) {
  return (
    <div
      className={
        layout === 'grid'
          ? 'grid grid-cols-1 gap-2 sm:grid-cols-3'
          : 'flex flex-wrap items-center gap-2.5'
      }
    >
      {showPreview && (
        <button
          type="button"
          onClick={requestOpenCvModal}
          className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[10px] border border-wood-default dark:border-[#252d3d] bg-wood-surface dark:bg-[#131823] px-3.5 py-1.5 text-xs font-medium text-wood-ink dark:text-slate-100 transition-colors hover:border-blue-600/60 dark:hover:border-blue-500/60 hover:bg-wood-hover dark:hover:bg-[#19202e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-400 whitespace-nowrap cursor-pointer ${
            layout === 'grid' ? 'w-full' : ''
          }`}
        >
          <Eye className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
          <span>Preview CV</span>
        </button>
      )}
      <AssetDownloadButton
        assetPath={PROFILE.links.cvPdf}
        filename="MD_Ibtashamur_Rahman_CV.pdf"
        label="CV (PDF)"
        variant={pdfVariant}
        className={layout === 'grid' ? 'w-full' : ''}
      />
      <AssetDownloadButton
        assetPath={PROFILE.links.cvDocx}
        filename="MD_Ibtashamur_Rahman_CV.docx"
        label="CV (Word)"
        variant="secondary"
        className={layout === 'grid' ? 'w-full' : ''}
      />
    </div>
  );
}
