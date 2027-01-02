import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  FACE_SHAPES,
  ITEM_SLOTS,
  LOOK_BUDGETS,
  OCCASIONS,
  SKIN_TONES,
  USER_BODY_TYPES,
  type FaceShape,
  type Product,
  type SkinTone,
  type StyleAnalysisResult,
  type StyleType,
  type UserBodyType,
} from '../types';
import { formatINR, sanitizeExternalUrl } from '../utils/formatters';
import { buildLocalStyleAnalysis, matchFullLookProducts } from '../utils/stylistEngine';

interface AiStyleScannerProps {
  products: Product[];
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

const STYLE_OPTIONS: Array<{
  id: StyleType;
  title: string;
}> = [
  { id: 'Traditional', title: 'Traditional / Wedding' },
  { id: 'Formal', title: 'Formal & Classy' },
  { id: 'Casual', title: 'Casual & Streetwear' },
  { id: 'Party', title: 'Party / Date Night' },
];

export function AiStyleScanner({ products, onToast }: AiStyleScannerProps) {
  const [faceShape, setFaceShape] = useState<FaceShape>('Oval');
  const [skinTone, setSkinTone] = useState<SkinTone>('Wheatish');
  const [bodyType, setBodyType] = useState<UserBodyType>('Athletic');
  const [styleType, setStyleType] = useState<StyleType>('Casual');
  const [budgetId, setBudgetId] = useState<string>('2999');

  // Transient in-memory photo only — cleared immediately after analysis or unmount
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState<string>('');
  const photoBase64Ref = useRef<string>('');
  const readPromiseRef = useRef<Promise<void> | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  const [modalStep, setModalStep] = useState<'closed' | 'photo' | 'details'>('closed');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisSource, setAnalysisSource] = useState<'gemini' | 'local' | null>(null);
  const [analysis, setAnalysis] = useState<StyleAnalysisResult | null>(null);

  const clearPhotoFromMemory = () => {
    photoBase64Ref.current = '';
    readPromiseRef.current = null;
    setPhotoMime('');
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (cameraInputRef.current) {
      cameraInputRef.current.value = '';
    }
  };

  useEffect(() => {
    return () => {
      clearPhotoFromMemory();
    };
  }, []);

  useEffect(() => {
    if (modalStep === 'closed') return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalStep('closed');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalStep]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setAnalysisError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAnalysisError('Please choose a JPEG, PNG, or WebP photo.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAnalysisError('Photo must be smaller than 5 MB.');
      e.target.value = '';
      return;
    }

    clearPhotoFromMemory();
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setPhotoMime(file.type);
    setModalStep('details');

    readPromiseRef.current = new Promise<void>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const commaIdx = result.indexOf(',');
        photoBase64Ref.current = commaIdx >= 0 ? result.slice(commaIdx + 1) : '';
        resolve();
      };
      reader.onerror = () => resolve();
      reader.readAsDataURL(file);
    });
  };

  const selectedBudget = LOOK_BUDGETS.find((b) => b.id === budgetId) || LOOK_BUDGETS[1];

  const scrollToResult = () => {
    window.setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleRunAnalysis = async (overrideStyle?: StyleType) => {
    const chosenStyle = overrideStyle ?? styleType;
    if (overrideStyle) {
      setStyleType(overrideStyle);
    }

    setAnalysisError(null);
    setIsAnalyzing(true);

    if (readPromiseRef.current) {
      await readPromiseRef.current;
    }

    const hadPhoto = Boolean(photoBase64Ref.current);

    try {
      const response = await fetch('/api/analyze-style', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(hadPhoto ? { imageBase64: photoBase64Ref.current, mimeType: photoMime } : {}),
          faceShape,
          skinTone,
          bodyType,
          styleType: chosenStyle,
          budgetLabel: selectedBudget.label,
        }),
      });

      const payload = await response.json();

      if (!response.ok || !payload?.result) {
        if (!hadPhoto) {
          const local = buildLocalStyleAnalysis(faceShape, skinTone, bodyType, chosenStyle);
          setAnalysis(local);
          setAnalysisSource('local');
          onToast('info', 'Built your look using Smart Local Style Matching.');
          scrollToResult();
          return;
        }
        setAnalysisError(payload?.error || 'Could not analyze photo right now.');
        return;
      }

      setAnalysis(payload.result as StyleAnalysisResult);
      setAnalysisSource('gemini');
      onToast('success', `Your custom ${chosenStyle} look is ready!`);
      scrollToResult();
    } catch {
      if (!hadPhoto) {
        const local = buildLocalStyleAnalysis(faceShape, skinTone, bodyType, chosenStyle);
        setAnalysis(local);
        setAnalysisSource('local');
        onToast('info', 'Built your look using Smart Local Style Matching.');
        scrollToResult();
      } else {
        setAnalysisError('Network error reaching the styling endpoint.');
      }
    } finally {
      if (hadPhoto) {
        clearPhotoFromMemory();
      }
      setIsAnalyzing(false);
    }
  };

  const handleFinishWizard = () => {
    setModalStep('closed');
    void handleRunAnalysis(styleType);
  };

  const handleUseManualFallback = () => {
    setAnalysisError(null);
    clearPhotoFromMemory();
    const local = buildLocalStyleAnalysis(faceShape, skinTone, bodyType, styleType);
    setAnalysis(local);
    setAnalysisSource('local');
    onToast('info', 'Generated instant look with manual profile settings.');
    scrollToResult();
  };

  const lookMatch = analysis
    ? matchFullLookProducts(products, styleType, analysis.bodyType, selectedBudget.maxTotal)
    : null;

  const activeOccasionLabel =
    OCCASIONS.find((o) => o.id === styleType)?.label || styleType;

  return (
    <section
      id="scanner"
      className="bg-[#F8FAFC] border-b border-[#E2E8F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {/* Clean Hero Header (no separate Scan Photo button) */}
        <div className="max-w-2xl mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              100% Private: Photos are analyzed instantly in memory and NEVER saved on any server.
            </span>
          </div>
          <h1 className="font-display font-extrabold text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.1] tracking-tight text-[#0F172A] mb-5 [text-wrap:balance]">
            AI Full Look Scanner
          </h1>
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="user"
            onChange={handleFileChange}
            className="hidden"
            id="style-camera-input"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
            id="style-photo-input"
          />

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => setModalStep('photo')}
            className="h-12 px-9 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white font-display text-sm font-bold tracking-tight transition-colors shadow-sm cursor-pointer"
          >
            {isAnalyzing ? 'Analyzing...' : 'Build Look'}
          </button>

          {analysisError && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex flex-wrap items-center justify-between gap-2">
              <span>{analysisError}</span>
              <button
                type="button"
                onClick={handleUseManualFallback}
                className="text-red-900 underline font-semibold cursor-pointer"
              >
                Use Manual Style Match
              </button>
            </div>
          )}
        </div>

        {/* Complete Look Output */}
        {analysis && lookMatch && (
          <div
            ref={resultRef}
            id="look-result"
            className="mt-8 scroll-mt-20 bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.08)] space-y-6 animate-modal-reveal"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
              <div>
                <p className="text-xs font-semibold text-[#4F46E5] mb-1">
                  {analysisSource === 'gemini'
                    ? 'AI Vision Recommendation'
                    : 'Smart Style Recommendation'}{' '}
                  · {analysis.faceShape} Face · {analysis.skinTone} Tone · {analysis.bodyType} Fit
                </p>
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Your Custom {activeOccasionLabel} Look
                </h2>
                <p className="text-sm text-slate-600 mt-1 max-w-2xl">{analysis.overallVibe}</p>
              </div>

              <div className="text-left md:text-right shrink-0">
                <span className="block text-xs text-slate-500">Matched Look Total</span>
                <span className="font-display text-2xl font-extrabold text-[#0F172A] tabular-nums">
                  {lookMatch.matchedCount > 0 ? formatINR(lookMatch.totalCost) : '—'}
                </span>
                <span className="block text-[11px] text-slate-500 tabular-nums">
                  Budget: {selectedBudget.label}
                </span>
              </div>
            </div>

            {/* Styling Tips Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs font-semibold text-slate-500 mb-2">Best Colors</p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.recommendedColors.map((color) => (
                    <span
                      key={color}
                      className="text-xs font-semibold text-[#0F172A] bg-white border border-[#E2E8F0] px-2.5 py-1 rounded-md"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs font-semibold text-slate-500 mb-1.5">Hair &amp; Beard Tip</p>
                <p className="text-sm text-[#0F172A] leading-snug">{analysis.hairAndBeardTip}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs font-semibold text-slate-500 mb-1.5">Fit &amp; Silhouette</p>
                <p className="text-sm text-[#0F172A] leading-snug">{analysis.fitTip}</p>
              </div>
            </div>

            {/* 5 Matched Head-to-Toe Outfit Slots */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {ITEM_SLOTS.map((slot) => {
                const item = lookMatch.matched[slot];
                const note = analysis.slotNotes?.[slot] || '';
                const safeImg = item ? sanitizeExternalUrl(item.image_url) : null;
                const safeHref = item ? sanitizeExternalUrl(item.affiliate_link) || '#' : '#';

                return (
                  <div
                    key={slot}
                    className="flex flex-col rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] overflow-hidden"
                  >
                    <div className="px-3 py-2 border-b border-[#E2E8F0] bg-white flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#4F46E5]">{slot}</span>
                      {item && (
                        <span className="text-[11px] font-mono text-slate-500">{item.code}</span>
                      )}
                    </div>

                    {item ? (
                      <>
                        <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                          {safeImg && (
                            <img
                              src={safeImg}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="p-3 flex flex-col flex-1 bg-white">
                          <p className="text-xs font-semibold text-[#0F172A] line-clamp-2 min-h-[2.4em] mb-1.5">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-emerald-700 flex items-start gap-1 mb-2.5 leading-snug">
                            <CheckCircle2 className="w-3 h-3 shrink-0 mt-0.5 text-emerald-600" />
                            <span className="line-clamp-2">{item.highlight || note}</span>
                          </p>
                          <div className="mt-auto">
                            <span className="block font-display font-bold text-base text-[#0F172A] tabular-nums mb-2">
                              {formatINR(item.price)}
                            </span>
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="nofollow sponsored noreferrer"
                              className="w-full h-8 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors"
                            >
                              <span>Buy Now</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="p-3.5 flex flex-col flex-1 justify-between bg-white">
                        <p className="text-xs text-slate-600 leading-relaxed mb-3">{note}</p>
                        <span className="text-[11px] text-slate-400">
                          No {slot.toLowerCase()} in this budget yet.
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {/* Step-by-Step Build Look Modal */}
      {modalStep !== 'closed' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
          onClick={() => setModalStep('closed')}
          role="dialog"
          aria-modal="true"
          aria-labelledby="style-modal-title"
        >
          <div
            className="w-full max-w-lg bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden animate-modal-reveal"
            onClick={(e) => e.stopPropagation()}
          >
            {modalStep === 'photo' ? (
              <>
                <div className="flex items-center justify-between px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0]">
                  <h2 id="style-modal-title" className="font-display text-base font-bold text-[#0F172A]">
                    Step 1: Photo
                  </h2>
                  <button
                    type="button"
                    onClick={() => setModalStep('closed')}
                    className="text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="p-6 space-y-3">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full h-12 px-5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-display text-sm font-bold transition-colors cursor-pointer"
                  >
                    Take Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-12 px-5 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] text-[#0F172A] font-display text-sm font-bold transition-colors cursor-pointer"
                  >
                    Upload from Files
                  </button>
                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        clearPhotoFromMemory();
                        setModalStep('details');
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-[#0F172A] underline underline-offset-2 cursor-pointer"
                    >
                      Skip Photo
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-3 min-w-0">
                    {previewUrl && (
                      <img
                        src={previewUrl}
                        alt="Uploaded photo preview"
                        className="w-9 h-9 rounded-lg object-cover border border-[#E2E8F0] shrink-0"
                      />
                    )}
                    <h2 id="style-modal-title" className="font-display text-base font-bold text-[#0F172A] truncate">
                      Step 2: Your Details
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalStep('closed')}
                    className="text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer shrink-0"
                  >
                    Close
                  </button>
                </div>

                <div className="p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="m-face" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Face Shape
                      </label>
                      <select
                        id="m-face"
                        value={faceShape}
                        onChange={(e) => setFaceShape(e.target.value as FaceShape)}
                        className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                      >
                        {FACE_SHAPES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="m-skin" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Skin Tone
                      </label>
                      <select
                        id="m-skin"
                        value={skinTone}
                        onChange={(e) => setSkinTone(e.target.value as SkinTone)}
                        className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                      >
                        {SKIN_TONES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="m-body" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Body Type
                      </label>
                      <select
                        id="m-body"
                        value={bodyType}
                        onChange={(e) => setBodyType(e.target.value as UserBodyType)}
                        className="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"
                      >
                        {USER_BODY_TYPES.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-2">
                      Occasion / Style
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      {STYLE_OPTIONS.map((opt) => {
                        const active = styleType === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setStyleType(opt.id)}
                            className={`h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition-colors cursor-pointer ${
                              active
                                ? 'bg-indigo-50 text-[#4F46E5] border-[#4F46E5]'
                                : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-slate-300'
                            }`}
                          >
                            {opt.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-2">
                      Total Look Budget
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {LOOK_BUDGETS.map((b) => {
                        const active = b.id === budgetId;
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setBudgetId(b.id)}
                            className={`h-9 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#F97316] text-white border-[#F97316]'
                                : 'bg-[#F8FAFC] text-slate-700 border-[#E2E8F0] hover:border-slate-300'
                            }`}
                          >
                            {b.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setModalStep('photo')}
                      className="h-10 px-3 text-xs font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleFinishWizard}
                      className="h-10 px-6 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-display text-xs font-bold transition-colors cursor-pointer"
                    >
                      Show My Outfit
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
