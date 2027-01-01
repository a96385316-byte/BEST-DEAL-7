import { Check, Copy, Download, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { generateSingleFileHtml } from '../utils/exportSingleHtml';

interface ExportHtmlModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExportHtmlModal({ isOpen, onClose }: ExportHtmlModalProps) {
  const [copied, setCopied] = useState(false);

  const htmlCode = useMemo(() => {
    if (!isOpen) return '';
    return generateSingleFileHtml();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(htmlCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([htmlCode], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'index.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-html-title"
    >
      <div
        className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden animate-modal-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] shrink-0">
          <div>
            <h2 id="export-html-title" className="font-display text-lg font-bold text-[#0F172A]">
              Single-File index.html (Clean White Theme)
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Includes Tailwind CDN, Supabase JS SDK CDN, white-theme iOS/Android PWA meta tags, Auth + Wishlist, AI Full Look Scanner, and Role-Based Super Admin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-white border-b border-[#E2E8F0] shrink-0">
          <span className="text-xs text-slate-600">
            Ready to save directly as <strong className="text-[#0F172A]">index.html</strong>.
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="h-9 px-3.5 rounded-lg inline-flex items-center gap-1.5 bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied Code' : 'Copy Full HTML'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="h-9 px-4 rounded-lg inline-flex items-center gap-1.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              Download index.html
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#0F172A] p-5">
          <pre className="font-mono text-xs text-slate-200 leading-relaxed whitespace-pre">
            {htmlCode}
          </pre>
        </div>
      </div>
    </div>
  );
}
