import { Check, Code2, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { NewProductInput, Product } from '../types';
import {
  AMAZON_AFFILIATE_TAG,
  appendAmazonAffiliateTag,
  detectStorePlatform,
  formatINR,
  getNextProductCode,
  getProductImages,
  sanitizeExternalUrl,
} from '../utils/formatters';

interface SuperAdminModalProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onPublishProduct: (input: NewProductInput) => Promise<void>;
  onDeleteProduct: (id: number) => Promise<void>;
  onOpenExportHtml: () => void;
}

export function SuperAdminModal({
  isOpen,
  products,
  onClose,
  onPublishProduct,
  onDeleteProduct,
  onOpenExportHtml,
}: SuperAdminModalProps) {
  const [activeTab, setActiveTab] = useState<'add' | 'manage' | 'ai'>('add');
  const [aiReady, setAiReady] = useState<boolean | null>(null);

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [affiliateLink, setAffiliateLink] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>(['', '', '', '', '']);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => setAiReady(Boolean(data?.aiConfigured)))
      .catch(() => setAiReady(false));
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

  const dealNum = Number(price);
  const nextCode = getNextProductCode(products);
  const taggedPreviewLink = appendAmazonAffiliateTag(affiliateLink);
  const didAutoTag =
    Boolean(taggedPreviewLink) &&
    taggedPreviewLink !== sanitizeExternalUrl(affiliateLink);

  const handlePhotoChange = (index: number, value: string) => {
    setPhotoUrls((prev) => prev.map((url, idx) => (idx === index ? value : url)));
  };

  const handleAddPhotoField = () => {
    setPhotoUrls((prev) => [...prev, '']);
  };

  const handleRemovePhotoField = (index: number) => {
    setPhotoUrls((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedTitle = title.trim();
    const mainImg = sanitizeExternalUrl(photoUrls[0] || '');
    const validAffiliate = appendAmazonAffiliateTag(affiliateLink);

    if (!trimmedTitle) {
      setFormError('Please enter a Product Title.');
      return;
    }
    if (!Number.isFinite(dealNum) || dealNum <= 0) {
      setFormError('Please enter a valid price greater than 0.');
      return;
    }
    if (!validAffiliate) {
      setFormError('Please enter a valid https:// or http:// affiliate link.');
      return;
    }
    if (!mainImg) {
      setFormError('Please enter a valid https:// or http:// URL for Photo 1 (Main).');
      return;
    }

    const extraImages: string[] = [];
    for (let i = 1; i < photoUrls.length; i++) {
      const raw = (photoUrls[i] || '').trim();
      if (!raw) continue;
      const validExtra = sanitizeExternalUrl(raw);
      if (!validExtra) {
        setFormError(`Photo ${i + 1} must be a valid https:// or http:// URL.`);
        return;
      }
      if (validExtra !== mainImg && !extraImages.includes(validExtra)) {
        extraImages.push(validExtra);
      }
    }

    const roundedPrice = Math.round(dealNum);
    const parsedMrp = Number(originalPrice);
    const roundedMrp =
      originalPrice.trim() && Number.isFinite(parsedMrp) && parsedMrp > roundedPrice
        ? Math.round(parsedMrp)
        : roundedPrice;

    setIsSubmitting(true);
    try {
      await onPublishProduct({
        code: nextCode,
        title: trimmedTitle,
        image_url: mainImg,
        extra_images: extraImages,
        price: roundedPrice,
        original_price: roundedMrp,
        body_fit: 'All',
        platform: detectStorePlatform(validAffiliate),
        highlight: '',
        affiliate_link: validAffiliate,
      });

      setTitle('');
      setPrice('');
      setOriginalPrice('');
      setAffiliateLink('');
      setPhotoUrls(['', '', '', '', '']);
      setActiveTab('manage');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to add product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await onDeleteProduct(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="super-admin-title"
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-modal-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] shrink-0">
          <div>
            <h2 id="super-admin-title" className="font-display text-base font-bold text-[#0F172A]">
              Admin Dashboard
            </h2>
            <p className="text-[11px] text-slate-500">
              Add or manage catalog items in Supabase
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3 bg-white border-b border-[#E2E8F0] shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('add')}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'add' ? 'bg-[#2874F0] text-white' : 'bg-[#F4F6F8] text-slate-600 hover:text-[#111827]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Add Product
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manage')}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold tabular-nums cursor-pointer ${
                activeTab === 'manage' ? 'bg-[#2874F0] text-white' : 'bg-[#F4F6F8] text-slate-600 hover:text-[#111827]'
              }`}
            >
              Manage Products ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ai')}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === 'ai' ? 'bg-[#2874F0] text-white' : 'bg-[#F4F6F8] text-slate-600 hover:text-[#111827]'
              }`}
            >
              AI Config
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenExportHtml();
            }}
            className="h-8 px-3 rounded-lg bg-[#F4F6F8] hover:bg-blue-50 border border-slate-200 text-xs font-semibold text-[#2874F0] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            Export index.html
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'add' && (
            <form onSubmit={handlePublish} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                <div className="sm:col-span-1">
                  <label htmlFor="admin-code" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Reel Code
                  </label>
                  <input
                    id="admin-code"
                    type="text"
                    readOnly
                    value={nextCode}
                    className="w-full h-10 px-3 text-sm font-mono font-semibold text-[#4F46E5] bg-indigo-50/70 border border-indigo-200 rounded-xl cursor-default focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="admin-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Product Title *
                  </label>
                  <input
                    id="admin-title"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., White Chunky Sneakers"
                    className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="admin-price" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Deal Price ₹ *
                  </label>
                  <input
                    id="admin-price"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="899"
                    className="w-full h-10 px-3 text-sm bg-[#F4F6F8] border border-slate-200 rounded-xl text-[#111827] tabular-nums focus:outline-none focus:bg-white focus:border-[#2874F0]"
                  />
                </div>

                <div>
                  <label htmlFor="admin-mrp" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Original MRP ₹ (optional)
                  </label>
                  <input
                    id="admin-mrp"
                    type="number"
                    min="1"
                    step="1"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="1999"
                    className="w-full h-10 px-3 text-sm bg-[#F4F6F8] border border-slate-200 rounded-xl text-[#111827] tabular-nums focus:outline-none focus:bg-white focus:border-[#2874F0]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-link" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Affiliate Link *
                </label>
                <input
                  id="admin-link"
                  type="url"
                  required
                  value={affiliateLink}
                  onChange={(e) => setAffiliateLink(e.target.value)}
                  placeholder="https://www.amazon.in/..."
                  className="w-full h-10 px-3 text-sm bg-[#F4F6F8] border border-slate-200 rounded-xl text-[#111827] focus:outline-none focus:bg-white focus:border-[#2874F0]"
                />
                {didAutoTag && (
                  <p className="mt-1 text-[11px] font-medium text-emerald-700">
                    Auto-adds <code className="font-mono">tag={AMAZON_AFFILIATE_TAG}</code> on save.
                  </p>
                )}
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Product Photo URLs
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Photo 1 saved as main image · extras saved in gallery
                  </span>
                </div>

                {photoUrls.map((url, idx) => {
                  const safePreview = sanitizeExternalUrl(url);
                  const isMain = idx === 0;
                  return (
                    <div key={idx} className="flex items-center gap-2.5">
                      <span className="w-24 text-xs font-semibold text-slate-600 shrink-0">
                        {isMain ? 'Photo 1 (Main) *' : `Photo ${idx + 1}`}
                      </span>
                      <input
                        id={`admin-photo-${idx}`}
                        type="url"
                        required={isMain}
                        value={url}
                        onChange={(e) => handlePhotoChange(idx, e.target.value)}
                        placeholder="https://example.com/photo.jpg"
                        className="flex-1 h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                      />
                      {safePreview ? (
                        <img
                          src={safePreview}
                          alt={`Photo ${idx + 1} preview`}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-lg object-cover border border-[#E2E8F0] shrink-0 bg-[#F8FAFC]"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] shrink-0" />
                      )}
                      {idx >= 5 && (
                        <button
                          type="button"
                          onClick={() => handleRemovePhotoField(idx)}
                          aria-label={`Remove photo ${idx + 1}`}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={handleAddPhotoField}
                  className="h-9 px-3.5 rounded-xl bg-[#F4F6F8] hover:bg-blue-50 border border-slate-200 hover:border-[#2874F0]/50 text-xs font-semibold text-[#2874F0] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add More Photo
                </button>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 space-y-1">
                  <p className="font-medium">{formError}</p>
                  {formError.toLowerCase().includes('extra_images') && (
                    <p className="text-[11px] text-red-800">
                      Run in Supabase SQL Editor:{' '}
                      <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-red-200">
                        ALTER TABLE products ADD COLUMN extra_images text[] DEFAULT &apos;{'{}'}&apos;;
                      </code>
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 px-6 rounded-xl bg-[#FF3F6C] hover:bg-[#E6335D] disabled:opacity-60 text-white text-sm font-bold shadow-xs cursor-pointer"
                >
                  {isSubmitting ? 'Publishing...' : 'Publish Product'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'manage' && (
            <div className="space-y-2.5">
              {products.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl bg-[#F8FAFC]">
                  No outfit items in Supabase yet.
                </div>
              ) : (
                products.map((item) => {
                  const safeImg = sanitizeExternalUrl(item.image_url);
                  const isConfirm = confirmDeleteId === item.id;
                  const isDeleting = deletingId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      {safeImg ? (
                        <img
                          src={safeImg}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-lg object-cover bg-white border border-[#E2E8F0] shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-white border border-[#E2E8F0] shrink-0" />
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-[#2874F0]">{item.code}</span>
                          <span>·</span>
                          <span className="text-[#111827] font-semibold tabular-nums">
                            {formatINR(item.price)}
                          </span>
                          {item.original_price > item.price && (
                            <span className="text-[11px] text-slate-400 line-through tabular-nums">
                              {formatINR(item.original_price)}
                            </span>
                          )}
                          {getProductImages(item).length > 1 && (
                            <>
                              <span>·</span>
                              <span className="tabular-nums">{getProductImages(item).length} photos</span>
                            </>
                          )}
                        </div>
                        <p className="text-sm text-[#111827] font-medium truncate">{item.title}</p>
                      </div>

                      {isConfirm ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleDelete(item.id)}
                            className="h-8 px-2.5 rounded-lg bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {isDeleting ? '...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-8 px-2 rounded-lg bg-white border border-[#E2E8F0] text-slate-600 text-xs cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="h-8 px-3 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <h3 className="font-display font-semibold text-base text-[#0F172A]">
                    Zero-Storage Vision Styling Engine
                  </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Uploaded photos are sent directly to your server-side <code className="font-mono text-[#4F46E5]">/api/analyze-style</code> route with <code className="font-mono text-[#4F46E5]">store: false</code> and wiped from browser memory immediately after analysis finishes.
                </p>
                <div className="pt-2 text-xs text-slate-500 flex items-center gap-2">
                  <span>Server Gemini Key Status:</span>
                  <span className="font-semibold text-[#0F172A]">
                    {aiReady === null
                      ? 'Checking...'
                      : aiReady
                        ? 'Attached via Settings > Secrets'
                        : 'Not yet set in Settings > Secrets'}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Manage your Gemini API key securely in the <strong className="text-[#0F172A]">Settings &gt; Secrets</strong> panel. Manual Face/Skin/Body outfit matching works instantly anytime.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
