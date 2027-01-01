import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
  X,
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
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisSource, setAnalysisSource] = useState<'gemini' | 'local' | null>(null);
  const [analysis, setAnalysis] = useState<StyleAnalysisResult | null>(null);

  const clearPhotoFromMemory = () => {
    photoBase64Ref.current = '';
    setPhotoMime('');
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    return () => {
      clearPhotoFromMemory();
    };
  }, []);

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

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      photoBase64Ref.current = commaIdx >= 0 ? result.slice(commaIdx + 1) : '';
    };
    reader.readAsDataURL(file);
  };

  const selectedBudget = LOOK_BUDGETS.find((b) => b.id === budgetId) || LOOK_BUDGETS[1];

  const handleRunAnalysis = async () => {
    setAnalysisError(null);
    setIsAnalyzing(true);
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
          styleType,
          budgetLabel: selectedBudget.label,
        }),
      });

      const payload = await response.json();

      if (!response.ok || !payload?.result) {
        if (!hadPhoto) {
          const local = buildLocalStyleAnalysis(faceShape, skinTone, bodyType, styleType);
          setAnalysis(local);
          setAnalysisSource('local');
          onToast('info', 'Built your look using Smart Local Style Matching.');
          return;
        }
        setAnalysisError(payload?.error || 'Could not analyze photo right now.');
        return;
      }

      setAnalysis(payload.result as StyleAnalysisResult);
      setAnalysisSource('gemini');
      onToast('success', 'Your custom full look is ready!');
    } catch {
      if (!hadPhoto) {
        const local = buildLocalStyleAnalysis(faceShape, skinTone, bodyType, styleType);
        setAnalysis(local);
        setAnalysisSource('local');
        onToast('info', 'Built your look using Smart Local Style Matching.');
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

  const handleUseManualFallback = () => {
    setAnalysisError(null);
    clearPhotoFromMemory();
    const local = buildLocalStyleAnalysis(faceShape, skinTone, bodyType, styleType);
    setAnalysis(local);
    setAnalysisSource('local');
    onToast('info', 'Generated instant look with manual profile settings.');
  };

  const lookMatch = analysis
    ? matchFullLookProducts(products, styleType, analysis.bodyType, selectedBudget.maxTotal)
    : null;

  return (
    <section
      id="scanner"
      className="bg-[#F8FAFC] border-b border-[#E2E8F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {/* Compact Hero Header with Top-Right Scan Photo Button */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                100% Private: Photos are analyzed instantly in memory and NEVER saved on any server.
              </span>
            </div>
            <h1 className="font-display font-extrabold text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.1] tracking-tight text-[#0F172A] mb-2 [text-wrap:balance]">
              AI Full Look Scanner
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Select your traits below—or tap Scan Photo for an instant selfie check—to get a complete head-to-toe outfit matched to your budget.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
              id="style-photo-input"
            />

            {previewUrl && (
              <div className="inline-flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl bg-white border border-indigo-200 shadow-sm">
                <img
                  src={previewUrl}
                  alt="Selected selfie preview in memory"
                  className="w-8 h-8 rounded-lg object-cover border border-[#E2E8F0]"
                />
                <span className="text-[11px] font-semibold text-emerald-700 whitespace-nowrap">
                  Ready
                </span>
                <button
                  type="button"
                  onClick={clearPhotoFromMemory}
                  aria-label="Remove selected photo"
                  className="w-5 h-5 rounded-full hover:bg-slate-100 text-slate-500 hover:text-red-600 inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-10 px-4 rounded-xl bg-white hover:bg-indigo-50 border border-[#E2E8F0] hover:border-[#4F46E5]/50 text-[#0F172A] hover:text-[#4F46E5] text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4 text-[#4F46E5]" />
              <span>{previewUrl ? 'Change Photo' : 'Scan Photo'}</span>
            </button>
          </div>
        </div>

        {/* Compact Full-Width Scanner Controls */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.06)] space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="sc-face" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Face Shape
                </label>
                <select
                  id="sc-face"
                  value={faceShape}
                  onChange={(e) => setFaceShape(e.target.value as FaceShape)}
                  className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-500/15"
                >
                  {FACE_SHAPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sc-skin" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Skin Tone
                </label>
                <select
                  id="sc-skin"
                  value={skinTone}
                  onChange={(e) => setSkinTone(e.target.value as SkinTone)}
                  className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-500/15"
                >
                  {SKIN_TONES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sc-body" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Body Type
                </label>
                <select
                  id="sc-body"
                  value={bodyType}
                  onChange={(e) => setBodyType(e.target.value as UserBodyType)}
                  className="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-500/15"
                >
                  {USER_BODY_TYPES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Occasion / Style */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Occasion / Style
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {OCCASIONS.map((occ) => {
                  const active = occ.id === styleType;
                  return (
                    <button
                      key={occ.id}
                      type="button"
                      onClick={() => setStyleType(occ.id)}
                      className={`h-10 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer truncate ${
                        active
                          ? 'bg-[#4F46E5] text-white border-[#4F46E5] shadow-sm'
                          : 'bg-[#F8FAFC] text-slate-700 border-[#E2E8F0] hover:border-indigo-300 hover:text-[#4F46E5]'
                      }`}
                    >
                      {occ.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Total Look Budget */}
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Total Look Budget
              </span>
              <div className="flex flex-wrap gap-2">
                {LOOK_BUDGETS.map((b) => {
                  const active = b.id === budgetId;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBudgetId(b.id)}
                      className={`h-9 px-4 rounded-full border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#F97316] text-white border-[#F97316] shadow-sm'
                          : 'bg-[#F8FAFC] text-slate-700 border-[#E2E8F0] hover:border-orange-300 hover:text-[#F97316]'
                      }`}
                    >
                      {b.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {analysisError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex flex-wrap items-center justify-between gap-2">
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

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={handleRunAnalysis}
                className="h-11 px-6 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing &amp; Matching Look...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {previewUrl ? 'Scan Photo & Build Full Look' : 'Build My Full Look'}
                    </span>
                  </>
                )}
              </button>

            <span className="text-xs text-slate-500">
              Matches Topwear, Bottomwear, Watch, Shoes &amp; Accessories
            </span>
          </div>
        </div>

        {/* Complete Look Output */}
        {analysis && lookMatch && (
          <div className="mt-8 bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.08)] space-y-6 animate-modal-reveal">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
              <div>
                <p className="text-xs font-semibold text-[#4F46E5] mb-1">
                  {analysisSource === 'gemini'
                    ? 'AI Vision Recommendation'
                    : 'Smart Style Recommendation'}{' '}
                  · {analysis.faceShape} Face · {analysis.skinTone} Tone · {analysis.bodyType} Fit
                </p>
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Your Custom {styleType} Look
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
    </section>
  );
}
