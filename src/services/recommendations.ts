import { Product, RecommendationResult } from '../types';

interface UserActivityContext {
  wishlistIds?: string[];
  cartProductIds?: string[];
  viewedCategorySlugs?: string[];
  recentlyViewedProductIds?: string[];
}

/**
 * Isolated, explainable recommendation scoring engine.
 * Calculates affinity scores for candidates against a target product or user activity profile.
 */
export function getProductRecommendations(
  targetProduct: Product,
  allProducts: Product[],
  limit = 4,
  userContext?: UserActivityContext
): RecommendationResult[] {
  const candidates = allProducts.filter(p => p.id !== targetProduct.id);

  const scoredCandidates: RecommendationResult[] = candidates.map(candidate => {
    let score = 0;
    const reasons: string[] = [];

    // 1. Same Category affinity (+40)
    if (candidate.category === targetProduct.category) {
      score += 40;
      reasons.push('Same category');
    }

    // 2. Same Brand affinity (+25)
    if (candidate.brand === targetProduct.brand) {
      score += 25;
      reasons.push(`More from ${candidate.brand}`);
    }

    // 3. Price Similarity (+20 if within 25% budget)
    const priceRatio = candidate.price / targetProduct.price;
    if (priceRatio >= 0.75 && priceRatio <= 1.25) {
      score += 20;
      reasons.push('Similar price tier');
    }

    // 4. Specification Overlap (+15 if shared key spec values like 16GB RAM, 120Hz, RTX, OLED)
    if (candidate.specs && targetProduct.specs) {
      let specMatchCount = 0;
      const targetSpecValues = Object.values(targetProduct.specs).filter(Boolean) as string[];
      
      for (const [key, candidateVal] of Object.entries(candidate.specs)) {
        if (!candidateVal) continue;
        const targetVal = targetProduct.specs[key];
        if (targetVal && candidateVal.toLowerCase().includes(targetVal.toLowerCase())) {
          specMatchCount++;
        } else if (
          targetSpecValues.some(tv => 
            tv.toLowerCase().includes('120hz') && candidateVal.toLowerCase().includes('120hz') ||
            tv.toLowerCase().includes('16gb') && candidateVal.toLowerCase().includes('16gb') ||
            tv.toLowerCase().includes('snapdragon') && candidateVal.toLowerCase().includes('snapdragon') ||
            tv.toLowerCase().includes('oled') && candidateVal.toLowerCase().includes('oled') ||
            tv.toLowerCase().includes('rtx') && candidateVal.toLowerCase().includes('rtx')
          )
        ) {
          specMatchCount++;
        }
      }

      if (specMatchCount > 0) {
        score += Math.min(15, specMatchCount * 5);
        reasons.push('Matching technical specs');
      }
    }

    // 5. Popularity / Rating boost (+10)
    if (candidate.rating >= 4.8) {
      score += 10;
      reasons.push('Top customer rating');
    }

    // 6. User Personalization Boost (+15)
    if (userContext) {
      if (userContext.wishlistIds?.includes(candidate.id)) {
        score += 15;
        reasons.push('Saved in your Wishlist');
      }
      if (userContext.viewedCategorySlugs?.includes(candidate.category)) {
        score += 10;
        reasons.push('Matches recent browsing');
      }
    }

    // Construct primary human-readable explanation tag
    const primaryReason = reasons.length > 0 ? reasons.slice(0, 2).join(' • ') : 'Recommended for you';

    return {
      product: candidate,
      score,
      reason: primaryReason,
    };
  });

  // Sort by score descending and return top matches
  return scoredCandidates
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
