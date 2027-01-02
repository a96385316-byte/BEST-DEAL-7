import { ADMIN_PIN, SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/supabase';

/**
 * Generates a standalone single-file index.html for SAKURA Personal Stylist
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
  <meta name="apple-mobile-web-app-title" content="SAKURA" />
  <title>SAKURA — Personal Stylist &amp; Full Look Builder</title>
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
        <span class="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-display font-extrabold shadow-sm">S</span>
        <span class="font-display font-extrabold text-lg uppercase tracking-wider text-[#0F172A]">SAKURA</span>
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
        <div class="max-w-2xl mb-6">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-3">
            <span>100% Private: Photos are analyzed instantly in memory and NEVER saved on any server.</span>
          </div>
          <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-5">AI Full Look Scanner</h1>
          <input id="cameraInput" type="file" accept="image/*" capture="user" class="hidden" />
          <input id="photoInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" />
          <button id="buildLookBtn" type="button" class="h-12 px-9 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white font-display text-sm font-bold tracking-tight shadow-sm transition cursor-pointer">Build Look</button>
        </div>

        <div id="lookOutput" class="hidden mt-6 bg-white border border-indigo-200 rounded-2xl p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] scroll-mt-20"></div>
      </div>
    </section>

    <!-- STOREFRONT CATALOG GRID -->
    <section id="catalog" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
      <div class="flex items-end justify-between gap-4 mb-6">
        <div>
          <h2 class="font-display text-2xl font-bold text-[#0F172A]">Curated Catalog</h2>
          <p id="countText" class="text-sm text-slate-500 mt-1 tabular-nums"></p>
        </div>
      </div>
      <div id="productGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"></div>
      <div id="emptyState" class="hidden py-16 text-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-slate-500 text-sm">No matching products found.</div>
    </section>
  </main>

  <!-- STEP-BY-STEP BUILD LOOK MODAL -->
  <div id="stylePickerModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
    <div class="w-full max-w-lg bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden">
      <!-- Step 1: Photo Only -->
      <div id="modalStepChoice">
        <div class="flex items-center justify-between px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <h2 class="font-display text-base font-bold text-[#0F172A]">Step 1: Photo</h2>
          <button id="closeChoiceBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer shrink-0">Close</button>
        </div>
        <div class="p-6 space-y-3">
          <button id="takePhotoBtn" type="button" class="w-full h-12 px-5 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white font-display text-sm font-bold transition cursor-pointer">Take Photo</button>
          <button id="uploadPhotoOptionBtn" type="button" class="w-full h-12 px-5 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] text-[#0F172A] font-display text-sm font-bold transition cursor-pointer">Upload from Files</button>
          <div class="pt-1 text-center">
            <button id="continueTraitsBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#0F172A] underline underline-offset-2 cursor-pointer">Skip Photo</button>
          </div>
        </div>
      </div>

      <!-- Step 2: Unlocked After Photo or Skip -->
      <div id="modalStepStyle" class="hidden">
        <div class="flex items-center justify-between px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <div class="flex items-center gap-3 min-w-0">
            <img id="modalPhotoPreview" alt="Uploaded photo preview" class="hidden w-9 h-9 rounded-lg object-cover border border-[#E2E8F0] shrink-0" />
            <h2 class="font-display text-base font-bold text-[#0F172A] truncate">Step 2: Your Details</h2>
          </div>
          <button id="closeStylePickerBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer shrink-0">Close</button>
        </div>
        <div class="p-6 space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label for="mFace" class="block text-xs font-semibold text-slate-700 mb-1.5">Face Shape</label>
              <select id="mFace" class="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A]"><option>Oval</option><option>Round</option><option>Square</option><option>Diamond</option></select>
            </div>
            <div>
              <label for="mSkin" class="block text-xs font-semibold text-slate-700 mb-1.5">Skin Tone</label>
              <select id="mSkin" class="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A]"><option>Fair</option><option selected>Wheatish</option><option>Dusky</option><option>Deep</option></select>
            </div>
            <div>
              <label for="mBody" class="block text-xs font-semibold text-slate-700 mb-1.5">Body Type</label>
              <select id="mBody" class="w-full h-10 px-3 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A]"><option>Slim</option><option selected>Athletic</option><option>Broad</option></select>
            </div>
          </div>
          <div>
            <span class="block text-xs font-semibold text-slate-700 mb-2">Occasion / Style</span>
            <div class="grid grid-cols-2 gap-2.5">
              <button type="button" data-pick-style="Traditional" class="h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition cursor-pointer bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]">Traditional</button>
              <button type="button" data-pick-style="Formal" class="h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition cursor-pointer bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]">Formal</button>
              <button type="button" data-pick-style="Casual" class="h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition cursor-pointer bg-indigo-50 text-[#4F46E5] border-[#4F46E5]">Casual</button>
              <button type="button" data-pick-style="Party" class="h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition cursor-pointer bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]">Party</button>
            </div>
          </div>
          <div>
            <span class="block text-xs font-semibold text-slate-700 mb-2">Total Look Budget</span>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button type="button" data-pick-budget="1499" class="h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]">Under ₹1,499</button>
              <button type="button" data-pick-budget="2999" class="h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap bg-[#F97316] text-white border-[#F97316]">Under ₹2,999</button>
              <button type="button" data-pick-budget="5999" class="h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]">Under ₹5,999</button>
              <button type="button" data-pick-budget="none" class="h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]">No Limit</button>
            </div>
          </div>
          <div class="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
            <button id="backToChoiceBtn" type="button" class="h-10 px-3 text-xs font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer">Back</button>
            <button id="seeResultsBtn" type="button" class="h-10 px-6 rounded-xl bg-[#4F46E5] hover:bg-indigo-700 text-white font-display text-xs font-bold transition cursor-pointer">Show My Outfit</button>
          </div>
        </div>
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
        <h2 class="font-display text-sm font-bold text-[#0F172A]">Admin Access</h2>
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
      <form id="addForm" class="space-y-3.5">
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <div>
            <label for="fCode" class="block text-xs font-semibold text-slate-600 mb-1">Reel Code</label>
            <input id="fCode" type="text" readonly class="w-full h-10 px-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-sm font-mono font-semibold text-[#4F46E5] cursor-default" />
          </div>
          <div class="sm:col-span-3">
            <label for="fTitle" class="block text-xs font-semibold text-slate-600 mb-1">Product Title *</label>
            <input id="fTitle" required placeholder="e.g., White Chunky Sneakers" class="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]" />
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label for="fPrice" class="block text-xs font-semibold text-slate-600 mb-1">Price in ₹ *</label>
            <input id="fPrice" type="number" min="1" step="1" required placeholder="899" class="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]" />
          </div>
          <div class="sm:col-span-2">
            <label for="fLink" class="block text-xs font-semibold text-slate-600 mb-1">Affiliate Link *</label>
            <input id="fLink" type="url" required placeholder="https://www.amazon.in/..." class="w-full h-10 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]" />
            <p class="text-[11px] text-slate-500 mt-1">Amazon links auto-append <code class="font-mono">?tag=lootvaultai-21</code> if missing.</p>
          </div>
        </div>
        <div class="space-y-2 pt-1">
          <p class="text-xs font-semibold text-slate-600">Photo URLs (Photo 1 Main saved to image_url, rest to extra_images)</p>
          <div id="photoInputsWrap" class="space-y-2"></div>
          <button id="addPhotoFieldBtn" type="button" class="h-8 px-3 rounded-lg bg-[#F8FAFC] hover:bg-indigo-50 border border-[#E2E8F0] text-xs font-semibold text-[#4F46E5] cursor-pointer">+ Add Another Photo</button>
        </div>
        <div class="flex justify-end pt-2 border-t border-[#E2E8F0]">
          <button type="submit" class="h-10 px-6 rounded-xl bg-[#F97316] hover:bg-orange-600 text-white text-sm font-semibold shadow-sm transition cursor-pointer">Publish Product</button>
        </div>
      </form>
      <div id="manageList" class="space-y-2 pt-4 border-t border-[#E2E8F0]"></div>
    </div>
  </div>

  <!-- QUICK VIEW GALLERY MODAL -->
  <div id="galleryModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm">
    <div class="w-full max-w-3xl max-h-[90vh] bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
      <div class="md:w-3/5 bg-[#F8FAFC] flex flex-col border-b md:border-b-0 md:border-r border-[#E2E8F0]">
        <div class="relative aspect-[4/3] md:aspect-square flex items-center justify-center overflow-hidden">
          <img id="gmMainImg" alt="" referrerpolicy="no-referrer" class="w-full h-full object-contain" />
          <span id="gmCode" class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0F172A] text-white font-mono text-[11px] font-semibold"></span>
          <button id="gmPrevBtn" type="button" aria-label="Previous photo" class="hidden absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-[#E2E8F0] text-[#0F172A] font-bold shadow-sm cursor-pointer">&lsaquo;</button>
          <button id="gmNextBtn" type="button" aria-label="Next photo" class="hidden absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-[#E2E8F0] text-[#0F172A] font-bold shadow-sm cursor-pointer">&rsaquo;</button>
          <span id="gmCounter" class="hidden absolute bottom-3 right-3 px-2 py-0.5 rounded-full bg-[#0F172A]/80 text-white text-[11px] font-semibold tabular-nums"></span>
        </div>
        <div id="gmThumbs" class="hidden p-3 flex items-center gap-2 overflow-x-auto bg-white border-t border-[#E2E8F0]"></div>
      </div>
      <div class="md:w-2/5 p-6 flex flex-col overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <span id="gmPlatform" class="px-2.5 py-0.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold text-slate-700"></span>
          <button id="closeGalleryBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#0F172A] cursor-pointer">Close</button>
        </div>
        <h2 id="gmTitle" class="font-display font-bold text-lg text-[#0F172A] leading-snug mb-3"></h2>
        <p id="gmPrice" class="font-display text-2xl font-extrabold text-[#0F172A] tabular-nums mb-5"></p>
        <div class="mt-auto">
          <a id="gmBuyLink" href="#" target="_blank" rel="nofollow sponsored noreferrer" class="w-full h-11 inline-flex items-center justify-center rounded-xl bg-[#F97316] hover:bg-orange-600 text-white text-sm font-semibold shadow-sm transition">Buy Now &rarr;</a>
        </div>
      </div>
    </div>
  </div>

  <footer class="bg-[#F8FAFC] border-t border-[#E2E8F0] mt-auto py-8">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-xs text-slate-500 space-y-2">
      <p><strong class="text-[#0F172A]">Affiliate Disclosure:</strong> Some links on this site are affiliate links. We may earn a commission on qualifying purchases at no extra cost to you.</p>
      <p>&copy; <span id="yr"></span> <span class="font-extrabold uppercase tracking-wider text-[#0F172A]">SAKURA</span>. All rights reserved.</p>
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
    let selectedBudget = '2999';
    let searchQuery = '';
    let photoBase64 = '';
    let photoMime = '';
    let photoObjectUrl = '';
    let photoReadPromise = null;

    const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
    const safeUrl = (u) => { try { const p = new URL(String(u||'').trim()); return (p.protocol==='https:'||p.protocol==='http:') ? p.toString() : '#'; } catch { return '#'; } };
    const AMAZON_TAG = 'lootvaultai-21';
    const appendAmazonTag = (u) => {
      const s = safeUrl(u);
      if (s === '#') return '#';
      try {
        const p = new URL(s);
        if (/(^|\\.)amazon\\./.test(p.hostname.toLowerCase()) && !p.searchParams.has('tag')) p.searchParams.set('tag', AMAZON_TAG);
        return p.toString();
      } catch { return s; }
    };
    const detectPlatform = (u) => {
      try {
        const h = new URL(u).hostname.toLowerCase();
        if (h.includes('myntra')) return 'Myntra';
        if (h.includes('flipkart')) return 'Flipkart';
        if (h.includes('meesho')) return 'Meesho';
        return 'Amazon';
      } catch { return 'Amazon'; }
    };
    const getProductImages = (p) => {
      const seen = new Set();
      const out = [];
      const push = (raw) => {
        if (typeof raw !== 'string') return;
        const v = safeUrl(raw);
        if (v !== '#' && !seen.has(v)) { seen.add(v); out.push(v); }
      };
      push(p.image_url);
      if (Array.isArray(p.extra_images)) p.extra_images.forEach(push);
      return out;
    };
    const cardSlideIdx = new Map();
    let galleryImgs = [];
    let galleryIdx = 0;
    let extraPhotoFieldCount = 5;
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

    function renderFilters() {}

    function renderPhotoInputs() {
      const wrap = document.getElementById('photoInputsWrap');
      const existing = [...wrap.querySelectorAll('input')].map(el => el.value);
      let html = '';
      for (let i = 0; i < extraPhotoFieldCount; i++) {
        const label = i === 0 ? 'Photo 1 (Main) *' : 'Photo ' + (i + 1);
        html += '<div class="flex items-center gap-2">' +
          '<span class="w-24 text-xs font-semibold text-slate-600 shrink-0">'+esc(label)+'</span>' +
          '<input data-photo-idx="'+i+'" type="url" '+(i===0?'required ':'')+'value="'+esc(existing[i]||'')+'" placeholder="https://example.com/photo.jpg" class="flex-1 h-9 px-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#4F46E5]" />' +
        '</div>';
      }
      wrap.innerHTML = html;
    }

    function openGallery(pid, startIdx) {
      const p = products.find(x => Number(x.id) === pid);
      if (!p) return;
      galleryImgs = getProductImages(p);
      galleryIdx = startIdx || 0;
      document.getElementById('gmCode').textContent = p.code || '';
      document.getElementById('gmPlatform').textContent = p.platform || 'Amazon';
      document.getElementById('gmTitle').textContent = p.title || '';
      document.getElementById('gmPrice').textContent = inr(p.price);
      document.getElementById('gmBuyLink').href = safeUrl(p.affiliate_link);
      updateGallerySlide();
      document.getElementById('galleryModal').classList.remove('hidden');
    }

    function updateGallerySlide() {
      const img = document.getElementById('gmMainImg');
      img.src = galleryImgs[galleryIdx] || '';
      const hasMulti = galleryImgs.length > 1;
      document.getElementById('gmPrevBtn').classList.toggle('hidden', !hasMulti);
      document.getElementById('gmNextBtn').classList.toggle('hidden', !hasMulti);
      const cnt = document.getElementById('gmCounter');
      cnt.classList.toggle('hidden', !hasMulti);
      cnt.textContent = (galleryIdx + 1) + ' / ' + galleryImgs.length;
      const thumbs = document.getElementById('gmThumbs');
      thumbs.classList.toggle('hidden', !hasMulti);
      thumbs.innerHTML = galleryImgs.map((u, idx) =>
        '<button type="button" data-gthumb="'+idx+'" class="w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer '+(idx===galleryIdx?'border-[#4F46E5]':'border-[#E2E8F0] opacity-70')+'">' +
          '<img src="'+esc(u)+'" alt="" referrerpolicy="no-referrer" class="w-full h-full object-cover" />' +
        '</button>'
      ).join('');
      thumbs.querySelectorAll('[data-gthumb]').forEach(b => b.onclick = () => { galleryIdx = Number(b.dataset.gthumb); updateGallerySlide(); });
    }

    document.getElementById('gmPrevBtn').onclick = () => { if (galleryImgs.length > 1) { galleryIdx = (galleryIdx - 1 + galleryImgs.length) % galleryImgs.length; updateGallerySlide(); } };
    document.getElementById('gmNextBtn').onclick = () => { if (galleryImgs.length > 1) { galleryIdx = (galleryIdx + 1) % galleryImgs.length; updateGallerySlide(); } };
    document.getElementById('closeGalleryBtn').onclick = () => document.getElementById('galleryModal').classList.add('hidden');
    document.getElementById('addPhotoFieldBtn').onclick = () => { extraPhotoFieldCount++; renderPhotoInputs(); };

    function renderProducts() {
      const q = searchQuery.trim().toLowerCase().replace(/^#+/, '');
      const list = products.filter(p => {
        return !q || String(p.code||'').toLowerCase().includes(q) || String(p.title||'').toLowerCase().includes(q) || String(p.platform||'').toLowerCase().includes(q);
      });
      document.getElementById('countText').textContent = list.length + (list.length === 1 ? ' item' : ' items');
      const grid = document.getElementById('productGrid');
      const empty = document.getElementById('emptyState');
      if (list.length === 0) { grid.innerHTML = ''; empty.classList.remove('hidden'); return; }
      empty.classList.add('hidden');
      grid.innerHTML = list.map(p => {
        const pid = Number(p.id);
        const imgs = getProductImages(p);
        const curIdx = (cardSlideIdx.get(pid) || 0) % Math.max(1, imgs.length);
        const curImg = imgs[curIdx] || safeUrl(p.image_url);
        const off = pct(p.price, p.original_price);
        const saved = wishlistIds.has(pid);
        const multi = imgs.length > 1;
        const dots = multi ? '<div class="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#0F172A]/45">' + imgs.map((_, i) => '<button type="button" data-dot="'+pid+':'+i+'" aria-label="Show photo '+(i+1)+'" class="h-1.5 rounded-full cursor-pointer '+(i===curIdx?'w-4 bg-white':'w-1.5 bg-white/60')+'"></button>').join('') + '</div>' : '';
        return '<article class="group flex flex-col bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)] hover:border-slate-300 transition">' +
          '<div data-open-gallery="'+pid+'" class="relative aspect-[4/3] bg-[#F8FAFC] overflow-hidden cursor-pointer">' +
            '<img src="'+esc(curImg)+'" alt="'+esc(p.title)+'" referrerpolicy="no-referrer" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />' +
            '<span class="absolute top-3 left-3 px-2 py-1 rounded-lg bg-[#0F172A]/90 text-white font-mono text-[11px] font-semibold">'+esc(p.code)+'</span>' +
            '<div class="absolute top-3 right-3 flex gap-1.5">' +
              (off>0?'<span class="px-2 py-1 rounded-lg bg-[#F97316] text-white text-[11px] font-bold shadow-sm">'+off+'% OFF</span>':'') +
              '<button type="button" aria-label="Save look" data-wish="'+esc(p.id)+'" class="w-7 h-7 rounded-lg border text-xs shadow-sm transition cursor-pointer '+(saved?'bg-[#4F46E5] border-[#4F46E5] text-white':'bg-white/95 border-[#E2E8F0] text-slate-600 hover:text-[#4F46E5]')+'">'+(saved?'&#9829;':'&#9825;')+'</button>' +
            '</div>' +
            (multi ? '<button type="button" data-prev="'+pid+'" aria-label="Previous photo" class="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 border border-[#E2E8F0] text-[#0F172A] font-bold shadow-sm cursor-pointer">&lsaquo;</button><button type="button" data-next="'+pid+'" aria-label="Next photo" class="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 border border-[#E2E8F0] text-[#0F172A] font-bold shadow-sm cursor-pointer">&rsaquo;</button>' : '') +
            dots +
          '</div>' +
          '<div class="p-4 flex flex-col flex-1">' +
            '<div class="flex items-center justify-between mb-1.5"><span class="text-[11px] font-medium text-slate-500">'+esc(p.platform)+'</span>'+(multi?'<span class="text-[11px] text-slate-400 tabular-nums">'+imgs.length+' photos</span>':'')+'</div>' +
            '<h3 data-open-gallery="'+pid+'" class="font-display font-semibold text-sm text-[#0F172A] hover:text-[#4F46E5] line-clamp-2 mb-2.5 cursor-pointer">'+esc(p.title)+'</h3>' +
            '<div class="mt-auto">' +
              '<div class="flex items-baseline gap-2 mb-3"><span class="font-display text-lg font-bold text-[#0F172A] tabular-nums">'+esc(inr(p.price))+'</span>'+(Number(p.original_price)>Number(p.price)?'<span class="text-xs text-slate-400 line-through tabular-nums">'+esc(inr(p.original_price))+'</span>':'')+'</div>' +
              '<a href="'+esc(safeUrl(p.affiliate_link))+'" target="_blank" rel="nofollow sponsored noreferrer" class="w-full h-9 inline-flex items-center justify-center rounded-xl bg-[#F97316] hover:bg-orange-600 text-white text-xs font-semibold shadow-sm transition">Buy Now &rarr;</a>' +
            '</div>' +
          '</div></article>';
      }).join('');
      grid.querySelectorAll('[data-wish]').forEach(b => b.onclick = (e) => { e.stopPropagation(); toggleWishlist(Number(b.dataset.wish)); });
      grid.querySelectorAll('[data-prev]').forEach(b => b.onclick = (e) => { e.stopPropagation(); const id = Number(b.dataset.prev); const n = getProductImages(products.find(x => Number(x.id) === id) || {}).length; cardSlideIdx.set(id, ((cardSlideIdx.get(id)||0) - 1 + n) % n); renderProducts(); });
      grid.querySelectorAll('[data-next]').forEach(b => b.onclick = (e) => { e.stopPropagation(); const id = Number(b.dataset.next); const n = getProductImages(products.find(x => Number(x.id) === id) || {}).length; cardSlideIdx.set(id, ((cardSlideIdx.get(id)||0) + 1) % n); renderProducts(); });
      grid.querySelectorAll('[data-dot]').forEach(b => b.onclick = (e) => { e.stopPropagation(); const [id, i] = b.dataset.dot.split(':').map(Number); cardSlideIdx.set(id, i); renderProducts(); });
      grid.querySelectorAll('[data-open-gallery]').forEach(el => el.onclick = () => { const id = Number(el.dataset.openGallery); openGallery(id, cardSlideIdx.get(id) || 0); });
    }

    function renderManage() {
      document.getElementById('fCode').value = getNextCode();
      const wrap = document.getElementById('manageList');
      if (!products.length) {
        wrap.innerHTML = '<p class="text-xs text-slate-500">No items published yet.</p>';
        return;
      }
      wrap.innerHTML = products.map(p => {
        const cnt = getProductImages(p).length;
        return '<div class="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">' +
          '<div class="min-w-0 text-xs truncate"><span class="font-mono text-[#4F46E5] font-semibold mr-1.5">'+esc(p.code)+'</span><span class="text-[#0F172A] font-medium">'+esc(p.title)+'</span>'+(cnt>1?'<span class="text-slate-400 ml-2">'+cnt+' photos</span>':'')+'</div>' +
          '<button type="button" data-del="'+esc(p.id)+'" class="h-7 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-semibold cursor-pointer shrink-0">Delete</button>' +
        '</div>';
      }).join('');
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
      const mp = document.getElementById('modalPhotoPreview');
      mp.src = '';
      mp.classList.add('hidden');
      document.getElementById('photoInput').value = '';
      document.getElementById('cameraInput').value = '';
    }

    function syncWizardControls() {
      document.querySelectorAll('[data-pick-style]').forEach(btn => {
        const active = btn.dataset.pickStyle === selectedStyle;
        btn.className = 'h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition cursor-pointer ' +
          (active ? 'bg-indigo-50 text-[#4F46E5] border-[#4F46E5]' : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-slate-300');
      });
      document.querySelectorAll('[data-pick-budget]').forEach(btn => {
        const active = btn.dataset.pickBudget === selectedBudget;
        btn.className = 'h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap ' +
          (active ? 'bg-[#F97316] text-white border-[#F97316]' : 'bg-[#F8FAFC] text-slate-700 border-[#E2E8F0] hover:border-slate-300');
      });
    }

    function openModalStep(step) {
      const modal = document.getElementById('stylePickerModal');
      const choice = document.getElementById('modalStepChoice');
      const style = document.getElementById('modalStepStyle');
      syncWizardControls();
      if (step === 'closed') { modal.classList.add('hidden'); return; }
      modal.classList.remove('hidden');
      choice.classList.toggle('hidden', step !== 'choice');
      style.classList.toggle('hidden', step !== 'style');
    }

    document.getElementById('takePhotoBtn').addEventListener('click', () => {
      document.getElementById('cameraInput').click();
    });
    document.getElementById('uploadPhotoOptionBtn').addEventListener('click', () => {
      document.getElementById('photoInput').click();
    });
    document.getElementById('continueTraitsBtn').addEventListener('click', () => {
      clearPhoto();
      openModalStep('style');
    });
    document.getElementById('backToChoiceBtn').addEventListener('click', () => openModalStep('choice'));
    document.getElementById('closeChoiceBtn').addEventListener('click', () => openModalStep('closed'));
    document.getElementById('closeStylePickerBtn').addEventListener('click', () => openModalStep('closed'));

    document.querySelectorAll('[data-pick-budget]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedBudget = btn.dataset.pickBudget;
        syncWizardControls();
      });
    });

    function handleSelectedFile(e) {
      const f = e.target.files[0];
      if (!f) return;
      if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
      photoMime = f.type || 'image/jpeg';
      photoObjectUrl = URL.createObjectURL(f);
      const mp = document.getElementById('modalPhotoPreview');
      mp.src = photoObjectUrl;
      mp.classList.remove('hidden');
      openModalStep('style');
      photoReadPromise = new Promise((resolve) => {
        const r = new FileReader();
        r.onload = () => { photoBase64 = String(r.result).split(',')[1] || ''; resolve(); };
        r.onerror = () => resolve();
        r.readAsDataURL(f);
      });
    }

    document.getElementById('photoInput').addEventListener('change', handleSelectedFile);
    document.getElementById('cameraInput').addEventListener('change', handleSelectedFile);

    async function runLookAnalysis(styleType) {
      selectedStyle = styleType;
      const btn = document.getElementById('buildLookBtn');
      const origLabel = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Analyzing...';

      if (photoReadPromise) await photoReadPromise;

      const faceShape = document.getElementById('mFace').value;
      const skinTone = document.getElementById('mSkin').value;
      const bodyType = document.getElementById('mBody').value;
      const bVal = selectedBudget;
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
        selectedStyle = card.dataset.pickStyle;
        syncWizardControls();
      });
    });

    document.getElementById('seeResultsBtn').addEventListener('click', () => {
      openModalStep('closed');
      runLookAnalysis(selectedStyle);
    });

    document.getElementById('buildLookBtn').addEventListener('click', () => {
      openModalStep('choice');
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
      const allPhotoVals = [...document.querySelectorAll('#photoInputsWrap input')].map(el => el.value.trim());
      const mainImg = safeUrl(allPhotoVals[0]);
      if (mainImg === '#') { toast('Enter a valid Photo 1 URL.', true); return; }
      const extras = allPhotoVals.slice(1).map(safeUrl).filter(u => u !== '#' && u !== mainImg);
      const taggedLink = appendAmazonTag(document.getElementById('fLink').value);
      const payload = {
        code: getNextCode(),
        title: document.getElementById('fTitle').value.trim(),
        image_url: mainImg,
        extra_images: [...new Set(extras)],
        price: dealPrice,
        original_price: dealPrice,
        body_fit: 'All',
        platform: detectPlatform(taggedLink),
        highlight: '',
        affiliate_link: taggedLink
      };
      const { error } = await db.from('products').insert([payload]);
      if (error) toast(error.message, true); else { toast('Product ' + payload.code + ' published!'); e.target.reset(); extraPhotoFieldCount = 5; renderPhotoInputs(); fetchProducts(); }
    };

    const s1 = document.getElementById('searchInput');
    const s2 = document.getElementById('mobileSearchInput');
    const setQ = (v) => { searchQuery = v; s1.value = v; s2.value = v; renderProducts(); };
    s1.oninput = (e) => setQ(e.target.value);
    s2.oninput = (e) => setQ(e.target.value);
    document.getElementById('yr').textContent = new Date().getFullYear();

    renderPhotoInputs();
    renderFilters();
    fetchProducts();
  </script>
</body>
</html>
`;
}
