import {
  Code2,
  Heart,
  Lock,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminPinModal } from './components/AdminPinModal';
import { AiStyleScanner } from './components/AiStyleScanner';
import { ExportHtmlModal } from './components/ExportHtmlModal';
import { ProductCard } from './components/ProductCard';
import { ProductSkeleton } from './components/ProductSkeleton';
import { SuperAdminModal } from './components/SuperAdminModal';
import { ToastContainer } from './components/ToastContainer';
import { WishlistModal } from './components/WishlistModal';
import { supabase } from './lib/supabase';
import {
  SLOT_FILTERS,
  STYLE_FILTERS,
  type FilterSlot,
  type FilterStyle,
  type NewProductInput,
  type Product,
  type ToastMessage,
} from './types';
import { matchesProductSearch } from './utils/formatters';

const SAVED_LOOKS_STORAGE_KEY = 'lootvault_saved_looks';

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

  const [activeStyle, setActiveStyle] = useState<FilterStyle>('All');
  const [activeSlot, setActiveSlot] = useState<FilterSlot>('All Items');
  const [searchQuery, setSearchQuery] = useState('');

  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isPinOpen, setIsPinOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(1);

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
        pushToast('success', 'Saved to your wishlist!');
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
    pushToast('success', `Outfit item ${input.code} published!`);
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
      const itemStyle = item.style_type || item.category || '';
      const okStyle = activeStyle === 'All' || itemStyle === activeStyle;
      const okSlot = activeSlot === 'All Items' || item.item_slot === activeSlot;
      const okSearch = matchesProductSearch(item, searchQuery);
      return okStyle && okSlot && okSearch;
    });
  }, [products, activeStyle, activeSlot, searchQuery]);

  const savedProducts = useMemo(
    () => products.filter((p) => wishlistIds.has(p.id)),
    [products, wishlistIds]
  );

  const resetFilters = () => {
    setActiveStyle('All');
    setActiveSlot('All Items');
    setSearchQuery('');
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-[#0F172A]">
      {/* Sticky Clean White Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-5">
          <a
            href="#top"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] rounded-lg"
          >
            <span className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" strokeWidth={2.2} />
            </span>
            <span className="font-display font-bold text-lg tracking-tight text-[#0F172A]">
              LootVault AI
            </span>
          </a>

          <div className="flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by product name or #code..."
                aria-label="Search by product name or code"
                className="w-full h-10 pl-10 pr-9 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-500/15 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="h-9 px-3 rounded-xl bg-[#F8FAFC] hover:bg-indigo-50 border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              <Heart className="w-3.5 h-3.5 text-[#F97316]" />
              <span className="hidden sm:inline">Saved Looks</span>
              <span className="tabular-nums text-slate-500">({savedProducts.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPinOpen(true)}
              aria-label="Open Admin Dashboard"
              title="Admin Access"
              className="h-9 w-9 rounded-xl bg-[#F8FAFC] hover:bg-indigo-50 border border-[#E2E8F0] hover:border-indigo-300 text-slate-500 hover:text-[#4F46E5] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="md:hidden px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name or #code..."
              aria-label="Search by product name or code"
              className="w-full h-10 pl-9 pr-8 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#4F46E5]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <AiStyleScanner products={products} onToast={pushToast} />

        {/* Storefront Grid & Smart Filters */}
        <section
          id="catalog"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-20"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                Curated Outfit Catalog
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Filter by occasion style or outfit slot to mix and match your own look.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="h-9 px-3.5 rounded-xl bg-[#F8FAFC] hover:bg-indigo-50 border border-[#E2E8F0] text-xs font-semibold text-[#4F46E5] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" />
              Export Single-File HTML
            </button>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 mb-8 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 mr-1">Style:</span>
                {STYLE_FILTERS.map((style) => {
                  const active = style === activeStyle;
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setActiveStyle(style)}
                      className={`h-8 px-3.5 rounded-full border text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#4F46E5] text-white border-[#4F46E5] shadow-xs'
                          : 'bg-white text-slate-700 border-[#E2E8F0] hover:border-indigo-300 hover:text-[#4F46E5]'
                      }`}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
                {isLoading ? 'Loading...' : `${filteredProducts.length} Items`}
              </span>
            </div>

            <div className="border-t border-[#E2E8F0]" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 mr-1">Item Slot:</span>
                {SLOT_FILTERS.map((slot) => {
                  const active = slot === activeSlot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setActiveSlot(slot)}
                      className={`h-8 px-3.5 rounded-full border text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F97316] text-white border-[#F97316] shadow-xs'
                          : 'bg-white text-slate-700 border-[#E2E8F0] hover:border-orange-300 hover:text-[#F97316]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>

              {(activeStyle !== 'All' || activeSlot !== 'All Items' || searchQuery) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-[#F97316] hover:text-[#EA580C] cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {isLoading ? (
            <ProductSkeleton />
          ) : fetchError ? (
            <div className="py-14 px-6 text-center bg-[#F8FAFC] border border-red-200 rounded-2xl">
              <p className="font-display text-lg font-bold text-[#0F172A] mb-1.5">
                Could not load catalog from Supabase
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-5">{fetchError}</p>
              <button
                type="button"
                onClick={fetchProducts}
                className="h-10 px-5 rounded-xl bg-[#F97316] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 px-6 text-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl">
              <p className="font-display text-lg font-bold text-[#0F172A] mb-1.5">
                No outfit items added yet
              </p>
              <p className="text-sm text-slate-500">
                Tap the lock icon in the top-right corner to unlock the Admin Dashboard and add your first items.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 px-6 text-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl">
              <p className="font-display text-lg font-bold text-[#0F172A] mb-1.5">
                No matching items found
              </p>
              <p className="text-sm text-slate-500 mb-4">
                Try clearing your style, slot, or search filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="h-10 px-5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isSaved={wishlistIds.has(product.id)}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="bg-[#F8FAFC] border-t border-[#E2E8F0] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
            <span className="font-display font-bold text-base text-[#0F172A]">LootVault AI</span>
            <nav className="flex flex-wrap items-center gap-5 text-sm text-slate-600">
              <a href="#scanner" className="hover:text-[#4F46E5]">AI Scanner</a>
              <a href="#catalog" className="hover:text-[#4F46E5]">Catalog</a>
              <button
                type="button"
                onClick={() => setIsExportOpen(true)}
                className="hover:text-[#4F46E5] cursor-pointer"
              >
                Export Single-File HTML
              </button>
            </nav>
          </div>
          <div className="pt-6 space-y-2 text-xs text-slate-500 leading-relaxed max-w-4xl">
            <p>
              <strong className="text-[#0F172A] font-semibold">Affiliate Disclosure:</strong> Some links on this website are affiliate links. If you purchase through them, we may earn a small commission at no extra cost to you.
            </p>
            <p>&copy; {new Date().getFullYear()} LootVault AI. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <WishlistModal
        isOpen={isWishlistOpen}
        products={savedProducts}
        onClose={() => setIsWishlistOpen(false)}
        onRemove={handleToggleWishlist}
      />
      <AdminPinModal
        isOpen={isPinOpen}
        onClose={() => setIsPinOpen(false)}
        onUnlock={() => {
          setIsPinOpen(false);
          setIsAdminOpen(true);
          pushToast('success', 'Admin Dashboard unlocked.');
        }}
      />
      <SuperAdminModal
        isOpen={isAdminOpen}
        products={products}
        onClose={() => setIsAdminOpen(false)}
        onPublishProduct={handlePublishProduct}
        onDeleteProduct={handleDeleteProduct}
        onOpenExportHtml={() => setIsExportOpen(true)}
      />
      <ExportHtmlModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
