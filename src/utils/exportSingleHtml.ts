import { ADMIN_PIN, SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/supabase';

/**
 * Generates a standalone single-file index.html for FITAURA Personal Stylist
 * styled in the clean white luxury theme using HTML5, Tailwind CSS CDN,
 * Supabase JS SDK CDN, iOS/Android PWA meta tags, and Vanilla JavaScript
 * (zero login required for visitors, PIN-locked Admin Dashboard, zero embedded secret API keys).
 */
export function generateSingleFileHtml(): string {
  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="google-site-verification" content="GRdTdqVQrtdTWHR-R7iyZeXIuwphVqajYktu9P63wew" />
  <meta name="theme-color" content="#FFFFFF" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="FITAURA" />
  <title>FITAURA — Personal Stylist &amp; Full Look Builder</title>
  <meta name="description" content="Zero-storage AI Personal Stylist, complete head-to-toe outfit matcher, and curated affiliate storefront." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Poppins:wght@600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <style>
    html, body { font-family: 'DM Sans', system-ui, sans-serif; background: #FFFFFF; color: #0F172A; color-scheme: light; }
    h1, h2, h3, .font-display { font-family: 'Poppins', system-ui, sans-serif; }
    .tabular-nums { font-variant-numeric: tabular-nums; }
    .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  </style>
</head>
<body class="min-h-screen flex flex-col bg-white text-[#0F172A] antialiased selection:bg-indigo-100 selection:text-indigo-900">

  <!-- STICKY HEADER -->
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E2E8F0] shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      <a href="#top" class="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
        <span class="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-display font-extrabold shadow-sm">F</span>
        <span class="font-display font-extrabold text-lg uppercase tracking-wider text-[#0F172A]">FITAURA</span>
      </a>

      <div class="flex-1 max-w-md hidden md:block">
        <input id="searchInput" type="search" placeholder="Search by product name or #code..." class="w-full h-10 px-4 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100 transition" />
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button id="savedBtn" type="button" class="h-9 px-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:border-[#4F46E5]/50 hover:text-[#4F46E5] transition cursor-pointer whitespace-nowrap">Saved (<span id="savedCount">0</span>)</button>
        <button id="adminLockBtn" type="button" aria-label="Open Admin Dashboard" title="Admin Access" class="h-9 w-9 rounded-xl bg-[#F8FAFC] hover:bg-indigo-50 border border-[#E2E8F0] hover:border-indigo-300 text-slate-600 hover:text-[#4F46E5] inline-flex items-center justify-center transition cursor-pointer shrink-0">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        </button>
      </div>
    </div>
    <div class="md:hidden px-4 pb-3">
      <input id="mobileSearchInput" type="search" placeholder="Search by name or #code..." class="w-full h-10 px-3.5 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100 transition" />
    </div>
  </header>

  <main id="top" class="flex-1">
    <!-- AI FULL LOOK SCANNER -->
    <section class="bg-[#F8FAFC] border-b border-[#E2E8F0]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div class="max-w-2xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-3">
              <span>&#128274; 100% Private: Photos are analyzed instantly in memory and NEVER saved on any server.</span>
            </div>
            <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-2">AI Full Look Scanner</h1>
            <p class="text-sm sm:text-base text-slate-600">Select your traits below—or tap Scan Photo for an instant selfie check—to build a complete head-to-toe outfit inside your budget.</p>
          </div>

          <div class="flex items-center gap-2.5 shrink-0">
            <input id="photoInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" />
            <div id="photoPreviewWrap" class="hidden inline-flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl bg-white border border-indigo-200 shadow-sm">
              <img id="photoPreview" alt="In-memory preview" class="w-8 h-8 object-cover rounded-lg border border-[#E2E8F0]" />
              <span class="text-[11px] font-semibold text-emerald-700 whitespace-nowrap">Ready</span>
              <button id="clearPhotoBtn" type="button" aria-label="Remove selected photo" class="w-5 h-5 rounded-full hover:bg-slate-100 text-slate-500 hover:text-rose-600 inline-flex items-center justify-center text-xs font-bold cursor-pointer">&times;</button>
            </div>
            <button id="scanPhotoBtn" type="button" class="h-10 px-4 rounded-xl bg-white hover:bg-indigo-50 border border-[#E2E8F0] hover:border-[#4F46E5]/50 text-[#0F172A] hover:text-[#4F46E5] text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition cursor-pointer whitespace-nowrap">&#128247; <span id="scanPhotoLabel">Scan Photo</span></button>
          </div>
        </div>

        <div class="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label for="scFace" class="block text-xs font-semibold text-slate-600 mb-1.5">Face Shape</label>
              <select id="scFace" class="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"><option>Oval</option><option>Round</option><option>Square</option><option>Diamond</option></select>
            </div>
            <div>
              <label for="scSkin" class="block text-xs font-semibold text-slate-600 mb-1.5">Skin Tone</label>
              <select id="scSkin" class="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"><option>Fair</option><option selected>Wheatish</option><option>Dusky</option><option>Deep</option></select>
            </div>
            <div>
              <label for="scBody" class="block text-xs font-semibold text-slate-600 mb-1.5">Body Type</label>
              <select id="scBody" class="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"><option>Slim</option><option selected>Athletic</option><option>Broad</option></select>
            </div>
            <div>
              <label for="scBudget" class="block text-xs font-semibold text-slate-600 mb-1.5">Total Look Budget</label>
              <select id="scBudget" class="w-full h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]"><option value="1499">Under ₹1,499</option><option value="2999" selected>Under ₹2,999</option><option value="5999">Under ₹5,999</option><option value="none">No Limit</option></select>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-3 pt-1">
            <button id="buildLookBtn" type="button" class="h-11 px-6 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition cursor-pointer">Build My Full Look</button>
            <a href="#catalog" class="h-11 px-5 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] text-[#0F172A] text-sm font-semibold inline-flex items-center transition">Browse All Picks</a>
          </div>
        </div>

        <div id="lookOutput" class="hidden mt-6 bg-white border border-indigo-200 rounded-2xl p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] scroll-mt-20"></div>
      </div>
    </section>

    <!-- STOREFRONT FILTERS & GRID -->
    <section id="catalog" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      <div class="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 mb-7 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2"><span class="text-xs font-semibold text-slate-500 mr-1">Style:</span><div id="styleFilters" class="flex flex-wrap gap-2"></div></div>
          <span id="countText" class="text-xs font-semibold text-slate-500 tabular-nums"></span>
        </div>
        <div class="border-t border-[#E2E8F0]"></div>
        <div class="flex flex-wrap items-center gap-2"><span class="text-xs font-semibold text-slate-500 mr-1">Item Slot:</span><div id="slotFilters" class="flex flex-wrap gap-2"></div></div>
      </div>
      <div id="productGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"></div>
      <div id="emptyState" class="hidden py-16 text-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-slate-500 text-sm">No matching products found. Try clearing your filters.</div>
    </section>
  </main>

  <!-- STEP-BY-STEP STYLE PICKER MODAL (opens immediately after photo selection) -->
  <div id="stylePickerModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
    <div class="w-full max-w-xl bg-white border border-[#E2E8F0] rounded-3xl shadow-2xl overflow-hidden">
      <div class="flex items-center justify-between px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div class="flex items-center gap-3 min-w-0">
          <img id="modalPhotoPreview" alt="Your photo preview" class="w-11 h-11 rounded-xl object-cover border border-indigo-200 shrink-0" />
          <div class="min-w-0">
            <p class="text-[11px] font-semibold text-emerald-700">&#128274; In memory only &middot; never saved</p>
            <h2 class="font-display text-base sm:text-lg font-bold text-[#0F172A] truncate">What kind of look do you want to create?</h2>
          </div>
        </div>
        <button id="closeStylePickerBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer shrink-0">Close</button>
      </div>
      <div class="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button type="button" data-pick-style="Traditional" class="text-left p-4 rounded-2xl bg-[#F8FAFC] hover:bg-white border-2 border-[#E2E8F0] hover:border-[#4F46E5] transition cursor-pointer">
          <p class="font-display font-bold text-sm text-[#0F172A]">Traditional / Wedding</p>
          <p class="text-xs text-slate-500 mt-0.5">Festive kurtas, ethnic &amp; occasion wear</p>
        </button>
        <button type="button" data-pick-style="Formal" class="text-left p-4 rounded-2xl bg-[#F8FAFC] hover:bg-white border-2 border-[#E2E8F0] hover:border-[#4F46E5] transition cursor-pointer">
          <p class="font-display font-bold text-sm text-[#0F172A]">Formal &amp; Classy</p>
          <p class="text-xs text-slate-500 mt-0.5">Crisp shirts, blazers &amp; tailored fits</p>
        </button>
        <button type="button" data-pick-style="Casual" class="text-left p-4 rounded-2xl bg-[#F8FAFC] hover:bg-white border-2 border-[#E2E8F0] hover:border-[#4F46E5] transition cursor-pointer">
          <p class="font-display font-bold text-sm text-[#0F172A]">Casual &amp; Streetwear</p>
          <p class="text-xs text-slate-500 mt-0.5">Relaxed layers, denim &amp; daily sneakers</p>
        </button>
        <button type="button" data-pick-style="Party" class="text-left p-4 rounded-2xl bg-[#F8FAFC] hover:bg-white border-2 border-[#E2E8F0] hover:border-[#4F46E5] transition cursor-pointer">
          <p class="font-display font-bold text-sm text-[#0F172A]">Party / Date Night</p>
          <p class="text-xs text-slate-500 mt-0.5">Sharp evening looks &amp; statement picks</p>
        </button>
      </div>
    </div>
  </div>

  <!-- SAVED WISHLIST MODAL -->
  <div id="wishlistModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
    <div class="w-full max-w-xl max-h-[85vh] overflow-y-auto bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-2xl">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-display font-bold text-lg text-[#0F172A]">Saved Looks</h2>
        <button id="closeWishlistBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer">Close</button>
      </div>
      <div id="wishlistBody" class="space-y-3"></div>
    </div>
  </div>

  <!-- ADMIN PIN MODAL -->
  <div id="pinModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
    <div class="w-full max-w-xs bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden">
      <div class="flex items-center justify-between px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <h2 class="font-display text-sm font-bold text-[#0F172A]">&#128274; Admin Access</h2>
        <button id="closePinBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer">Close</button>
      </div>
      <form id="pinForm" class="p-5 space-y-4">
        <div>
          <label for="pinInput" class="block text-xs font-semibold text-slate-600 mb-1.5">Enter Secret PIN</label>
          <input id="pinInput" type="password" inputmode="numeric" autocomplete="off" required placeholder="&bull;&bull;&bull;&bull;" class="w-full h-11 px-3 text-center text-lg font-mono tracking-[0.4em] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]" />
        </div>
        <p id="pinError" class="hidden text-xs font-medium text-rose-600 text-center">Incorrect Admin PIN.</p>
        <button type="submit" class="w-full h-10 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition cursor-pointer">Unlock Dashboard</button>
      </form>
    </div>
  </div>

  <!-- ADMIN DASHBOARD MODAL -->
  <div id="adminModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
    <div class="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-2xl space-y-5">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="font-display font-bold text-lg text-[#0F172A]">Admin Dashboard</h2>
          <p class="text-[11px] text-slate-500">Unlocked via Admin PIN &middot; Manage items in Supabase</p>
        </div>
        <button id="closeAdminBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer">Close</button>
      </div>
      <form id="addForm" class="space-y-3">
        <input id="fTitle" required placeholder="Product Title *" class="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]" />
        <input id="fImg" type="url" required placeholder="Image URL (https://...) *" class="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]" />
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input id="fPrice" type="number" min="1" step="1" required placeholder="Price ₹ *" class="h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]" />
          <select id="fStyle" class="h-10 px-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-medium text-[#0F172A]"><option>Traditional</option><option>Formal</option><option selected>Casual</option><option>Party</option></select>
          <select id="fSlot" class="h-10 px-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs font-medium text-[#0F172A]"><option selected>Topwear</option><option>Bottomwear</option><option>Watch</option><option>Shoes</option><option>Accessories</option></select>
        </div>
        <input id="fLink" type="url" required placeholder="Affiliate Link URL (https://...) *" class="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]" />
        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span class="text-xs text-slate-500">Code auto-generated (#101+) &middot; Default platform: Amazon</span>
          <button type="submit" class="h-10 px-5 rounded-xl bg-[#F97316] hover:bg-orange-600 text-white text-sm font-semibold shadow-sm transition cursor-pointer">Publish Item</button>
        </div>
      </form>
      <div id="manageList" class="space-y-2 pt-4 border-t border-[#E2E8F0]"></div>
    </div>
  </div>

  <footer class="bg-[#F8FAFC] border-t border-[#E2E8F0] mt-auto py-8">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-xs text-slate-500 space-y-2">
      <p><strong class="text-[#0F172A]">Affiliate Disclosure:</strong> Some links on this site are affiliate links. We may earn a commission on qualifying purchases at no extra cost to you.</p>
      <p>&copy; <span id="yr"></span> <span class="font-extrabold uppercase tracking-wider text-[#0F172A]">FITAURA</span>. All rights reserved.</p>
    </div>
  </footer>

  <div id="toastStack" class="fixed bottom-5 right-5 z-[60] space-y-2"></div>

  <script>
    // Your Supabase Credentials
    const SUPABASE_URL = '${SUPABASE_URL}';
    const SUPABASE_ANON_KEY = '${SUPABASE_ANON_KEY}';

    // Secret PIN to unlock the Admin Dashboard UI (change anytime).
    const ADMIN_PIN = '${ADMIN_PIN}';

    // Optional server endpoint for live Gemini Vision photo analysis (never place private API keys in browser JS).
    const STYLE_API_ENDPOINT = '/api/analyze-style';

    const SAVED_KEY = 'lootvault_saved_looks';
    const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const STYLES = ['All', 'Traditional', 'Formal', 'Casual', 'Party'];
    const SLOTS = ['All Items', 'Topwear', 'Bottomwear', 'Watch', 'Shoes', 'Accessories'];
    const OUTFIT_SLOTS = ['Topwear', 'Bottomwear', 'Watch', 'Shoes', 'Accessories'];

    let products = [];
    let wishlistIds = new Set();
    try {
      const savedRaw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      if (Array.isArray(savedRaw)) wishlistIds = new Set(savedRaw.map(Number).filter(Number.isFinite));
    } catch {}
    let activeStyle = 'All';
    let activeSlot = 'All Items';
    let selectedStyle = 'Casual';
    let searchQuery = '';
    let photoBase64 = '';
    let photoMime = '';
    let photoObjectUrl = '';
    let photoReadPromise = null;

    const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
    const safeUrl = (u) => { try { const p = new URL(String(u||'').trim()); return (p.protocol==='https:'||p.protocol==='http:') ? p.toString() : '#'; } catch { return '#'; } };
    const inr = (n) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n)||0);
    const pct = (d,o) => (!o || o <= d || d <= 0) ? 0 : Math.round(((o-d)/o)*100);
    const toast = (m, isErr) => {
      const el = document.createElement('div');
      el.className = 'px-4 py-2.5 rounded-xl bg-white border ' + (isErr?'border-rose-200 text-rose-700':'border-emerald-200 text-emerald-700') + ' text-xs font-semibold shadow-lg';
      el.textContent = m;
      document.getElementById('toastStack').appendChild(el);
      setTimeout(() => el.remove(), 3200);
    };

    function updateSavedCount() {
      const count = products.filter(p => wishlistIds.has(Number(p.id))).length;
      document.getElementById('savedCount').textContent = count;
    }

    async function fetchProducts() {
      const { data, error } = await db.from('products').select('*').order('created_at', { ascending: false });
      if (error) { toast('Load error: ' + error.message, true); return; }
      products = Array.isArray(data) ? data : [];
      updateSavedCount();
      renderProducts();
      renderManage();
    }

    function toggleWishlist(pid) {
      if (wishlistIds.has(pid)) {
        wishlistIds.delete(pid);
        toast('Removed from Saved Looks.');
      } else {
        wishlistIds.add(pid);
        toast('Saved to your wishlist!');
      }
      try { localStorage.setItem(SAVED_KEY, JSON.stringify([...wishlistIds])); } catch {}
      updateSavedCount();
      renderProducts();
    }

    function renderFilters() {
      const sf = document.getElementById('styleFilters');
      sf.innerHTML = STYLES.map(s => '<button type="button" data-s="'+esc(s)+'" class="h-8 px-3.5 rounded-full border text-xs font-semibold transition cursor-pointer '+(s===activeStyle?'bg-[#4F46E5] text-white border-[#4F46E5] shadow-sm':'bg-white text-slate-600 border-[#E2E8F0] hover:border-indigo-300 hover:text-[#4F46E5]')+'">'+esc(s)+'</button>').join('');
      sf.querySelectorAll('button').forEach(b => b.onclick = () => { activeStyle = b.dataset.s; renderFilters(); renderProducts(); });

      const slf = document.getElementById('slotFilters');
      slf.innerHTML = SLOTS.map(s => '<button type="button" data-sl="'+esc(s)+'" class="h-8 px-3.5 rounded-full border text-xs font-semibold transition cursor-pointer '+(s===activeSlot?'bg-[#F97316] text-white border-[#F97316] shadow-sm':'bg-white text-slate-600 border-[#E2E8F0] hover:border-orange-300 hover:text-[#F97316]')+'">'+esc(s)+'</button>').join('');
      slf.querySelectorAll('button').forEach(b => b.onclick = () => { activeSlot = b.dataset.sl; renderFilters(); renderProducts(); });
    }

    function renderProducts() {
      const q = searchQuery.trim().toLowerCase().replace(/^#+/, '');
      const list = products.filter(p => {
        const okStyle = activeStyle === 'All' || (p.style_type || p.category) === activeStyle;
        const okSlot = activeSlot === 'All Items' || p.item_slot === activeSlot;
        const okQ = !q || String(p.code||'').toLowerCase().includes(q) || String(p.title||'').toLowerCase().includes(q) || String(p.platform||'').toLowerCase().includes(q);
        return okStyle && okSlot && okQ;
      });
      document.getElementById('countText').textContent = list.length + (list.length === 1 ? ' item' : ' items');
      const grid = document.getElementById('productGrid');
      const empty = document.getElementById('emptyState');
      if (list.length === 0) { grid.innerHTML = ''; empty.classList.remove('hidden'); return; }
      empty.classList.add('hidden');
      grid.innerHTML = list.map(p => {
        const off = pct(p.price, p.original_price);
        const saved = wishlistIds.has(Number(p.id));
        return '<article class="group flex flex-col bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)] hover:border-slate-300 transition">' +
          '<div class="relative aspect-[4/3] bg-[#F8FAFC] overflow-hidden">' +
            '<img src="'+esc(safeUrl(p.image_url))+'" alt="'+esc(p.title)+'" referrerpolicy="no-referrer" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />' +
            '<span class="absolute top-3 left-3 px-2 py-1 rounded-lg bg-[#0F172A]/90 text-white font-mono text-[11px] font-semibold">'+esc(p.code)+'</span>' +
            '<div class="absolute top-3 right-3 flex gap-1.5">' +
              (off>0?'<span class="px-2 py-1 rounded-lg bg-[#F97316] text-white text-[11px] font-bold shadow-sm">'+off+'% OFF</span>':'') +
              '<button type="button" aria-label="Save look" data-wish="'+esc(p.id)+'" class="w-7 h-7 rounded-lg border text-xs shadow-sm transition cursor-pointer '+(saved?'bg-[#4F46E5] border-[#4F46E5] text-white':'bg-white/95 border-[#E2E8F0] text-slate-600 hover:text-[#4F46E5]')+'">'+(saved?'&#9829;':'&#9825;')+'</button>' +
            '</div>' +
          '</div>' +
          '<div class="p-4 flex flex-col flex-1">' +
            '<p class="text-[11px] font-medium text-slate-500 mb-1.5">'+esc(p.platform)+' &middot; '+esc(p.style_type||p.category||'')+' &middot; '+esc(p.item_slot||'')+'</p>' +
            '<h3 class="font-display font-semibold text-sm text-[#0F172A] line-clamp-2 mb-2.5">'+esc(p.title)+'</h3>' +
            (p.highlight?'<p class="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-medium truncate mb-3">&check; '+esc(p.highlight)+'</p>':'') +
            '<div class="mt-auto">' +
              '<div class="flex items-baseline gap-2 mb-3"><span class="font-display text-lg font-bold text-[#0F172A] tabular-nums">'+esc(inr(p.price))+'</span>'+(Number(p.original_price)>Number(p.price)?'<span class="text-xs text-slate-400 line-through tabular-nums">'+esc(inr(p.original_price))+'</span>':'')+'</div>' +
              '<a href="'+esc(safeUrl(p.affiliate_link))+'" target="_blank" rel="nofollow sponsored noreferrer" class="w-full h-9 inline-flex items-center justify-center rounded-xl bg-[#F97316] hover:bg-orange-600 text-white text-xs font-semibold shadow-sm transition">Buy Now &rarr;</a>' +
            '</div>' +
          '</div></article>';
      }).join('');
      grid.querySelectorAll('[data-wish]').forEach(b => b.onclick = () => toggleWishlist(Number(b.dataset.wish)));
    }

    function renderManage() {
      const wrap = document.getElementById('manageList');
      if (!products.length) {
        wrap.innerHTML = '<p class="text-xs text-slate-500">No items published yet.</p>';
        return;
      }
      wrap.innerHTML = products.map(p =>
        '<div class="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">' +
          '<div class="min-w-0 text-xs truncate"><span class="font-mono text-[#4F46E5] font-semibold mr-1.5">'+esc(p.code)+'</span><span class="text-[#0F172A] font-medium">'+esc(p.title)+'</span></div>' +
          '<button type="button" data-del="'+esc(p.id)+'" class="h-7 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-semibold cursor-pointer shrink-0">Delete</button>' +
        '</div>'
      ).join('');
      wrap.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
        const { error } = await db.from('products').delete().eq('id', Number(b.dataset.del));
        if (error) toast(error.message, true); else { toast('Item deleted.'); fetchProducts(); }
      });
    }

    function clearPhoto() {
      photoBase64 = '';
      photoMime = '';
      photoReadPromise = null;
      if (photoObjectUrl) { URL.revokeObjectURL(photoObjectUrl); photoObjectUrl = ''; }
      document.getElementById('photoPreview').src = '';
      document.getElementById('modalPhotoPreview').src = '';
      document.getElementById('photoPreviewWrap').classList.add('hidden');
      document.getElementById('stylePickerModal').classList.add('hidden');
      document.getElementById('scanPhotoLabel').textContent = 'Scan Photo';
      document.getElementById('photoInput').value = '';
    }

    // Trigger hidden file input from compact header button
    document.getElementById('scanPhotoBtn').addEventListener('click', () => {
      document.getElementById('photoInput').click();
    });

    // Clicking preview badge reopens style picker without re-uploading
    document.getElementById('photoPreview').addEventListener('click', () => {
      if (photoObjectUrl) document.getElementById('stylePickerModal').classList.remove('hidden');
    });

    // Photo input (in-memory only) — immediately opens style picker modal
    document.getElementById('photoInput').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
      photoMime = f.type;
      photoObjectUrl = URL.createObjectURL(f);
      document.getElementById('photoPreview').src = photoObjectUrl;
      document.getElementById('modalPhotoPreview').src = photoObjectUrl;
      document.getElementById('photoPreviewWrap').classList.remove('hidden');
      document.getElementById('scanPhotoLabel').textContent = 'Change Photo';
      document.getElementById('stylePickerModal').classList.remove('hidden');
      photoReadPromise = new Promise((resolve) => {
        const r = new FileReader();
        r.onload = () => { photoBase64 = String(r.result).split(',')[1] || ''; resolve(); };
        r.onerror = () => resolve();
        r.readAsDataURL(f);
      });
    });
    document.getElementById('clearPhotoBtn').addEventListener('click', clearPhoto);
    document.getElementById('closeStylePickerBtn').addEventListener('click', () => {
      document.getElementById('stylePickerModal').classList.add('hidden');
    });

    async function runLookAnalysis(styleType) {
      selectedStyle = styleType;
      const btn = document.getElementById('buildLookBtn');
      const origLabel = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Analyzing...';

      if (photoReadPromise) await photoReadPromise;

      const faceShape = document.getElementById('scFace').value;
      const skinTone = document.getElementById('scSkin').value;
      const bodyType = document.getElementById('scBody').value;
      const bVal = document.getElementById('scBudget').value;
      const maxBudget = bVal === 'none' ? null : Number(bVal);

      let result = null;
      if (photoBase64 && STYLE_API_ENDPOINT) {
        try {
          const res = await fetch(STYLE_API_ENDPOINT, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageBase64: photoBase64, mimeType: photoMime, faceShape, skinTone, bodyType, styleType, budgetLabel: bVal })
          });
          const data = await res.json();
          if (res.ok && data.result) result = data.result;
        } catch {}
        clearPhoto();
      }

      if (!result) {
        const tones = { Fair: ['Navy','Emerald','Charcoal'], Wheatish: ['Olive','Royal Blue','Off-White'], Dusky: ['Mustard','White','Cobalt'], Deep: ['Ivory','Wine Red','Sage'] };
        result = {
          faceShape, skinTone, bodyType,
          overallVibe: 'Balanced ' + styleType.toLowerCase() + ' look matched cleanly to your profile.',
          recommendedColors: tones[skinTone] || tones.Wheatish,
          hairAndBeardTip: 'Keep proportions clean and balanced for a ' + faceShape + ' face shape.',
          fitTip: 'Choose crisp ' + bodyType.toLowerCase() + '-flattering silhouettes.'
        };
      }

      let spent = 0;
      const cards = OUTFIT_SLOTS.map(slot => {
        const pool = products.filter(p => p.item_slot === slot);
        const match = pool.find(p => (maxBudget===null || Number(p.price) <= maxBudget - spent) && ((p.style_type||p.category)===styleType)) || pool.find(p => maxBudget===null || Number(p.price) <= maxBudget - spent);
        if (match) spent += Number(match.price) || 0;
        return '<div class="flex flex-col bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3">' +
          '<p class="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5] mb-2">'+esc(slot)+'</p>' +
          (match
            ? '<img src="'+esc(safeUrl(match.image_url))+'" alt="'+esc(match.title)+'" referrerpolicy="no-referrer" class="w-full aspect-square object-cover rounded-lg border border-[#E2E8F0] mb-2 bg-white" />' +
              '<p class="text-xs font-semibold text-[#0F172A] line-clamp-2 mb-1">'+esc(match.title)+'</p>' +
              '<p class="font-display font-bold text-sm text-[#0F172A] tabular-nums mt-auto mb-2">'+esc(inr(match.price))+'</p>' +
              '<a href="'+esc(safeUrl(match.affiliate_link))+'" target="_blank" rel="nofollow sponsored noreferrer" class="w-full h-8 inline-flex items-center justify-center rounded-lg bg-[#F97316] hover:bg-orange-600 text-white text-xs font-semibold transition">Buy Now</a>'
            : '<p class="text-xs text-slate-400 my-auto py-6 text-center">No item in budget yet.</p>') +
        '</div>';
      }).join('');

      const colorBadges = (result.recommendedColors || []).map(c => '<span class="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-[#4F46E5] text-xs font-semibold">'+esc(c)+'</span>').join('');

      const out = document.getElementById('lookOutput');
      out.classList.remove('hidden');
      out.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-2 mb-2">' +
          '<p class="text-xs text-[#4F46E5] font-semibold">'+esc(result.faceShape)+' Face &middot; '+esc(result.skinTone)+' Tone &middot; '+esc(result.bodyType)+' Fit</p>' +
          '<div class="flex flex-wrap gap-1.5">'+colorBadges+'</div>' +
        '</div>' +
        '<h2 class="font-display text-xl font-bold text-[#0F172A] mb-2">Your Custom '+esc(styleType)+' Look ('+esc(inr(spent))+')</h2>' +
        '<p class="text-xs text-slate-600 mb-5">'+esc(result.hairAndBeardTip)+' &middot; '+esc(result.fitTip)+'</p>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">'+cards+'</div>';

      btn.disabled = false;
      btn.textContent = origLabel;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    document.querySelectorAll('[data-pick-style]').forEach(card => {
      card.addEventListener('click', () => {
        document.getElementById('stylePickerModal').classList.add('hidden');
        runLookAnalysis(card.dataset.pickStyle);
      });
    });

    document.getElementById('buildLookBtn').addEventListener('click', () => {
      if (photoObjectUrl) document.getElementById('stylePickerModal').classList.remove('hidden');
      else runLookAnalysis(selectedStyle);
    });

    // Saved Looks Modal
    document.getElementById('savedBtn').onclick = () => {
      const items = products.filter(p => wishlistIds.has(Number(p.id)));
      document.getElementById('wishlistBody').innerHTML = items.length ? items.map(p =>
        '<div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">' +
          '<div class="min-w-0"><p class="text-[11px] font-mono font-semibold text-[#4F46E5]">'+esc(p.code)+'</p><p class="text-sm font-medium text-[#0F172A] truncate">'+esc(p.title)+'</p></div>' +
          '<a href="'+esc(safeUrl(p.affiliate_link))+'" target="_blank" rel="nofollow sponsored noreferrer" class="h-8 px-3.5 rounded-lg bg-[#F97316] hover:bg-orange-600 text-white text-xs font-semibold inline-flex items-center shrink-0">Buy Now</a>' +
        '</div>'
      ).join('') : '<p class="text-sm text-slate-500 py-4 text-center">No saved looks yet.</p>';
      document.getElementById('wishlistModal').classList.remove('hidden');
    };
    document.getElementById('closeWishlistBtn').onclick = () => document.getElementById('wishlistModal').classList.add('hidden');

    // PIN-Locked Admin Dashboard
    document.getElementById('adminLockBtn').onclick = () => {
      document.getElementById('pinError').classList.add('hidden');
      document.getElementById('pinInput').value = '';
      document.getElementById('pinModal').classList.remove('hidden');
      setTimeout(() => document.getElementById('pinInput').focus(), 50);
    };
    document.getElementById('closePinBtn').onclick = () => document.getElementById('pinModal').classList.add('hidden');
    document.getElementById('pinForm').onsubmit = (e) => {
      e.preventDefault();
      if (document.getElementById('pinInput').value.trim() === ADMIN_PIN) {
        document.getElementById('pinModal').classList.add('hidden');
        document.getElementById('adminModal').classList.remove('hidden');
        toast('Admin Dashboard unlocked.');
      } else {
        document.getElementById('pinError').classList.remove('hidden');
        document.getElementById('pinInput').value = '';
        document.getElementById('pinInput').focus();
      }
    };

    function getNextCode() {
      let maxNum = 100;
      products.forEach(p => {
        const m = String(p.code || '').match(/\\d+/);
        if (m) maxNum = Math.max(maxNum, Number(m[0]));
      });
      return '#' + (maxNum + 1);
    }

    document.getElementById('closeAdminBtn').onclick = () => document.getElementById('adminModal').classList.add('hidden');
    document.getElementById('addForm').onsubmit = async (e) => {
      e.preventDefault();
      const dealPrice = Math.round(Number(document.getElementById('fPrice').value));
      const payload = {
        code: getNextCode(),
        title: document.getElementById('fTitle').value.trim(),
        image_url: safeUrl(document.getElementById('fImg').value),
        price: dealPrice,
        original_price: dealPrice,
        category: document.getElementById('fStyle').value,
        style_type: document.getElementById('fStyle').value,
        item_slot: document.getElementById('fSlot').value,
        body_fit: 'All',
        platform: 'Amazon',
        highlight: '',
        affiliate_link: safeUrl(document.getElementById('fLink').value)
      };
      const { error } = await db.from('products').insert([payload]);
      if (error) toast(error.message, true); else { toast('Item ' + payload.code + ' published!'); e.target.reset(); fetchProducts(); }
    };

    const s1 = document.getElementById('searchInput');
    const s2 = document.getElementById('mobileSearchInput');
    const setQ = (v) => { searchQuery = v; s1.value = v; s2.value = v; renderProducts(); };
    s1.oninput = (e) => setQ(e.target.value);
    s2.oninput = (e) => setQ(e.target.value);
    document.getElementById('yr').textContent = new Date().getFullYear();

    renderFilters();
    fetchProducts();
  </script>
</body>
</html>
`;
}
