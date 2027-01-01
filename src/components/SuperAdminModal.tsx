import { Check, Code2, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  BODY_FITS,
  ITEM_SLOTS,
  PLATFORMS,
  STYLE_TYPES,
  type BodyFit,
  type ItemSlot,
  type NewProductInput,
  type Product,
  type StorePlatform,
  type StyleType,
} from '../types';
import {
  formatINR,
  getDiscountPercent,
  getNextProductCode,
  normalizeCode,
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

  const [code, setCode] = useState('#101');
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [styleType, setStyleType] = useState<StyleType>('Casual');
  const [itemSlot, setItemSlot] = useState<ItemSlot>('Topwear');
  const [bodyFit, setBodyFit] = useState<BodyFit>('All');
  const [platform, setPlatform] = useState<StorePlatform>('Myntra');
  const [highlight, setHighlight] = useState('');
  const [affiliateLink, setAffiliateLink] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCode(getNextProductCode(products));
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => setAiReady(Boolean(data?.aiConfigured)))
      .catch(() => setAiReady(false));
  }, [isOpen, products]);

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
  const mrpNum = Number(originalPrice);
  const previewDiscount = getDiscountPercent(dealNum, mrpNum);
  const safePreviewImg = sanitizeExternalUrl(imageUrl);

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const formattedCode = normalizeCode(code);
    const trimmedTitle = title.trim();
    const trimmedHighlight = highlight.trim();
    const validImg = sanitizeExternalUrl(imageUrl);
    const validAffiliate = sanitizeExternalUrl(affiliateLink);

    if (!formattedCode || !trimmedTitle || !trimmedHighlight) {
      setFormError('Fill in Code, Title, and 1-line highlight.');
      return;
    }
    if (!validImg || !validAffiliate) {
      setFormError('Provide valid https:// or http:// URLs for image and affiliate link.');
      return;
    }
    if (!Number.isFinite(dealNum) || dealNum <= 0 || !Number.isFinite(mrpNum) || mrpNum < dealNum) {
      setFormError('Original MRP must be greater than or equal to Deal Price.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onPublishProduct({
        code: formattedCode,
        title: trimmedTitle,
        image_url: validImg,
        price: Math.round(dealNum),
        original_price: Math.round(mrpNum),
        category: styleType,
        style_type: styleType,
        item_slot: itemSlot,
        body_fit: bodyFit,
        platform,
        highlight: trimmedHighlight,
        affiliate_link: validAffiliate,
      });

      setTitle('');
      setImageUrl('');
      setPrice('');
      setOriginalPrice('');
      setHighlight('');
      setAffiliateLink('');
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
              Unlocked via Admin PIN · Add or manage catalog items in Supabase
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
                activeTab === 'add' ? 'bg-[#4F46E5] text-white' : 'bg-[#F8FAFC] text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Add Outfit Item
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manage')}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold tabular-nums cursor-pointer ${
                activeTab === 'manage' ? 'bg-[#4F46E5] text-white' : 'bg-[#F8FAFC] text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              Manage Products ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ai')}
              className={`h-8 px-3.5 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === 'ai' ? 'bg-[#4F46E5] text-white' : 'bg-[#F8FAFC] text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              AI Status
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenExportHtml();
            }}
            className="h-8 px-3 rounded-lg bg-[#F8FAFC] hover:bg-indigo-50 border border-[#E2E8F0] text-xs font-semibold text-[#4F46E5] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            Export index.html
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'add' && (
            <form onSubmit={handlePublish} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Code *</label>
                  <input
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="#101"
                    className="w-full h-10 px-3 text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#4F46E5] focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Title *</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Slim Fit Olive Linen Shirt"
                    className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Image URL *</label>
                <div className="flex items-center gap-3">
                  <input
                    type="url"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/item.jpg"
                    className="flex-1 h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                  />
                  {safePreviewImg && (
                    <img
                      src={safePreviewImg}
                      alt="Preview"
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-lg object-cover border border-[#E2E8F0] shrink-0"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Price (₹) *{previewDiscount > 0 ? ` · ${previewDiscount}% OFF` : ''}
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="899"
                    className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] tabular-nums focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Original MRP (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="1999"
                    className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] tabular-nums focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Style Type *</label>
                  <select
                    value={styleType}
                    onChange={(e) => setStyleType(e.target.value as StyleType)}
                    className="w-full h-10 px-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  >
                    {STYLE_TYPES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Item Slot *</label>
                  <select
                    value={itemSlot}
                    onChange={(e) => setItemSlot(e.target.value as ItemSlot)}
                    className="w-full h-10 px-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  >
                    {ITEM_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Body Fit *</label>
                  <select
                    value={bodyFit}
                    onChange={(e) => setBodyFit(e.target.value as BodyFit)}
                    className="w-full h-10 px-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  >
                    {BODY_FITS.map((fit) => (
                      <option key={fit} value={fit}>
                        {fit}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Platform *</label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as StorePlatform)}
                    className="w-full h-10 px-2.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#4F46E5]"
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  1-Line Highlight (&ldquo;Why Buy&rdquo;) *
                </label>
                <input
                  required
                  maxLength={100}
                  value={highlight}
                  onChange={(e) => setHighlight(e.target.value)}
                  placeholder="Breathable fabric, sharp summer silhouette"
                  className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Affiliate Link *
                </label>
                <input
                  type="url"
                  required
                  value={affiliateLink}
                  onChange={(e) => setAffiliateLink(e.target.value)}
                  placeholder="https://www.myntra.com/..."
                  className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                />
              </div>

              {formError && <p className="text-xs font-medium text-red-600">{formError}</p>}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-11 px-6 rounded-xl bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-60 text-white text-sm font-semibold shadow-sm cursor-pointer"
                >
                  {isSubmitting ? 'Publishing...' : 'Publish Outfit Item'}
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
                          <span className="font-mono font-semibold text-[#4F46E5]">{item.code}</span>
                          <span>·</span>
                          <span>{item.item_slot || item.category}</span>
                          <span>·</span>
                          <span>{item.style_type || 'Style'}</span>
                          <span>·</span>
                          <span className="text-[#0F172A] font-semibold tabular-nums">
                            {formatINR(item.price)}
                          </span>
                        </div>
                        <p className="text-sm text-[#0F172A] font-medium truncate">{item.title}</p>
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
