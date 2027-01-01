import {
  ITEM_SLOTS,
  type FaceShape,
  type ItemSlot,
  type Product,
  type SkinTone,
  type StyleAnalysisResult,
  type StyleType,
  type UserBodyType,
} from '../types';

const COLOR_BY_TONE: Record<SkinTone, string[]> = {
  Fair: ['Navy Blue', 'Emerald Green', 'Charcoal', 'Burgundy'],
  Wheatish: ['Olive Green', 'Royal Blue', 'Off-White', 'Rust Brown'],
  Dusky: ['Mustard Gold', 'Crisp White', 'Cobalt Blue', 'Teal'],
  Deep: ['Ivory', 'Wine Red', 'Sage Green', 'Champagne'],
};

const HAIR_TIP_BY_FACE: Record<FaceShape, string> = {
  Oval: 'Versatile shape — try a textured crop or classic side part with a clean short beard.',
  Round: 'Add height on top (pompadour or quiff) with sharper, tapered cheek lines on the beard.',
  Square: 'Keep sides tight with medium volume on top and lightly rounded beard edges.',
  Diamond: 'Balance cheekbones with a soft textured fringe and a fuller chin beard or stubble.',
};

const FIT_TIP_BY_BODY: Record<UserBodyType, string> = {
  Slim: 'Structured layers, textured fabrics, and slim-tapered bottoms add balanced visual width.',
  Athletic: 'Tailored slim-regular fits highlight shoulder lines cleanly without feeling tight.',
  Broad: 'Breathable regular fits, darker monochrome tops, and straight-leg trousers keep lines sharp.',
};

const SLOT_NOTES_BY_STYLE: Record<StyleType, Record<ItemSlot, string>> = {
  Traditional: {
    Topwear: 'Richly textured kurta or Nehru jacket layered neatly over crisp fabric.',
    Bottomwear: 'Tapered churidar or crisp ivory straight-fit pyjama.',
    Watch: 'Classic metallic or brown leather dress watch with slim dial.',
    Shoes: 'Handcrafted tan mojari, jutti, or polished leather loafer.',
    Accessories: 'Minimalist pocket square, brooch, or subtle beaded bracelet.',
  },
  Formal: {
    Topwear: 'Crisp wrinkle-free button-down shirt or tailored single-breasted blazer.',
    Bottomwear: 'Clean flat-front ankle-length tailored trousers.',
    Watch: 'Minimalist analog chronograph with stainless steel or leather strap.',
    Shoes: 'Polished dark derby, oxford, or sleek penny loafer.',
    Accessories: 'Matching leather belt and understated metal cuff or tie bar.',
  },
  Casual: {
    Topwear: 'Oversized heavyweight tee, relaxed overshirt, or crisp denim layer.',
    Bottomwear: 'Relaxed straight-fit cargo, selvedge denim, or clean chino.',
    Watch: 'Sporty analog-digital or minimalist matte strap everyday watch.',
    Shoes: 'Clean white low-top court sneakers or suede retro runners.',
    Accessories: 'Minimal chain, classic sunglasses, or compact crossbody bag.',
  },
  Party: {
    Topwear: 'Satin-finish open-collar shirt, dark Cuban collar, or structured black jacket.',
    Bottomwear: 'Sleek dark tapered trousers or jet-black fitted denim.',
    Watch: 'Bold dark-dial bracelet watch with brushed metallic finish.',
    Shoes: 'Chelsea boots, sleek black loafers, or crisp monochrome sneakers.',
    Accessories: 'Signet ring, subtle pendant chain, or fresh evening fragrance.',
  },
};

/**
 * Generates instant, smart local styling guidance when no photo is analyzed
 * or when using manual Face/Skin/Body selection offline.
 */
export function buildLocalStyleAnalysis(
  faceShape: FaceShape,
  skinTone: SkinTone,
  bodyType: UserBodyType,
  styleType: StyleType
): StyleAnalysisResult {
  const vibeMap: Record<StyleType, string> = {
    Traditional: 'Refined festive elegance balancing rich tones with crisp modern tailoring.',
    Formal: 'Sharp boardroom-ready precision with timeless neutral layering.',
    Casual: 'Effortless everyday street balance pairing clean silhouettes with fresh sneakers.',
    Party: 'High-contrast evening polish designed to stand out cleanly under night lighting.',
  };

  return {
    faceShape,
    skinTone,
    bodyType,
    overallVibe: vibeMap[styleType],
    recommendedColors: COLOR_BY_TONE[skinTone] || COLOR_BY_TONE.Wheatish,
    hairAndBeardTip: HAIR_TIP_BY_FACE[faceShape] || HAIR_TIP_BY_FACE.Oval,
    fitTip: FIT_TIP_BY_BODY[bodyType] || FIT_TIP_BY_BODY.Athletic,
    slotNotes: SLOT_NOTES_BY_STYLE[styleType] || SLOT_NOTES_BY_STYLE.Casual,
  };
}

/**
 * Matches real Supabase products into the 5 head-to-toe outfit slots
 * (`Topwear`, `Bottomwear`, `Watch`, `Shoes`, `Accessories`) while respecting
 * the chosen style, body fit, and total look budget.
 */
export function matchFullLookProducts(
  products: Product[],
  styleType: StyleType,
  bodyType: string,
  maxTotalBudget: number | null
): {
  matched: Partial<Record<ItemSlot, Product>>;
  totalCost: number;
  matchedCount: number;
} {
  const normalizedBody = bodyType.toLowerCase().includes('broad')
    ? 'Broad'
    : bodyType.toLowerCase().includes('slim')
      ? 'Slim'
      : 'Athletic';

  const result: Partial<Record<ItemSlot, Product>> = {};
  let runningTotal = 0;

  for (const slot of ITEM_SLOTS) {
    // 1. Candidates matching this slot (fallback: infer from title if legacy row lacks item_slot)
    const slotCandidates = products.filter((p) => {
      if (p.item_slot) return p.item_slot === slot;
      const lower = `${p.title} ${p.category || ''}`.toLowerCase();
      if (slot === 'Watch') return lower.includes('watch');
      if (slot === 'Shoes') return /shoe|sneaker|boot|loafer|mojari|jutti/.test(lower);
      if (slot === 'Bottomwear') return /pant|jean|trouser|chino|cargo|pyjama|short/.test(lower);
      if (slot === 'Topwear') return /shirt|tee|t-shirt|kurta|jacket|hoodie|blazer|top/.test(lower);
      return /belt|glass|bag|chain|bracelet|wallet|perfume|accessor|headphone|earbud/.test(lower);
    });

    if (slotCandidates.length === 0) continue;

    // Score candidates by style_type match, body_fit match, and discount value
    const scored = [...slotCandidates]
      .map((item) => {
        let score = 0;
        if (item.style_type === styleType || item.category === styleType) score += 10;
        if (!item.body_fit || item.body_fit === 'All' || item.body_fit === normalizedBody) {
          score += 5;
        }
        const discount =
          item.original_price > item.price
            ? ((item.original_price - item.price) / item.original_price) * 100
            : 0;
        score += discount * 0.05;
        return { item, score };
      })
      .sort((a, b) => b.score - a.score || a.item.price - b.item.price);

    if (maxTotalBudget === null) {
      result[slot] = scored[0].item;
      runningTotal += Number(scored[0].item.price) || 0;
    } else {
      // Try highest-scored item that fits remaining budget; fallback to cheapest in slot if fits
      const remaining = maxTotalBudget - runningTotal;
      const withinBudget = scored.find((s) => Number(s.item.price) <= remaining);
      if (withinBudget) {
        result[slot] = withinBudget.item;
        runningTotal += Number(withinBudget.item.price) || 0;
      } else {
        const cheapest = [...slotCandidates].sort((a, b) => Number(a.price) - Number(b.price))[0];
        if (cheapest && Number(cheapest.price) <= remaining) {
          result[slot] = cheapest;
          runningTotal += Number(cheapest.price) || 0;
        }
      }
    }
  }

  return {
    matched: result,
    totalCost: runningTotal,
    matchedCount: Object.keys(result).length,
  };
}
