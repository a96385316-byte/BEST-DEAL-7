import { RefreshCw, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import vibeDailyImg from './assets/images/vibe_daily_essentials_1798904025017.jpg';
import vibeFestiveImg from './assets/images/vibe_festive_wedding_1798904025200.jpg';
import vibeTrendingImg from './assets/images/vibe_trending_reels_1798904026193.jpg';
import vibeWatchesImg from './assets/images/vibe_watches_footwear_1798904025860.jpg';
import { AiStyleScanner } from './components/AiStyleScanner';
import { ExportHtmlModal } from './components/ExportHtmlModal';
import { ProductCard } from './components/ProductCard';
import { ProductGalleryModal } from './components/ProductGalleryModal';
import { ProductSkeleton } from './components/ProductSkeleton';
import { SuperAdminModal } from './components/SuperAdminModal';
import { ToastContainer } from './components/ToastContainer';
import { WishlistModal } from './components/WishlistModal';
import { supabase } from './lib/supabase';
import type { NewProductInput, Product, ToastMessage } from './types';
import { getDiscountPercent, matchesProductSearch } from './utils/formatters';

const SAVED_LOOKS_STORAGE_KEY = 'lootvault_saved_looks';

type QuickFilterId =
  | 'all'
  | 'under299'
  | 'under499'
  | 'under599'
  | 'under999'
  | 'topPicks'
  | 'off50';

const QUICK_FILTERS: Array<{ id: QuickFilterId; label: string }> = [
  { id: 'all', label: 'All Deals' },
  { id: 'under299', label: 'Under ₹299' },
  { id: 'under599', label: 'Under ₹599' },
  { id: 'under999', label: 'Under ₹999' },
  { id: 'topPicks', label: 'Top Picks' },
  { id: 'off50', label: '50%+ OFF' },
];

const VIBE_CARDS: Array<{
  id: QuickFilterId;
  kicker: string;
  title: string;
  image: string;
  alt: string;
  accentClass: string;
}> = [
  {
    id: 'under499',
    kicker: 'UNDER ₹499',
    title: 'Daily Style Essentials',
    image: vibeDailyImg,
    alt: 'Minimal daily wardrobe essentials styled neatly on a bright studio surface',
    accentClass: 'text-rose-200',
  },
  {
    id: 'off50',
    kicker: '50–80% OFF',
    title: 'Festive & Wedding Edits',
    image: vibeFestiveImg,
    alt: 'Festive ethnic wear and silk accessories in rich warm tones',
    accentClass: 'text-amber-200',
  },
  {
    id: 'under999',
    kicker: 'UNDER ₹999',
    title: 'Watches & Footwear',
    image: vibeWatchesImg,
    alt: 'Classic wristwatch and clean casual sneakers flat-lay',
    accentClass: 'text-sky-200',
  },
  {
    id: 'topPicks',
    kicker: 'TRENDING NOW',
    title: 'Viral Reel Picks',
    image: vibeTrendingImg,
    alt: 'Trending streetwear outfit and sunglasses in modern studio lighting',
    accentClass: 'text-pink-200',
  },
];

function loadSavedLookIds(): Set<number> {
  try {
    const raw = window.localStorage.getItem(SAVED_LOOKS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.map((id) => Number(id)).filter((n) => Number.isFinite(n)));
  } catch {
    return new Set();
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(() => loadSavedLookIds());
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<QuickFilterId>('all');

  const [isBuildLookOpen, setIsBuildLookOpen] = useState(false);
  const [isAnalyzingLook, setIsAnalyzingLook] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).has('HANUMAN');
    } catch {
      return false;
    }
  });
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [galleryState, setGalleryState] = useState<{
    product: Product;
    initialIndex: number;
  } | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(1);
  const catalogRef = useRef<HTMLElement | null>(null);

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        setFetchError(error.message || 'Unable to fetch products from Supabase.');
        return;
      }
      setProducts(Array.isArray(data) ? (data as Product[]) : []);
    } catch (err) {
      setFetchError(
        err instanceof Error ? err.message : 'Network error connecting to Supabase.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleToggleWishlist = (productId: number) => {
    setWishlistIds((prev) => {
      const next = new Set(prev);
      const alreadySaved = next.has(productId);
      if (alreadySaved) {
        next.delete(productId);
        pushToast('info', 'Removed from Saved Looks.');
      } else {
        next.add(productId);
        pushToast('success', 'Saved to your wishlist.');
      }
      try {
        window.localStorage.setItem(SAVED_LOOKS_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const handlePublishProduct = async (input: NewProductInput) => {
    const { error } = await supabase.from('products').insert([input]);
    if (error) {
      pushToast('error', `Publish failed: ${error.message}`);
      throw new Error(error.message);
    }
    pushToast('success', `Product ${input.code} published.`);
    await fetchProducts();
  };

  const handleDeleteProduct = async (id: number) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      pushToast('error', `Delete failed: ${error.message}`);
      throw new Error(error.message);
    }
    pushToast('success', 'Product deleted from Supabase.');
    await fetchProducts();
  };

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      if (!matchesProductSearch(item, searchQuery)) return false;

      const price = Number(item.price) || 0;
      const discount = getDiscountPercent(item.price, item.original_price);

      switch (activeFilter) {
        case 'under299':
          return price > 0 && price <= 299;
        case 'under499':
          return price > 0 && price <= 499;
        case 'under599':
          return price > 0 && price <= 599;
        case 'under999':
          return price > 0 && price <= 999;
        case 'off50':
          return discount >= 50;
        case 'topPicks':
          return Boolean(item.highlight?.trim()) || discount >= 35 || price <= 999;
        default:
          return true;
      }
    });
  }, [products, searchQuery, activeFilter]);

  const savedProducts = useMemo(
    () => products.filter((p) => wishlistIds.has(p.id)),
    [products, wishlistIds]
  );

  const applyFilterAndScroll = (filterId: QuickFilterId) => {
    setActiveFilter(filterId);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setActiveFilter('all');
  };

  const activeFilterLabel =
    activeFilter === 'under499'
      ? 'Under ₹499'
      : QUICK_FILTERS.find((f) => f.id === activeFilter)?.label || 'All Deals';

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-[#111827]">
      {/* Hybrid Flipkart + Myntra Sticky Header (3 clean zones, zero admin icons) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-[0_1px_3px_rgba(17,24,39,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6">
          <a
            href="#top"
            onClick={() => resetFilters()}
            className="font-display font-extrabold text-xl sm:text-2xl uppercase tracking-widest text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2874F0] rounded"
          >
            SAKURA
          </a>

          <div className="flex-1 max-w-2xl hidden md:block">
            <div className="relative flex items-center bg-slate-50 border border-slate-200 focus-within:border-[#2874F0] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2874F0]/15 rounded-xl transition">
              <Search className="w-4 h-4 text-slate-400 ml-3.5 shrink-0 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for Outfits, Watches, Shoes or Code (#101)..."
                aria-label="Search for Outfits, Watches, Shoes or Code"
                className="w-full h-10 px-3 text-sm bg-transparent text-[#111827] placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="mr-2 p-1 text-slate-400 hover:text-[#111827] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={isAnalyzingLook}
            onClick={() => setIsBuildLookOpen(true)}
            className="h-10 px-5 sm:px-6 rounded-xl bg-[#111827] hover:bg-[#FF3F6C] disabled:opacity-60 text-white font-display text-xs sm:text-sm font-bold tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer shadow-xs"
          >
            {isAnalyzingLook ? 'Analyzing...' : 'Build Look'}
          </button>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden px-4 pb-3">
          <div className="relative flex items-center bg-slate-50 border border-slate-200 focus-within:border-[#2874F0] focus-within:bg-white rounded-xl transition">
            <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for Outfits, Watches, Shoes or Code (#101)..."
              aria-label="Search for Outfits, Watches, Shoes or Code"
              className="w-full h-9.5 px-2.5 text-sm bg-transparent text-[#111827] placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="mr-2 p-1 text-slate-400 hover:text-[#111827] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Meesho-Style Horizontal Scrollable Quick-Filter Strip */}
        <section aria-label="Quick deal filters" className="bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
              {QUICK_FILTERS.map((filter) => {
                const active = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveFilter(filter.id)}
                    className={`h-9 px-4 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FF3F6C] text-white border-[#FF3F6C] shadow-xs'
                        : 'bg-[#F4F6F8] text-[#111827] border-slate-200 hover:border-[#2874F0] hover:text-[#2874F0]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Myntra-Style Curated "Shop By Vibe" Editorial Cards */}
        <section
          aria-labelledby="vibe-heading"
          className="bg-[#F4F6F8] border-b border-slate-200/80"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
            <div className="flex items-baseline justify-between gap-4 mb-4 sm:mb-5">
              <h1
                id="vibe-heading"
                className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#111827] uppercase"
              >
                Shop By Vibe
              </h1>
              <button
                type="button"
                onClick={() => applyFilterAndScroll('all')}
                className="text-xs font-bold text-[#2874F0] hover:text-[#1E60CC] cursor-pointer whitespace-nowrap"
              >
                View All Deals
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {VIBE_CARDS.map((card) => {
                const isSelected = activeFilter === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => applyFilterAndScroll(card.id)}
                    className={`group relative aspect-[4/3] w-full rounded-2xl overflow-hidden text-left bg-[#111827] cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3F6C] ${
                      isSelected
                        ? 'ring-2 ring-[#FF3F6C] shadow-md'
                        : 'shadow-[0_4px_16px_rgba(17,24,39,0.08)] hover:shadow-[0_12px_28px_rgba(17,24,39,0.16)]'
                    }`}
                  >
                    <img
                      src={card.image}
                      alt={card.alt}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/85 via-[#111827]/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
                      <p
                        className={`font-display text-[11px] sm:text-xs font-extrabold uppercase tracking-wider mb-0.5 ${card.accentClass}`}
                      >
                        {card.kicker}
                      </p>
                      <p className="font-display text-sm sm:text-lg font-extrabold text-white leading-tight">
                        {card.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Sequential Build Look Modal + Generated Results */}
        <AiStyleScanner
          products={products}
          isModalOpen={isBuildLookOpen}
          onCloseModal={() => setIsBuildLookOpen(false)}
          onAnalyzingChange={setIsAnalyzingLook}
          onToast={pushToast}
        />

        {/* Amazon + Myntra High-Converting Product Grid */}
        <section
          ref={catalogRef}
          id="catalog"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 scroll-mt-20"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#111827] tracking-tight">
                {activeFilter === 'all' ? 'Trending Deals' : activeFilterLabel}
              </h2>
              <p className="text-sm text-slate-500 mt-1 tabular-nums">
                {isLoading
                  ? 'Loading deals...'
                  : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'deal' : 'deals'}`}
              </p>
            </div>
            {(searchQuery || activeFilter !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="h-9 px-3.5 rounded-xl bg-[#F4F6F8] hover:bg-slate-200/80 border border-slate-200 text-xs font-bold text-[#111827] cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>

          {isLoading ? (
            <ProductSkeleton />
          ) : fetchError ? (
            <div className="py-14 px-6 text-center bg-[#F4F6F8] border border-red-200 rounded-2xl">
              <p className="font-display text-lg font-extrabold text-[#111827] mb-1.5">
                Could not load catalog from Supabase
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-5">{fetchError}</p>
              <button
                type="button"
                onClick={fetchProducts}
                className="h-10 px-5 rounded-xl bg-[#FF3F6C] hover:bg-[#E6335D] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 px-6 text-center bg-[#F4F6F8] border border-slate-200 rounded-2xl">
              <p className="font-display text-lg font-extrabold text-[#111827] mb-1.5">
                No deals added yet
              </p>
              <p className="text-sm text-slate-500">
                Check back soon for fresh curated picks.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 px-6 text-center bg-[#F4F6F8] border border-slate-200 rounded-2xl">
              <p className="font-display text-lg font-extrabold text-[#111827] mb-1.5">
                No matching deals found
              </p>
              <p className="text-sm text-slate-500 mb-4">
                Try switching quick filters or clearing your search query.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="h-10 px-5 rounded-xl bg-[#111827] hover:bg-slate-800 text-white text-sm font-bold cursor-pointer"
              >
                Show All Deals
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isSaved={wishlistIds.has(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onOpenGallery={(item, initialIndex) =>
                    setGalleryState({ product: item, initialIndex })
                  }
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="bg-[#F4F6F8] border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
            <span className="font-display font-extrabold text-lg uppercase tracking-widest text-[#111827]">
              SAKURA
            </span>
            <nav className="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600">
              <button
                type="button"
                onClick={() => setIsBuildLookOpen(true)}
                className="hover:text-[#FF3F6C] cursor-pointer"
              >
                Build Look
              </button>
              <a href="#catalog" className="hover:text-[#2874F0]">
                Catalog
              </a>
              <button
                type="button"
                onClick={() => setIsWishlistOpen(true)}
                className="hover:text-[#FF3F6C] cursor-pointer tabular-nums"
              >
                Saved Looks ({savedProducts.length})
              </button>
              <button
                type="button"
                onClick={() => setIsExportOpen(true)}
                className="hover:text-[#2874F0] cursor-pointer"
              >
                Export Single-File HTML
              </button>
            </nav>
          </div>
          <div className="pt-6 space-y-2 text-xs text-slate-500 leading-relaxed max-w-4xl">
            <p>
              <strong className="text-[#111827]">Affiliate Disclosure:</strong> Some links on SAKURA are affiliate links. When you purchase through them, we may earn a small commission at no additional cost to you.
            </p>
            <p>&copy; {new Date().getFullYear()} SAKURA. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <WishlistModal
        isOpen={isWishlistOpen}
        products={savedProducts}
        onClose={() => setIsWishlistOpen(false)}
        onRemove={handleToggleWishlist}
      />
      <SuperAdminModal
        isOpen={isAdminOpen}
        products={products}
        onClose={() => setIsAdminOpen(false)}
        onPublishProduct={handlePublishProduct}
        onDeleteProduct={handleDeleteProduct}
        onOpenExportHtml={() => setIsExportOpen(true)}
      />
      <ProductGalleryModal
        product={galleryState?.product ?? null}
        initialIndex={galleryState?.initialIndex ?? 0}
        isSaved={galleryState ? wishlistIds.has(galleryState.product.id) : false}
        onClose={() => setGalleryState(null)}
        onToggleWishlist={handleToggleWishlist}
      />
      <ExportHtmlModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
