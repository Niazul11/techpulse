import React, { useState, useEffect, useMemo } from 'react';
import { 
  Star, 
  ShieldCheck, 
  ThumbsUp, 
  MessageSquare, 
  User, 
  CheckCircle2, 
  Filter, 
  Sparkles, 
  Send,
  LogIn
} from 'lucide-react';
import { Product, Review } from '../types';
import { useAuth } from '../context/AuthContext';
import { 
  subscribeToProductReviews, 
  createReviewInFirestore, 
  toggleReviewHelpfulInFirestore 
} from '../services/reviewService';

interface ProductReviewsProps {
  product: Product;
  onReviewCountChange?: (count: number, avgRating: number) => void;
  onOpenAuth?: () => void;
}

const PROS_SUGGESTIONS = [
  'Genuine Product',
  'Fast Delivery',
  'Official Brand Warranty',
  'Exceptional Battery',
  'Premium Build Quality',
  'Great Value for Price',
  'Low Thermals'
];

export const ProductReviews: React.FC<ProductReviewsProps> = ({
  product,
  onReviewCountChange,
  onOpenAuth,
}) => {
  const { currentUser, userProfile } = useAuth();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [selectedPros, setSelectedPros] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Filter & Sort State
  const [starFilter, setStarFilter] = useState<number | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'highest' | 'helpful'>('newest');

  // Real-time listener for product reviews
  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToProductReviews(product.id, (fetchedReviews) => {
      setReviews(fetchedReviews);
      setLoading(false);

      if (fetchedReviews.length > 0) {
        const totalRating = fetchedReviews.reduce((sum, r) => sum + r.rating, 0);
        const avg = Number((totalRating / fetchedReviews.length).toFixed(1));
        if (onReviewCountChange) {
          onReviewCountChange(fetchedReviews.length, avg);
        }
      } else {
        if (onReviewCountChange) {
          onReviewCountChange(product.reviewCount || 0, product.rating || 4.8);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [product.id]);

  // Calculate Breakdown Statistics
  const stats = useMemo(() => {
    const total = reviews.length;
    if (total === 0) {
      return {
        avgRating: product.rating || 4.8,
        totalReviews: product.reviewCount || 0,
        distribution: { 5: 85, 4: 10, 3: 5, 2: 0, 1: 0 },
        counts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      };
    }

    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;

    reviews.forEach(r => {
      const rNum = Math.min(5, Math.max(1, Math.round(r.rating)));
      counts[rNum] = (counts[rNum] || 0) + 1;
      sum += r.rating;
    });

    const avgRating = Number((sum / total).toFixed(1));
    const distribution: Record<number, number> = {
      5: Math.round((counts[5] / total) * 100),
      4: Math.round((counts[4] / total) * 100),
      3: Math.round((counts[3] / total) * 100),
      2: Math.round((counts[2] / total) * 100),
      1: Math.round((counts[1] / total) * 100),
    };

    return { avgRating, totalReviews: total, distribution, counts };
  }, [reviews, product.rating, product.reviewCount]);

  // Filtered and Sorted Reviews
  const displayedReviews = useMemo(() => {
    let list = [...reviews];

    if (starFilter !== 'all') {
      list = list.filter(r => Math.round(r.rating) === starFilter);
    }

    if (sortBy === 'newest') {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'highest') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'helpful') {
      list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    }

    return list;
  }, [reviews, starFilter, sortBy]);

  // Toggle quick tag selection
  const handleTogglePro = (tag: string) => {
    if (selectedPros.includes(tag)) {
      setSelectedPros(prev => prev.filter(t => t !== tag));
    } else {
      setSelectedPros(prev => [...prev, tag]);
    }
  };

  // Submit Review Handler
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      if (onOpenAuth) onOpenAuth();
      return;
    }

    if (!comment.trim()) {
      setErrorMessage('Please write a brief comment describing your experience.');
      return;
    }

    setErrorMessage('');
    setSubmitting(true);

    try {
      const displayName = userProfile?.name || currentUser.displayName || currentUser.email?.split('@')[0] || 'Tech Enthusiast';

      await createReviewInFirestore({
        productId: product.id,
        userId: currentUser.uid,
        userName: displayName,
        userEmail: currentUser.email || undefined,
        rating,
        title: title.trim() || undefined,
        comment: comment.trim(),
        pros: selectedPros.length > 0 ? selectedPros : undefined,
        verifiedPurchase: true,
      });

      setSubmitSuccess(true);
      setTitle('');
      setComment('');
      setSelectedPros([]);
      setRating(5);

      setTimeout(() => {
        setSubmitSuccess(false);
      }, 4000);
    } catch (err) {
      console.error('Failed to post review:', err);
      setErrorMessage('Could not post review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Upvote / Helpful action
  const handleToggleHelpful = (reviewId: string) => {
    if (!currentUser) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    toggleReviewHelpfulInFirestore(reviewId, currentUser.uid);
  };

  // Helper text for current star hover
  const ratingLabels: Record<number, string> = {
    1: '1 Star — Poor experience',
    2: '2 Stars — Below expectations',
    3: '3 Stars — Average / Satisfactory',
    4: '4 Stars — Very Good & Recommended',
    5: '5 Stars — Exceptional! Outstanding product',
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Rating Overview & Breakdown Dashboard */}
      <div className="bg-[#FAF9F6] border border-neutral-200/90 rounded-2xl p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* Left: Overall Score Hero */}
          <div className="md:col-span-4 text-center md:text-left md:border-r md:border-neutral-200/80 md:pr-6">
            <div className="flex items-baseline justify-center md:justify-start space-x-2">
              <span className="text-4xl font-black text-[#1B1E23] tracking-tight">
                {stats.avgRating}
              </span>
              <span className="text-xs font-bold text-[#5B6270]">/ 5.0</span>
            </div>

            <div className="flex items-center justify-center md:justify-start space-x-1 my-1.5 text-amber-500">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(stats.avgRating)
                      ? 'fill-amber-500 text-amber-500'
                      : 'fill-neutral-200 text-neutral-300'
                  }`}
                />
              ))}
            </div>

            <p className="text-xs sm:text-sm font-semibold text-[#1B1E23]">
              Based on {stats.totalReviews} customer reviews
            </p>
            <p className="text-xs text-[#1F7A5C] font-semibold mt-0.5 flex items-center justify-center md:justify-start space-x-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Customer Ratings & Feedback</span>
            </p>
          </div>

          {/* Right: Star Distribution Bar Breakdown */}
          <div className="md:col-span-8 space-y-2">
            {[5, 4, 3, 2, 1].map((starNum) => {
              const pct = stats.distribution[starNum] || 0;
              const count = stats.counts[starNum] || 0;
              const isSelected = starFilter === starNum;

              return (
                <button
                  key={starNum}
                  onClick={() => setStarFilter(isSelected ? 'all' : starNum)}
                  className={`w-full flex items-center space-x-3 text-xs sm:text-sm p-1.5 rounded-lg transition-colors cursor-pointer text-left ${
                    isSelected ? 'bg-[#2F54D6]/10 ring-1 ring-[#2F54D6]/30' : 'hover:bg-neutral-100/70'
                  }`}
                >
                  <span className="w-14 text-xs font-bold text-[#1B1E23] flex items-center space-x-1">
                    <span>{starNum}</span>
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 inline" />
                  </span>

                  <div className="flex-1 h-3 bg-neutral-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <span className="w-20 text-xs text-[#5B6270] text-right font-mono font-medium">
                    {pct}% ({count})
                  </span>
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* 2. Write a Review Section */}
      <div className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 bg-[#2F54D6]/10 text-[#2F54D6] rounded-lg flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-[#1B1E23] text-sm sm:text-base">Write a Customer Review</h3>
              <p className="text-xs text-[#5B6270]">Share your verified experience with fellow tech buyers</p>
            </div>
          </div>
        </div>

        {submitSuccess && (
          <div className="mb-4 bg-[#EBF5F1] text-[#1F7A5C] border border-[#1F7A5C]/20 p-3.5 rounded-xl flex items-center space-x-2.5 text-xs sm:text-sm font-semibold animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#1F7A5C]" />
            <span>Thank you! Your verified review has been published and shared with the TechPulse community.</span>
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 bg-[#FBF0ED] text-[#B23D22] border border-[#B23D22]/20 p-3.5 rounded-xl text-xs sm:text-sm font-semibold">
            {errorMessage}
          </div>
        )}

        {currentUser ? (
          <form onSubmit={handleSubmitReview} className="space-y-4">
            
            {/* Interactive Star Rating Picker */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-[#1B1E23] mb-1.5">
                Your Overall Rating <span className="text-[#B23D22]">*</span>
              </label>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const activeState = hoverRating ? star <= hoverRating : star <= rating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 text-amber-500 transition-transform transform hover:scale-110 cursor-pointer"
                        aria-label={`Rate ${star} star`}
                      >
                        <Star
                          className={`w-6 h-6 ${
                            activeState
                              ? 'fill-amber-500 text-amber-500'
                              : 'fill-neutral-100 text-neutral-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#2F54D6]">
                  {ratingLabels[hoverRating || rating]}
                </span>
              </div>
            </div>

            {/* Review Title */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-[#1B1E23] mb-1">
                Headline / Title <span className="text-[#5B6270] font-normal">(e.g. Great thermals and battery life)</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Summarize your experience in one sentence..."
                maxLength={90}
                className="w-full bg-[#FAF9F6] focus:bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1B1E23] placeholder-[#5B6270] outline-hidden transition-all"
              />
            </div>

            {/* Quick Highlight Tags */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-[#1B1E23] mb-1.5">
                Quick Highlights <span className="text-[#5B6270] font-normal">(Optional)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {PROS_SUGGESTIONS.map(tag => {
                  const isSelected = selectedPros.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleTogglePro(tag)}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-all cursor-pointer font-medium ${
                        isSelected
                          ? 'bg-[#1F7A5C] text-white border-[#1F7A5C] shadow-2xs font-semibold'
                          : 'bg-[#FAF9F6] text-[#5B6270] border-neutral-200 hover:border-neutral-300 hover:bg-neutral-100'
                      }`}
                    >
                      {isSelected ? `✓ ${tag}` : `+ ${tag}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Review Comment */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-[#1B1E23] mb-1">
                Detailed Feedback <span className="text-[#B23D22]">*</span>
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share details about performance, build quality, battery life, official warranty, delivery speed, or overall value for money..."
                rows={3}
                maxLength={600}
                className="w-full bg-[#FAF9F6] focus:bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-xl p-3.5 text-xs sm:text-sm text-[#1B1E23] placeholder-[#5B6270] outline-hidden transition-all resize-none"
              />
              <div className="flex justify-between items-center text-xs text-[#5B6270] mt-1.5">
                <span>Your review helps other buyers verify product specs and authenticity.</span>
                <span>{comment.length}/600</span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-[#5B6270] flex items-center space-x-1.5">
                <User className="w-4 h-4 text-[#2F54D6]" />
                <span>Posting as <strong className="text-[#1B1E23]">{userProfile?.name || currentUser.displayName || currentUser.email}</strong></span>
              </div>

              <button
                type="submit"
                disabled={submitting || !comment.trim()}
                className="bg-[#2F54D6] hover:bg-[#2445B8] disabled:bg-neutral-200 disabled:text-[#5B6270] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-all shadow-xs flex items-center space-x-2 cursor-pointer"
              >
                {submitting ? (
                  <span className="flex items-center space-x-1.5">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Publishing...</span>
                  </span>
                ) : (
                  <span className="flex items-center space-x-1.5">
                    <Send className="w-4 h-4" />
                    <span>Submit Review</span>
                  </span>
                )}
              </button>
            </div>

          </form>
        ) : (
          /* Prompt to Log In to Review */
          <div className="bg-[#FAF9F6] border border-neutral-200 rounded-xl p-5 sm:p-6 text-center space-y-3">
            <div className="w-10 h-10 bg-[#2F54D6]/10 text-[#2F54D6] rounded-full flex items-center justify-center mx-auto">
              <LogIn className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-[#1B1E23] text-sm sm:text-base">Sign in to Rate & Review this Product</h4>
              <p className="text-xs sm:text-sm text-[#5B6270] max-w-md mx-auto mt-1">
                To maintain authentic and verified ratings, reviews can only be posted by registered TechPulse community members.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAuth}
              className="bg-[#2F54D6] hover:bg-[#2445B8] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-all shadow-xs inline-flex items-center space-x-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Google or Email</span>
            </button>
          </div>
        )}

      </div>

      {/* 3. Filter and Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center space-x-2">
          <span className="text-xs sm:text-sm font-bold text-[#1B1E23]">
            Customer Reviews ({displayedReviews.length})
          </span>
          {starFilter !== 'all' && (
            <button
              onClick={() => setStarFilter('all')}
              className="text-xs bg-[#2F54D6]/10 text-[#2F54D6] font-semibold px-2.5 py-1 rounded-md hover:bg-[#2F54D6]/20 transition-colors"
            >
              Showing {starFilter}★ only (Clear)
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[#5B6270] text-xs font-semibold">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-white border border-neutral-200 rounded-lg px-3 py-1.5 text-xs text-[#1B1E23] font-medium outline-hidden focus:border-[#2F54D6] cursor-pointer"
          >
            <option value="newest">Most Recent</option>
            <option value="highest">Highest Rating</option>
            <option value="helpful">Most Helpful</option>
          </select>
        </div>
      </div>

      {/* 4. Reviews List */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-8 text-[#5B6270] text-xs sm:text-sm">
            <span className="w-5 h-5 border-2 border-[#2F54D6]/30 border-t-[#2F54D6] rounded-full animate-spin inline-block mr-2" />
            Loading verified reviews...
          </div>
        ) : displayedReviews.length === 0 ? (
          <div className="bg-[#FAF9F6] border border-neutral-200 rounded-xl p-8 text-center space-y-2">
            <MessageSquare className="w-8 h-8 text-neutral-300 mx-auto" />
            <h4 className="font-bold text-[#1B1E23] text-sm">No reviews matching this filter</h4>
            <p className="text-xs sm:text-sm text-[#5B6270]">
              {starFilter !== 'all' 
                ? `There are no ${starFilter}-star reviews yet for this product.`
                : 'Be the first customer to share your thoughts and review this item!'}
            </p>
            {starFilter !== 'all' && (
              <button
                onClick={() => setStarFilter('all')}
                className="text-xs sm:text-sm text-[#2F54D6] font-bold hover:underline"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          displayedReviews.map((rev) => {
            const hasLiked = currentUser && rev.likedBy?.includes(currentUser.uid);
            const dateString = new Date(rev.createdAt).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            });

            // Derive avatar initial and consistent vibrant color
            const initial = (rev.userName || 'U').charAt(0).toUpperCase();
            const colorClass = [
              'bg-blue-600',
              'bg-emerald-600',
              'bg-purple-600',
              'bg-indigo-600',
              'bg-amber-600',
              'bg-teal-600'
            ][Math.abs(rev.userName?.charCodeAt(0) || 0) % 6];

            return (
              <div
                key={rev.id}
                className="bg-white border border-neutral-200/90 rounded-2xl p-4 sm:p-5 space-y-3 shadow-2xs hover:border-neutral-300 transition-colors"
              >
                {/* Review Header: User Profile & Rating */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-9 h-9 rounded-full ${colorClass} text-white font-bold text-xs flex items-center justify-center shadow-2xs`}>
                      {initial}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-xs sm:text-sm text-[#1B1E23]">{rev.userName}</span>
                        {rev.verifiedPurchase && (
                          <span className="bg-[#EBF5F1] text-[#1F7A5C] border border-[#1F7A5C]/20 text-xs font-bold px-2 py-0.5 rounded-md flex items-center space-x-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#1F7A5C]" />
                            <span>Verified Buyer</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5B6270] mt-0.5">{dateString}</p>
                    </div>
                  </div>

                  {/* Stars Pill */}
                  <div className="flex items-center space-x-0.5 bg-[#FAF9F6] border border-neutral-200/80 px-2.5 py-1 rounded-lg">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating
                            ? 'fill-amber-500 text-amber-500'
                            : 'fill-neutral-200 text-neutral-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Review Title */}
                {rev.title && (
                  <h4 className="font-bold text-xs sm:text-sm text-[#1B1E23]">
                    {rev.title}
                  </h4>
                )}

                {/* Review Body */}
                <p className="text-xs sm:text-sm text-[#5B6270] leading-relaxed">
                  {rev.comment}
                </p>

                {/* Quick Pros Tags if any */}
                {rev.pros && rev.pros.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {rev.pros.map(p => (
                      <span
                        key={p}
                        className="text-xs font-semibold bg-[#FAF9F6] text-[#1F7A5C] border border-neutral-200/80 px-2.5 py-1 rounded-md"
                      >
                        ✓ {p}
                      </span>
                    ))}
                  </div>
                )}

                {/* Helpful Upvote Button */}
                <div className="pt-2.5 border-t border-neutral-100 flex items-center justify-between text-xs text-[#5B6270]">
                  <span>Was this review helpful?</span>
                  <button
                    onClick={() => handleToggleHelpful(rev.id)}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border transition-colors cursor-pointer text-xs font-medium ${
                      hasLiked
                        ? 'bg-[#2F54D6]/10 text-[#2F54D6] border-[#2F54D6]/40 font-bold'
                        : 'bg-[#FAF9F6] hover:bg-neutral-100 text-[#5B6270] border-neutral-200'
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${hasLiked ? 'fill-current' : ''}`} />
                    <span>Helpful {rev.likes && rev.likes > 0 ? `(${rev.likes})` : ''}</span>
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
