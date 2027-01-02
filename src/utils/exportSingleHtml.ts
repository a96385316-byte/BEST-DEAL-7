import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/supabase';

/**
 * Generates a standalone single-file index.html for SAKURA
 * combining Myntra, Flipkart, Amazon, and Meesho UX patterns using
 * HTML5, Tailwind CSS CDN, Supabase JS SDK CDN, and Vanilla JS.
 * Keeps private API keys out of client code (uses server-side /api/analyze-style).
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
  <title>SAKURA — Flagship Fashion &amp; Personal Styling</title>
  <meta name="description" content="Curated outfits, watches, footwear, and zero-storage personal styling inside your budget." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  <style>
    html, body { font-family: 'Inter', system-ui, sans-serif; background: #FFFFFF; color: #111827; color-scheme: light; }
    h1, h2, h3, .font-display { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
    .tabular-nums { font-variant-numeric: tabular-nums; }
    .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    .no-scrollbar::-webkit-scrollbar { display: none; }
  </style>
</head>
<body class="min-h-screen flex flex-col bg-white text-[#111827] antialiased selection:bg-[#FF3F6C]/15 selection:text-[#111827]">

  <!-- HYBRID FLIPKART + MYNTRA STICKY HEADER -->
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-[0_1px_3px_rgba(17,24,39,0.04)]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6">
      <a href="#top" id="brandHomeLink" class="font-display font-extrabold text-xl sm:text-2xl uppercase tracking-widest text-[#111827] whitespace-nowrap shrink-0">SAKURA</a>

      <div class="flex-1 max-w-2xl hidden md:block">
        <div class="relative flex items-center bg-slate-50 border border-slate-200 focus-within:border-[#2874F0] focus-within:bg-white rounded-xl transition">
          <input id="searchInput" type="search" placeholder="Search for Outfits, Watches, Shoes or Code (#101)..." class="w-full h-10 px-4 text-sm bg-transparent text-[#111827] placeholder:text-slate-400 focus:outline-none" />
        </div>
      </div>

      <button id="buildLookBtn" type="button" class="h-10 px-5 sm:px-6 rounded-xl bg-[#111827] hover:bg-[#FF3F6C] text-white font-display text-xs sm:text-sm font-bold tracking-wide whitespace-nowrap shrink-0 transition cursor-pointer">Build Look</button>
    </div>
    <div class="md:hidden px-4 pb-3">
      <input id="mobileSearchInput" type="search" placeholder="Search for Outfits, Watches, Shoes or Code (#101)..." class="w-full h-9.5 px-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-[#111827] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2874F0]" />
    </div>
  </header>

  <main id="top" class="flex-1">
    <input id="cameraInput" type="file" accept="image/*" capture="user" class="hidden" />
    <input id="photoInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" />

    <!-- MEESHO-STYLE QUICK-FILTER STRIP -->
    <section aria-label="Quick deal filters" class="bg-white border-b border-slate-200/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div id="quickFilterStrip" class="flex items-center gap-2.5 overflow-x-auto no-scrollbar"></div>
      </div>
    </section>

    <!-- MYNTRA-STYLE CURATED "SHOP BY VIBE" EDITORIAL CARDS -->
    <section class="bg-[#F4F6F8] border-b border-slate-200/80">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        <div class="flex items-baseline justify-between gap-4 mb-4">
          <h1 class="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#111827] uppercase">Shop By Vibe</h1>
          <button id="viewAllVibeBtn" type="button" class="text-xs font-bold text-[#2874F0] hover:underline cursor-pointer">View All Deals</button>
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          <button type="button" data-vibe="under499" class="relative aspect-[4/3] rounded-2xl overflow-hidden text-left bg-gradient-to-br from-[#1F2937] via-[#374151] to-[#FF3F6C] p-4 sm:p-5 flex flex-col justify-end shadow-md hover:shadow-xl transition cursor-pointer">
            <span class="font-display text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-rose-200 mb-0.5">UNDER &#8377;499</span>
            <span class="font-display text-sm sm:text-lg font-extrabold text-white leading-tight">Daily Style Essentials</span>
          </button>
          <button type="button" data-vibe="off50" class="relative aspect-[4/3] rounded-2xl overflow-hidden text-left bg-gradient-to-br from-[#450A0A] via-[#9F1239] to-[#D97706] p-4 sm:p-5 flex flex-col justify-end shadow-md hover:shadow-xl transition cursor-pointer">
            <span class="font-display text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-200 mb-0.5">50&ndash;80% OFF</span>
            <span class="font-display text-sm sm:text-lg font-extrabold text-white leading-tight">Festive &amp; Wedding Edits</span>
          </button>
          <button type="button" data-vibe="under999" class="relative aspect-[4/3] rounded-2xl overflow-hidden text-left bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#2874F0] p-4 sm:p-5 flex flex-col justify-end shadow-md hover:shadow-xl transition cursor-pointer">
            <span class="font-display text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-sky-200 mb-0.5">UNDER &#8377;999</span>
            <span class="font-display text-sm sm:text-lg font-extrabold text-white leading-tight">Watches &amp; Footwear</span>
          </button>
          <button type="button" data-vibe="topPicks" class="relative aspect-[4/3] rounded-2xl overflow-hidden text-left bg-gradient-to-br from-[#111827] via-[#4C1D95] to-[#EC4899] p-4 sm:p-5 flex flex-col justify-end shadow-md hover:shadow-xl transition cursor-pointer">
            <span class="font-display text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-pink-200 mb-0.5">TRENDING NOW</span>
            <span class="font-display text-sm sm:text-lg font-extrabold text-white leading-tight">Viral Reel Picks</span>
          </button>
        </div>
      </div>
    </section>

    <!-- GENERATED LOOK OUTPUT -->
    <div id="lookOutputWrap" class="hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div id="lookOutput" class="bg-white border border-slate-200 rounded-2xl p-6 shadow-[0_8px_30px_rgba(17,24,39,0.08)] scroll-mt-24"></div>
    </div>

    <!-- STOREFRONT CATALOG GRID -->
    <section id="catalog" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 scroll-mt-20">
      <div class="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 id="catalogHeading" class="font-display text-2xl font-extrabold text-[#111827] tracking-tight">Trending Deals</h2>
          <p id="countText" class="text-sm text-slate-500 mt-1 tabular-nums"></p>
        </div>
        <button id="resetFiltersBtn" type="button" class="hidden h-9 px-3.5 rounded-xl bg-[#F4F6F8] border border-slate-200 text-xs font-bold text-[#111827] cursor-pointer">Reset Filters</button>
      </div>
      <div id="productGrid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"></div>
      <div id="emptyState" class="hidden py-16 text-center bg-[#F4F6F8] border border-slate-200 rounded-2xl text-slate-500 text-sm">No matching deals found.</div>
    </section>
  </main>

  <!-- STRICT 2-STEP BUILD LOOK MODAL (NO EMOJIS) -->
  <div id="stylePickerModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/50 backdrop-blur-sm">
    <div class="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden">
      <div id="modalStepChoice">
        <div class="flex items-center justify-between px-6 py-4 bg-[#F4F6F8] border-b border-slate-200">
          <h2 class="font-display text-base font-extrabold text-[#111827]">Step 1: Photo</h2>
          <button id="closeChoiceBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#111827] cursor-pointer shrink-0">Close</button>
        </div>
        <div class="p-6 space-y-3.5">
          <p class="text-xs text-slate-600 leading-relaxed bg-[#F4F6F8] border border-slate-200 rounded-xl px-4 py-3">100% Private: Photos are analyzed instantly in memory and never stored.</p>
          <button id="takePhotoBtn" type="button" class="w-full h-12 px-5 rounded-xl bg-[#111827] hover:bg-slate-800 text-white font-display text-sm font-bold transition cursor-pointer">Take Photo</button>
          <button id="uploadPhotoOptionBtn" type="button" class="w-full h-12 px-5 rounded-xl bg-[#2874F0] hover:bg-[#1E60CC] text-white font-display text-sm font-bold transition cursor-pointer">Upload from Files</button>
          <button id="continueTraitsBtn" type="button" class="w-full h-11 px-5 rounded-xl bg-[#F4F6F8] hover:bg-slate-200 border border-slate-200 text-[#111827] font-display text-sm font-bold transition cursor-pointer">Continue without Photo</button>
        </div>
      </div>

      <div id="modalStepStyle" class="hidden">
        <div class="flex items-center justify-between px-6 py-4 bg-[#F4F6F8] border-b border-slate-200">
          <div class="flex items-center gap-3 min-w-0">
            <img id="modalPhotoPreview" alt="Uploaded photo preview" class="hidden w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0" />
            <h2 class="font-display text-base font-extrabold text-[#111827] truncate">Step 2: Preferences</h2>
          </div>
          <button id="closeStylePickerBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#111827] cursor-pointer shrink-0">Close</button>
        </div>
        <div class="p-6 space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label for="mFace" class="block text-xs font-semibold text-slate-700 mb-1.5">Face Shape</label>
              <select id="mFace" class="w-full h-10 px-3 text-xs bg-[#F4F6F8] border border-slate-200 rounded-xl text-[#111827]"><option>Oval</option><option>Round</option><option>Square</option><option>Diamond</option></select>
            </div>
            <div>
              <label for="mSkin" class="block text-xs font-semibold text-slate-700 mb-1.5">Skin Tone</label>
              <select id="mSkin" class="w-full h-10 px-3 text-xs bg-[#F4F6F8] border border-slate-200 rounded-xl text-[#111827]"><option>Fair</option><option selected>Wheatish</option><option>Dusky</option><option>Deep</option></select>
            </div>
            <div>
              <label for="mBody" class="block text-xs font-semibold text-slate-700 mb-1.5">Body Type</label>
              <select id="mBody" class="w-full h-10 px-3 text-xs bg-[#F4F6F8] border border-slate-200 rounded-xl text-[#111827]"><option>Slim</option><option selected>Athletic</option><option>Broad</option></select>
            </div>
          </div>
          <div>
            <span class="block text-xs font-semibold text-slate-700 mb-2">Occasion</span>
            <div class="grid grid-cols-2 gap-2.5">
              <button type="button" data-pick-style="Traditional" class="h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition cursor-pointer bg-[#F4F6F8] text-[#111827] border-slate-200">Traditional</button>
              <button type="button" data-pick-style="Formal" class="h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition cursor-pointer bg-[#F4F6F8] text-[#111827] border-slate-200">Formal</button>
              <button type="button" data-pick-style="Casual" class="h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition cursor-pointer bg-[#2874F0]/10 text-[#2874F0] border-[#2874F0]">Casual</button>
              <button type="button" data-pick-style="Party" class="h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition cursor-pointer bg-[#F4F6F8] text-[#111827] border-slate-200">Party</button>
            </div>
          </div>
          <div>
            <span class="block text-xs font-semibold text-slate-700 mb-2">Total Look Budget</span>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button type="button" data-pick-budget="1499" class="h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap bg-[#F4F6F8] text-slate-700 border-slate-200">Under &#8377;1,499</button>
              <button type="button" data-pick-budget="2999" class="h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap bg-[#FF3F6C] text-white border-[#FF3F6C]">Under &#8377;2,999</button>
              <button type="button" data-pick-budget="5999" class="h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap bg-[#F4F6F8] text-slate-700 border-slate-200">Under &#8377;5,999</button>
              <button type="button" data-pick-budget="none" class="h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap bg-[#F4F6F8] text-slate-700 border-slate-200">No Limit</button>
            </div>
          </div>
          <div class="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
            <button id="backToChoiceBtn" type="button" class="h-10 px-3 text-xs font-semibold text-slate-600 hover:text-[#111827] cursor-pointer">Back</button>
            <button id="seeResultsBtn" type="button" class="h-11 px-6 rounded-xl bg-[#FF3F6C] hover:bg-[#E6335D] text-white font-display text-xs font-bold transition cursor-pointer">Generate My Look</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- SAVED WISHLIST MODAL -->
  <div id="wishlistModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/50 backdrop-blur-sm">
    <div class="w-full max-w-xl max-h-[85vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl">
      <div class="flex items-center justify-between mb-4">
        <h2 class="font-display font-extrabold text-lg text-[#111827]">Saved Looks</h2>
        <button id="closeWishlistBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#111827] cursor-pointer">Close</button>
      </div>
      <div id="wishlistBody" class="space-y-3"></div>
    </div>
  </div>

  <!-- SECRET ADMIN DASHBOARD MODAL (?HANUMAN ONLY) -->
  <div id="adminModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/50 backdrop-blur-sm">
    <div class="w-full max-w-3xl max-h-[90vh] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
      <div class="flex items-center justify-between px-6 py-4 bg-[#F4F6F8] border-b border-slate-200 shrink-0">
        <div>
          <h2 class="font-display font-extrabold text-base text-[#111827]">Admin Dashboard</h2>
          <p class="text-[11px] text-slate-500">Add or manage catalog items in Supabase</p>
        </div>
        <button id="closeAdminBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#111827] cursor-pointer">Close</button>
      </div>
      <div class="flex items-center gap-2 px-6 py-3 bg-white border-b border-slate-200 shrink-0">
        <button type="button" data-admin-tab="add" class="h-8 px-3.5 rounded-lg text-xs font-semibold bg-[#2874F0] text-white cursor-pointer">Add Product</button>
        <button type="button" data-admin-tab="manage" class="h-8 px-3.5 rounded-lg text-xs font-semibold bg-[#F4F6F8] text-slate-600 cursor-pointer">Manage Products (<span id="adminCount">0</span>)</button>
        <button type="button" data-admin-tab="ai" class="h-8 px-3.5 rounded-lg text-xs font-semibold bg-[#F4F6F8] text-slate-600 cursor-pointer">AI Config</button>
      </div>
      <div class="p-6 overflow-y-auto flex-1">
        <form id="addForm" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label for="fCode" class="block text-xs font-semibold text-slate-700 mb-1">Reel Code</label>
              <input id="fCode" type="text" readonly class="w-full h-10 px-3 bg-blue-50 border border-blue-200 rounded-xl text-sm font-mono font-semibold text-[#2874F0]" />
            </div>
            <div class="sm:col-span-3">
              <label for="fTitle" class="block text-xs font-semibold text-slate-700 mb-1">Product Title *</label>
              <input id="fTitle" required placeholder="e.g., White Chunky Sneakers" class="w-full h-10 px-3 bg-[#F4F6F8] border border-slate-200 rounded-xl text-sm text-[#111827]" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label for="fPrice" class="block text-xs font-semibold text-slate-700 mb-1">Deal Price &#8377; *</label>
              <input id="fPrice" type="number" min="1" step="1" required placeholder="899" class="w-full h-10 px-3 bg-[#F4F6F8] border border-slate-200 rounded-xl text-sm text-[#111827]" />
            </div>
            <div>
              <label for="fMrp" class="block text-xs font-semibold text-slate-700 mb-1">Original MRP &#8377; (optional)</label>
              <input id="fMrp" type="number" min="1" step="1" placeholder="1999" class="w-full h-10 px-3 bg-[#F4F6F8] border border-slate-200 rounded-xl text-sm text-[#111827]" />
            </div>
          </div>
          <div>
            <label for="fLink" class="block text-xs font-semibold text-slate-700 mb-1">Affiliate Link *</label>
            <input id="fLink" type="url" required placeholder="https://www.amazon.in/..." class="w-full h-10 px-3 bg-[#F4F6F8] border border-slate-200 rounded-xl text-sm text-[#111827]" />
            <p class="text-[11px] text-slate-500 mt-1">Amazon links auto-append <code class="font-mono">tag=lootvaultai-21</code> if missing.</p>
          </div>
          <div class="space-y-2 pt-1">
            <p class="text-xs font-semibold text-slate-700">Photo URLs (Main Photo saved to image_url, extras saved to extra_images)</p>
            <div id="photoInputsWrap" class="space-y-2"></div>
            <button id="addPhotoFieldBtn" type="button" class="h-9 px-3.5 rounded-xl bg-[#F4F6F8] hover:bg-blue-50 border border-slate-200 text-xs font-semibold text-[#2874F0] cursor-pointer">+ Add More Photo</button>
          </div>
          <div class="flex justify-end pt-2 border-t border-slate-200">
            <button type="submit" class="h-11 px-6 rounded-xl bg-[#FF3F6C] hover:bg-[#E6335D] text-white text-sm font-bold shadow-xs transition cursor-pointer">Publish Product</button>
          </div>
        </form>
        <div id="manageList" class="hidden space-y-2"></div>
        <div id="aiConfigPanel" class="hidden p-5 rounded-xl bg-[#F4F6F8] border border-slate-200 space-y-2.5 text-sm text-slate-600">
          <h3 class="font-display font-bold text-[#111827]">Server-Side Vision Endpoint</h3>
          <p>For security, never place Gemini API keys in browser code or localStorage. Photo analysis calls <code class="font-mono text-[#2874F0]">/api/analyze-style</code> on the server with <code class="font-mono text-[#2874F0]">store: false</code> and falls back cleanly to local style matching.</p>
        </div>
      </div>
    </div>
  </div>

  <!-- QUICK VIEW GALLERY MODAL -->
  <div id="galleryModal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/55 backdrop-blur-sm">
    <div class="w-full max-w-3xl max-h-[90vh] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
      <div class="md:w-3/5 bg-[#F4F6F8] flex flex-col border-b md:border-b-0 md:border-r border-slate-200">
        <div class="relative aspect-[4/3] md:aspect-square flex items-center justify-center overflow-hidden">
          <img id="gmMainImg" alt="" referrerpolicy="no-referrer" class="w-full h-full object-contain" />
          <span id="gmCode" class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#111827] text-white font-mono text-[11px] font-semibold"></span>
          <button id="gmPrevBtn" type="button" aria-label="Previous photo" class="hidden absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-slate-200 text-[#111827] font-bold shadow-sm cursor-pointer">&lsaquo;</button>
          <button id="gmNextBtn" type="button" aria-label="Next photo" class="hidden absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-slate-200 text-[#111827] font-bold shadow-sm cursor-pointer">&rsaquo;</button>
          <span id="gmCounter" class="hidden absolute bottom-3 right-3 px-2 py-0.5 rounded-full bg-[#111827]/80 text-white text-[11px] font-semibold tabular-nums"></span>
        </div>
        <div id="gmThumbs" class="hidden p-3 flex items-center gap-2 overflow-x-auto bg-white border-t border-slate-200"></div>
      </div>
      <div class="md:w-2/5 p-6 flex flex-col overflow-y-auto">
        <div class="flex items-center justify-between mb-4">
          <span id="gmPlatform" class="px-2.5 py-0.5 rounded-md border border-slate-200 bg-[#F4F6F8] text-[11px] font-semibold text-slate-700"></span>
          <button id="closeGalleryBtn" type="button" class="text-xs font-semibold text-slate-500 hover:text-[#111827] cursor-pointer">Close</button>
        </div>
        <h2 id="gmTitle" class="font-display font-extrabold text-lg text-[#111827] leading-snug mb-3"></h2>
        <div class="flex items-baseline gap-2 mb-5">
          <p id="gmPrice" class="font-display text-2xl font-extrabold text-[#111827] tabular-nums"></p>
          <p id="gmMrp" class="hidden text-sm text-slate-400 line-through tabular-nums"></p>
          <span id="gmOff" class="hidden px-2 py-0.5 rounded-md bg-[#CC0C39] text-white text-[11px] font-bold"></span>
        </div>
        <div class="mt-auto">
          <a id="gmBuyLink" href="#" target="_blank" rel="nofollow sponsored noreferrer" class="w-full h-11 inline-flex items-center justify-center rounded-xl bg-[#FF3F6C] hover:bg-[#E6335D] text-white text-sm font-bold shadow-xs transition">Grab Deal &rarr;</a>
        </div>
      </div>
    </div>
  </div>

  <footer class="bg-[#F4F6F8] border-t border-slate-200 mt-auto py-10">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
        <span class="font-display font-extrabold text-lg uppercase tracking-widest text-[#111827]">SAKURA</span>
        <div class="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600">
          <button id="footerBuildLookBtn" type="button" class="hover:text-[#FF3F6C] cursor-pointer">Build Look</button>
          <a href="#catalog" class="hover:text-[#2874F0]">Catalog</a>
          <button id="savedBtn" type="button" class="hover:text-[#FF3F6C] cursor-pointer tabular-nums">Saved Looks (<span id="savedCount">0</span>)</button>
        </div>
      </div>
      <div class="text-xs text-slate-500 space-y-1.5 max-w-4xl leading-relaxed">
        <p><strong class="text-[#111827]">Affiliate Disclosure:</strong> Some links on SAKURA are affiliate links. When you purchase through them, we may earn a small commission at no additional cost to you.</p>
        <p>&copy; <span id="yr"></span> SAKURA. All rights reserved.</p>
      </div>
    </div>
  </footer>

  <div id="toastStack" class="fixed bottom-5 right-5 z-[60] space-y-2"></div>

  <script>
    const SUPABASE_URL = '${SUPABASE_URL}';
    const SUPABASE_ANON_KEY = '${SUPABASE_ANON_KEY}';
    const STYLE_API_ENDPOINT = '/api/analyze-style';
    const SAVED_KEY = 'lootvault_saved_looks';
    const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const QUICK_FILTERS = [
      { id: 'all', label: 'All Deals' },
      { id: 'under299', label: 'Under \\u20B9299' },
      { id: 'under599', label: 'Under \\u20B9599' },
      { id: 'under999', label: 'Under \\u20B9999' },
      { id: 'topPicks', label: 'Top Picks' },
      { id: 'off50', label: '50%+ OFF' }
    ];
    const OUTFIT_SLOTS = ['Topwear', 'Bottomwear', 'Watch', 'Shoes', 'Accessories'];

    let products = [];
    let wishlistIds = new Set();
    try {
      const savedRaw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
      if (Array.isArray(savedRaw)) wishlistIds = new Set(savedRaw.map(Number).filter(Number.isFinite));
    } catch {}
    let activeFilter = 'all';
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
        const h = p.hostname.toLowerCase();
        if ((/(^|\\.)amazon\\./.test(h) || /(^|\\.)amzn\\.in$/.test(h)) && !p.searchParams.has('tag')) {
          p.searchParams.set('tag', AMAZON_TAG);
        }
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

    function renderQuickFilters() {
      const strip = document.getElementById('quickFilterStrip');
      strip.innerHTML = QUICK_FILTERS.map(f =>
        '<button type="button" data-qf="'+f.id+'" class="h-9 px-4 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 border transition cursor-pointer ' +
        (activeFilter === f.id ? 'bg-[#FF3F6C] text-white border-[#FF3F6C]' : 'bg-[#F4F6F8] text-[#111827] border-slate-200 hover:border-[#2874F0] hover:text-[#2874F0]') +
        '">' + esc(f.label) + '</button>'
      ).join('');
      strip.querySelectorAll('[data-qf]').forEach(b => b.onclick = () => {
        activeFilter = b.dataset.qf;
        renderQuickFilters();
        renderProducts();
      });
    }

    document.querySelectorAll('[data-vibe]').forEach(b => b.onclick = () => {
      activeFilter = b.dataset.vibe;
      renderQuickFilters();
      renderProducts();
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.getElementById('viewAllVibeBtn').onclick = () => {
      activeFilter = 'all';
      renderQuickFilters();
      renderProducts();
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.getElementById('brandHomeLink').onclick = () => { activeFilter = 'all'; setQ(''); renderQuickFilters(); };
    document.getElementById('resetFiltersBtn').onclick = () => { activeFilter = 'all'; setQ(''); renderQuickFilters(); };

    function updateSavedCount() {
      document.getElementById('savedCount').textContent = products.filter(p => wishlistIds.has(Number(p.id))).length;
    }

    async function fetchProducts() {
      const { data, error } = await db.from('products').select('*').order('created_at', { ascending: false });
      if (error) { toast('Load error: ' + error.message, true); return; }
      products = Array.isArray(data) ? data : [];
      document.getElementById('adminCount').textContent = products.length;
      updateSavedCount();
      renderProducts();
      renderManage();
    }

    function toggleWishlist(pid) {
      if (wishlistIds.has(pid)) { wishlistIds.delete(pid); toast('Removed from Saved Looks.'); }
      else { wishlistIds.add(pid); toast('Saved to your wishlist.'); }
      try { localStorage.setItem(SAVED_KEY, JSON.stringify([...wishlistIds])); } catch {}
      updateSavedCount();
      renderProducts();
    }

    function renderPhotoInputs() {
      const wrap = document.getElementById('photoInputsWrap');
      const existing = [...wrap.querySelectorAll('input')].map(el => el.value);
      let html = '';
      for (let i = 0; i < extraPhotoFieldCount; i++) {
        const label = i === 0 ? 'Main Photo *' : 'Extra Photo ' + i;
        html += '<div class="flex items-center gap-2">' +
          '<span class="w-24 text-xs font-semibold text-slate-600 shrink-0">'+esc(label)+'</span>' +
          '<input data-photo-idx="'+i+'" type="url" '+(i===0?'required ':'')+'value="'+esc(existing[i]||'')+'" placeholder="https://example.com/photo.jpg" class="flex-1 h-9 px-3 bg-[#F4F6F8] border border-slate-200 rounded-xl text-xs text-[#111827]" />' +
        '</div>';
      }
      wrap.innerHTML = html;
    }

    function openGallery(pid, startIdx) {
      const p = products.find(x => Number(x.id) === pid);
      if (!p) return;
      galleryImgs = getProductImages(p);
      galleryIdx = startIdx || 0;
      const off = pct(p.price, p.original_price);
      document.getElementById('gmCode').textContent = p.code || '';
      document.getElementById('gmPlatform').textContent = p.platform || 'Amazon';
      document.getElementById('gmTitle').textContent = p.title || '';
      document.getElementById('gmPrice').textContent = inr(p.price);
      const mrpEl = document.getElementById('gmMrp');
      const offEl = document.getElementById('gmOff');
      if (Number(p.original_price) > Number(p.price)) {
        mrpEl.textContent = inr(p.original_price); mrpEl.classList.remove('hidden');
      } else { mrpEl.classList.add('hidden'); }
      if (off > 0) { offEl.textContent = off + '% OFF'; offEl.classList.remove('hidden'); }
      else { offEl.classList.add('hidden'); }
      document.getElementById('gmBuyLink').href = safeUrl(p.affiliate_link);
      updateGallerySlide();
      document.getElementById('galleryModal').classList.remove('hidden');
    }

    function updateGallerySlide() {
      document.getElementById('gmMainImg').src = galleryImgs[galleryIdx] || '';
      const hasMulti = galleryImgs.length > 1;
      document.getElementById('gmPrevBtn').classList.toggle('hidden', !hasMulti);
      document.getElementById('gmNextBtn').classList.toggle('hidden', !hasMulti);
      const cnt = document.getElementById('gmCounter');
      cnt.classList.toggle('hidden', !hasMulti);
      cnt.textContent = (galleryIdx + 1) + ' / ' + galleryImgs.length;
      const thumbs = document.getElementById('gmThumbs');
      thumbs.classList.toggle('hidden', !hasMulti);
      thumbs.innerHTML = galleryImgs.map((u, idx) =>
        '<button type="button" data-gthumb="'+idx+'" class="w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer '+(idx===galleryIdx?'border-[#2874F0]':'border-slate-200 opacity-70')+'">' +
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
        const matchQ = !q || String(p.code||'').toLowerCase().includes(q) || String(p.title||'').toLowerCase().includes(q) || String(p.platform||'').toLowerCase().includes(q);
        if (!matchQ) return false;
        const price = Number(p.price) || 0;
        const off = pct(p.price, p.original_price);
        if (activeFilter === 'under299') return price > 0 && price <= 299;
        if (activeFilter === 'under499') return price > 0 && price <= 499;
        if (activeFilter === 'under599') return price > 0 && price <= 599;
        if (activeFilter === 'under999') return price > 0 && price <= 999;
        if (activeFilter === 'off50') return off >= 50;
        if (activeFilter === 'topPicks') return Boolean(p.highlight) || off >= 35 || price <= 999;
        return true;
      });
      const lbl = activeFilter === 'all' ? 'Trending Deals' : activeFilter === 'under499' ? 'Under \\u20B9499' : (QUICK_FILTERS.find(f => f.id === activeFilter)?.label || 'Trending Deals');
      document.getElementById('catalogHeading').textContent = lbl;
      document.getElementById('countText').textContent = list.length + (list.length === 1 ? ' deal' : ' deals');
      document.getElementById('resetFiltersBtn').classList.toggle('hidden', activeFilter === 'all' && !searchQuery.trim());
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
        const dots = multi ? '<div class="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#111827]/45">' + imgs.map((_, i) => '<button type="button" data-dot="'+pid+':'+i+'" class="h-1.5 rounded-full cursor-pointer '+(i===curIdx?'w-4 bg-white':'w-1.5 bg-white/60')+'"></button>').join('') + '</div>' : '';
        return '<article class="group flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition">' +
          '<div data-open-gallery="'+pid+'" class="relative aspect-[4/3] bg-[#F4F6F8] overflow-hidden cursor-pointer">' +
            '<img src="'+esc(curImg)+'" alt="'+esc(p.title)+'" referrerpolicy="no-referrer" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />' +
            '<span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#111827] text-white font-mono text-[11px] font-semibold">'+esc(p.code)+'</span>' +
            '<div class="absolute top-3 right-3 flex gap-1.5">' +
              (off>0?'<span class="px-2 py-1 rounded-md bg-[#CC0C39] text-white text-[11px] font-bold shadow-sm">'+off+'% OFF</span>':'') +
              '<button type="button" aria-label="Save look" data-wish="'+esc(p.id)+'" class="w-7 h-7 rounded-full border text-xs shadow-sm transition cursor-pointer '+(saved?'bg-[#FF3F6C] border-[#FF3F6C] text-white':'bg-white/95 border-slate-200 text-slate-600')+'">'+(saved?'&#9829;':'&#9825;')+'</button>' +
            '</div>' +
            (multi ? '<button type="button" data-prev="'+pid+'" class="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 border border-slate-200 text-[#111827] font-bold shadow-sm cursor-pointer">&lsaquo;</button><button type="button" data-next="'+pid+'" class="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 border border-slate-200 text-[#111827] font-bold shadow-sm cursor-pointer">&rsaquo;</button>' : '') +
            dots +
          '</div>' +
          '<div class="p-4 flex flex-col flex-1">' +
            '<div class="flex items-center justify-between mb-1.5"><span class="text-[11px] font-semibold text-slate-500">'+esc(p.platform)+'</span>'+(multi?'<span class="text-[11px] text-slate-400 tabular-nums">'+imgs.length+' photos</span>':'')+'</div>' +
            '<h3 data-open-gallery="'+pid+'" class="font-display font-bold text-sm text-[#111827] hover:text-[#2874F0] line-clamp-2 mb-2.5 cursor-pointer">'+esc(p.title)+'</h3>' +
            '<div class="mt-auto">' +
              '<div class="flex items-baseline gap-2 mb-3"><span class="font-display text-lg font-extrabold text-[#111827] tabular-nums">'+esc(inr(p.price))+'</span>'+(Number(p.original_price)>Number(p.price)?'<span class="text-xs text-slate-400 line-through tabular-nums">'+esc(inr(p.original_price))+'</span>':'')+'</div>' +
              '<a href="'+esc(safeUrl(p.affiliate_link))+'" target="_blank" rel="nofollow sponsored noreferrer" class="w-full h-10 inline-flex items-center justify-center rounded-xl bg-[#FF3F6C] hover:bg-[#E6335D] text-white text-xs font-bold shadow-xs transition">Grab Deal &rarr;</a>' +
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
      if (!products.length) { wrap.innerHTML = '<p class="text-xs text-slate-500">No items published yet.</p>'; return; }
      wrap.innerHTML = products.map(p => {
        const cnt = getProductImages(p).length;
        return '<div class="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F4F6F8] border border-slate-200">' +
          '<div class="min-w-0 text-xs truncate"><span class="font-mono text-[#2874F0] font-semibold mr-1.5">'+esc(p.code)+'</span><span class="text-[#111827] font-medium">'+esc(p.title)+'</span><span class="text-slate-500 ml-2">'+esc(inr(p.price))+'</span>'+(cnt>1?'<span class="text-slate-400 ml-2">'+cnt+' photos</span>':'')+'</div>' +
          '<button type="button" data-del="'+esc(p.id)+'" class="h-7 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-semibold cursor-pointer shrink-0">Delete</button>' +
        '</div>';
      }).join('');
      wrap.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
        const { error } = await db.from('products').delete().eq('id', Number(b.dataset.del));
        if (error) toast(error.message, true); else { toast('Item deleted.'); fetchProducts(); }
      });
    }

    // Admin Tabs
    document.querySelectorAll('[data-admin-tab]').forEach(btn => btn.onclick = () => {
      const tab = btn.dataset.adminTab;
      document.querySelectorAll('[data-admin-tab]').forEach(b => {
        b.className = 'h-8 px-3.5 rounded-lg text-xs font-semibold cursor-pointer ' + (b.dataset.adminTab === tab ? 'bg-[#2874F0] text-white' : 'bg-[#F4F6F8] text-slate-600');
      });
      document.getElementById('addForm').classList.toggle('hidden', tab !== 'add');
      document.getElementById('manageList').classList.toggle('hidden', tab !== 'manage');
      document.getElementById('aiConfigPanel').classList.toggle('hidden', tab !== 'ai');
    });

    function clearPhoto() {
      photoBase64 = ''; photoMime = ''; photoReadPromise = null;
      if (photoObjectUrl) { URL.revokeObjectURL(photoObjectUrl); photoObjectUrl = ''; }
      const mp = document.getElementById('modalPhotoPreview'); mp.src = ''; mp.classList.add('hidden');
      document.getElementById('photoInput').value = '';
      document.getElementById('cameraInput').value = '';
    }

    function syncWizardControls() {
      document.querySelectorAll('[data-pick-style]').forEach(btn => {
        const active = btn.dataset.pickStyle === selectedStyle;
        btn.className = 'h-10 px-4 rounded-xl border text-center font-display text-xs font-bold transition cursor-pointer ' +
          (active ? 'bg-[#2874F0]/10 text-[#2874F0] border-[#2874F0]' : 'bg-[#F4F6F8] text-[#111827] border-slate-200');
      });
      document.querySelectorAll('[data-pick-budget]').forEach(btn => {
        const active = btn.dataset.pickBudget === selectedBudget;
        btn.className = 'h-9 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap ' +
          (active ? 'bg-[#FF3F6C] text-white border-[#FF3F6C]' : 'bg-[#F4F6F8] text-slate-700 border-slate-200');
      });
    }

    function openModalStep(step) {
      const modal = document.getElementById('stylePickerModal');
      syncWizardControls();
      if (step === 'closed') { modal.classList.add('hidden'); return; }
      modal.classList.remove('hidden');
      document.getElementById('modalStepChoice').classList.toggle('hidden', step !== 'choice');
      document.getElementById('modalStepStyle').classList.toggle('hidden', step !== 'style');
    }

    document.getElementById('takePhotoBtn').onclick = () => document.getElementById('cameraInput').click();
    document.getElementById('uploadPhotoOptionBtn').onclick = () => document.getElementById('photoInput').click();
    document.getElementById('continueTraitsBtn').onclick = () => { clearPhoto(); openModalStep('style'); };
    document.getElementById('backToChoiceBtn').onclick = () => openModalStep('choice');
    document.getElementById('closeChoiceBtn').onclick = () => openModalStep('closed');
    document.getElementById('closeStylePickerBtn').onclick = () => openModalStep('closed');
    document.getElementById('buildLookBtn').onclick = () => openModalStep('choice');
    document.getElementById('footerBuildLookBtn').onclick = () => openModalStep('choice');

    document.querySelectorAll('[data-pick-style]').forEach(b => b.onclick = () => { selectedStyle = b.dataset.pickStyle; syncWizardControls(); });
    document.querySelectorAll('[data-pick-budget]').forEach(b => b.onclick = () => { selectedBudget = b.dataset.pickBudget; syncWizardControls(); });

    function handleSelectedFile(e) {
      const f = e.target.files[0];
      if (!f) return;
      if (photoObjectUrl) URL.revokeObjectURL(photoObjectUrl);
      photoMime = f.type || 'image/jpeg';
      photoObjectUrl = URL.createObjectURL(f);
      const mp = document.getElementById('modalPhotoPreview'); mp.src = photoObjectUrl; mp.classList.remove('hidden');
      openModalStep('style');
      photoReadPromise = new Promise(resolve => {
        const r = new FileReader();
        r.onload = () => { photoBase64 = String(r.result).split(',')[1] || ''; resolve(); };
        r.onerror = () => resolve();
        r.readAsDataURL(f);
      });
    }
    document.getElementById('photoInput').addEventListener('change', handleSelectedFile);
    document.getElementById('cameraInput').addEventListener('change', handleSelectedFile);

    async function runLookAnalysis(styleType) {
      const btn = document.getElementById('buildLookBtn');
      btn.disabled = true; btn.textContent = 'Analyzing...';
      if (photoReadPromise) await photoReadPromise;
      const faceShape = document.getElementById('mFace').value;
      const skinTone = document.getElementById('mSkin').value;
      const bodyType = document.getElementById('mBody').value;
      const maxBudget = selectedBudget === 'none' ? null : Number(selectedBudget);

      let result = null;
      if (photoBase64 && STYLE_API_ENDPOINT) {
        try {
          const res = await fetch(STYLE_API_ENDPOINT, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageBase64: photoBase64, mimeType: photoMime, faceShape, skinTone, bodyType, styleType, budgetLabel: selectedBudget })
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
          hairAndBeardTip: 'Keep proportions crisp for a ' + faceShape + ' face shape.',
          fitTip: 'Favor clean ' + bodyType.toLowerCase() + '-flattering silhouettes.'
        };
      }

      let spent = 0;
      const cards = OUTFIT_SLOTS.map(slot => {
        const pool = products.filter(p => p.item_slot === slot);
        const match = pool.find(p => (maxBudget===null || Number(p.price) <= maxBudget - spent) && ((p.style_type||p.category)===styleType)) || pool.find(p => maxBudget===null || Number(p.price) <= maxBudget - spent);
        if (match) spent += Number(match.price) || 0;
        return '<div class="flex flex-col bg-[#F4F6F8] border border-slate-200 rounded-xl p-3">' +
          '<p class="text-[11px] font-bold uppercase tracking-wider text-[#2874F0] mb-2">'+esc(slot)+'</p>' +
          (match
            ? '<img src="'+esc(safeUrl(match.image_url))+'" alt="'+esc(match.title)+'" referrerpolicy="no-referrer" class="w-full aspect-square object-cover rounded-lg border border-slate-200 mb-2 bg-white" />' +
              '<p class="text-xs font-semibold text-[#111827] line-clamp-2 mb-1">'+esc(match.title)+'</p>' +
              '<p class="font-display font-extrabold text-sm text-[#111827] tabular-nums mt-auto mb-2">'+esc(inr(match.price))+'</p>' +
              '<a href="'+esc(safeUrl(match.affiliate_link))+'" target="_blank" rel="nofollow sponsored noreferrer" class="w-full h-8 inline-flex items-center justify-center rounded-lg bg-[#FF3F6C] hover:bg-[#E6335D] text-white text-xs font-bold transition">Grab Deal</a>'
            : '<p class="text-xs text-slate-400 my-auto py-6 text-center">No item in budget yet.</p>') +
        '</div>';
      }).join('');

      const colorBadges = (result.recommendedColors || []).map(c => '<span class="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[#111827] text-xs font-semibold">'+esc(c)+'</span>').join('');
      document.getElementById('lookOutputWrap').classList.remove('hidden');
      const out = document.getElementById('lookOutput');
      out.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-2 mb-2">' +
          '<p class="text-xs text-[#2874F0] font-bold">'+esc(result.faceShape)+' Face &middot; '+esc(result.skinTone)+' Tone &middot; '+esc(result.bodyType)+' Fit</p>' +
          '<div class="flex flex-wrap gap-1.5">'+colorBadges+'</div>' +
        '</div>' +
        '<h2 class="font-display text-xl font-extrabold text-[#111827] mb-1">Your Custom '+esc(styleType)+' Look ('+esc(inr(spent))+')</h2>' +
        '<p class="text-xs text-slate-600 mb-5">'+esc(result.hairAndBeardTip)+' &middot; '+esc(result.fitTip)+'</p>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">'+cards+'</div>';

      btn.disabled = false; btn.textContent = 'Build Look';
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    document.getElementById('seeResultsBtn').onclick = () => { openModalStep('closed'); runLookAnalysis(selectedStyle); };

    document.getElementById('savedBtn').onclick = () => {
      const items = products.filter(p => wishlistIds.has(Number(p.id)));
      document.getElementById('wishlistBody').innerHTML = items.length ? items.map(p =>
        '<div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F4F6F8] border border-slate-200">' +
          '<div class="min-w-0"><p class="text-[11px] font-mono font-semibold text-[#2874F0]">'+esc(p.code)+'</p><p class="text-sm font-medium text-[#111827] truncate">'+esc(p.title)+'</p></div>' +
          '<a href="'+esc(safeUrl(p.affiliate_link))+'" target="_blank" rel="nofollow sponsored noreferrer" class="h-8 px-3.5 rounded-lg bg-[#FF3F6C] text-white text-xs font-bold inline-flex items-center shrink-0">Grab Deal</a>' +
        '</div>'
      ).join('') : '<p class="text-sm text-slate-500 py-4 text-center">No saved looks yet.</p>';
      document.getElementById('wishlistModal').classList.remove('hidden');
    };
    document.getElementById('closeWishlistBtn').onclick = () => document.getElementById('wishlistModal').classList.add('hidden');

    // Secret Admin Access (?HANUMAN exact uppercase match only)
    if (new URLSearchParams(window.location.search).has('HANUMAN')) {
      document.getElementById('adminModal').classList.remove('hidden');
    }

    function getNextCode() {
      let maxNum = 100;
      products.forEach(p => { const m = String(p.code || '').match(/\\d+/); if (m) maxNum = Math.max(maxNum, Number(m[0])); });
      return '#' + (maxNum + 1);
    }

    document.getElementById('closeAdminBtn').onclick = () => document.getElementById('adminModal').classList.add('hidden');
    document.getElementById('addForm').onsubmit = async (e) => {
      e.preventDefault();
      const dealPrice = Math.round(Number(document.getElementById('fPrice').value));
      const rawMrp = Number(document.getElementById('fMrp').value);
      const mrp = Number.isFinite(rawMrp) && rawMrp > dealPrice ? Math.round(rawMrp) : dealPrice;
      const allPhotoVals = [...document.querySelectorAll('#photoInputsWrap input')].map(el => el.value.trim());
      const mainImg = safeUrl(allPhotoVals[0]);
      if (mainImg === '#') { toast('Enter a valid Main Photo URL.', true); return; }
      const extras = allPhotoVals.slice(1).map(safeUrl).filter(u => u !== '#' && u !== mainImg);
      const taggedLink = appendAmazonTag(document.getElementById('fLink').value);
      const payload = {
        code: getNextCode(),
        title: document.getElementById('fTitle').value.trim(),
        image_url: mainImg,
        extra_images: [...new Set(extras)],
        price: dealPrice,
        original_price: mrp,
        body_fit: 'All',
        platform: detectPlatform(taggedLink),
        highlight: '',
        affiliate_link: taggedLink
      };
      const { error } = await db.from('products').insert([payload]);
      if (error) toast(error.message, true);
      else { toast('Product ' + payload.code + ' published.'); e.target.reset(); extraPhotoFieldCount = 5; renderPhotoInputs(); fetchProducts(); }
    };

    const s1 = document.getElementById('searchInput');
    const s2 = document.getElementById('mobileSearchInput');
    const setQ = (v) => { searchQuery = v; s1.value = v; s2.value = v; renderProducts(); };
    s1.oninput = (e) => setQ(e.target.value);
    s2.oninput = (e) => setQ(e.target.value);
    document.getElementById('yr').textContent = new Date().getFullYear();

    renderQuickFilters();
    renderPhotoInputs();
    fetchProducts();
  </script>
</body>
</html>`;
}
