import SearchGridItem from "../components/Search/SearchGridItem";
import { SEARCH_GIGS_ROUTE, HOST } from "../utils/constants";
import axios from "axios";
import { useRouter } from "next/router";
import { useStateProvider } from "../context/StateContext";
import { reducerCases } from "../context/constants";
import React, { useEffect, useState, useRef } from "react";
import { FiFilter, FiChevronDown, FiClock, FiDollarSign, FiX, FiInfo, FiSliders } from "react-icons/fi";

const categories = [
  "Graphic Design",
  "Digital Marketing",
  "Writing & Translation",
  "Video & Animation",
  "Music & Audio",
  "Programming & Tech",
  "Business",
  "Lifestyle",
  "Data",
  "Photography",
];

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm p-4 flex flex-col gap-4 animate-pulse">
    <div className="aspect-square bg-gray-200 rounded-xl w-full"></div>
    <div className="h-4 bg-gray-200 rounded w-1/3"></div>
    <div className="h-6 bg-gray-200 rounded w-3/4"></div>
    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
    <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
      <div className="h-5 bg-gray-200 rounded w-1/4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
    </div>
  </div>
);

function Search() {
  const router = useRouter();
  const { category, q } = router.query;
  const [{ userInfo, isSeller }, dispatch] = useStateProvider();
  const [favoriteIds, setFavoriteIds] = useState([]);

  // Fetch user favorites
  useEffect(() => {
    const fetchFavoriteIds = async () => {
      if (userInfo && !isSeller) {
        try {
          const { data } = await axios.get(`${HOST}/api/gigs/get-favorite-ids`, {
            withCredentials: true,
          });
          setFavoriteIds(data.favoriteIds || []);
        } catch (err) {
          console.error("Error fetching favorite ids:", err);
        }
      }
    };
    fetchFavoriteIds();
  }, [userInfo, isSeller]);

  const handleToggleFavorite = async (gigId) => {
    if (!userInfo) {
      dispatch({
        type: reducerCases.TOGGLE_LOGIN_MODAL,
        showLoginModal: true,
      });
      return;
    }
    try {
      const { data } = await axios.post(
        `${HOST}/api/gigs/toggle-favorite/${gigId}`,
        {},
        { withCredentials: true }
      );
      if (data.favorited) {
        setFavoriteIds((prev) => [...prev, gigId]);
      } else {
        setFavoriteIds((prev) => prev.filter((id) => id !== gigId));
      }
    } catch (err) {
      console.error("Error toggling favorite:", err);
    }
  };

  // Search Results State
  const [gigs, setGigs] = useState(undefined);
  const [loading, setLoading] = useState(false);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState("");
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [sortBy, setSortBy] = useState("relevance");

  // Mobile Filter Panel Toggle
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Sync category and search query from router
  useEffect(() => {
    if (category) {
      setSelectedCategory(category);
    } else {
      setSelectedCategory("");
    }
  }, [category]);

  // Main Data Fetcher
  const fetchGigsData = async () => {
    try {
      setLoading(true);
      const params = {};
      
      if (q) params.searchTerm = q;
      if (selectedCategory && selectedCategory !== "all") params.category = selectedCategory;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (deliveryTime) params.deliveryTime = deliveryTime;
      if (sortBy && sortBy !== "rating-desc") params.sortBy = sortBy; // Backend handles sorting except rating-desc

      const { data } = await axios.get(SEARCH_GIGS_ROUTE, { params });
      let results = data.gigs || [];

      // Sort by rating on client side as rating is a dynamically computed value
      if (sortBy === "rating-desc") {
        results = [...results].sort((a, b) => {
          const ratingA = calculateAverageRating(a);
          const ratingB = calculateAverageRating(b);
          return ratingB - ratingA;
        });
      }

      setGigs(results);
    } catch (err) {
      console.error("Error fetching gigs on search page:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Trigger fetching when parameters change
    if (router.isReady) {
      fetchGigsData();
    }
  }, [q, selectedCategory, minPrice, maxPrice, deliveryTime, sortBy, router.isReady]);

  const calculateAverageRating = (gig) => {
    if (!gig.reviews?.length) return 0;
    const sum = gig.reviews.reduce((acc, r) => acc + r.rating, 0);
    return sum / gig.reviews.length;
  };

  const handleApplyBudget = (e) => {
    e.preventDefault();
    setMinPrice(minPriceInput);
    setMaxPrice(maxPriceInput);
  };

  const handleClearBudget = () => {
    setMinPriceInput("");
    setMaxPriceInput("");
    setMinPrice("");
    setMaxPrice("");
  };

  const handleResetFilters = () => {
    setSelectedCategory("");
    setDeliveryTime("");
    setMinPriceInput("");
    setMaxPriceInput("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("relevance");
    
    // Clear route parameters but keep search query q
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`, undefined, { shallow: true });
    } else {
      router.push(`/search`, undefined, { shallow: true });
    }
  };

  // Helper to check if any filters are active
  const isAnyFilterActive =
    selectedCategory ||
    minPrice ||
    maxPrice ||
    deliveryTime ||
    sortBy !== "relevance";

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Results Info & Title */}
        <div className="mb-8 border-b border-gray-100 pb-6">
          <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">
            {q ? (
              <>
                Search Results for <span className="text-[#F97316]">"{q}"</span>
              </>
            ) : selectedCategory ? (
              <>
                Services in <span className="text-[#F97316]">{selectedCategory}</span>
              </>
            ) : (
              "Explore Services"
            )}
          </h1>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">
              {gigs !== undefined ? `${gigs.length} services available` : "Finding services..."}
            </p>
            
            {/* Sort & Mobile Filters Button */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="py-2 pl-3 pr-8 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#F97316] cursor-pointer"
                >
                  <option value="relevance">Relevance</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="rating-desc">Best Rating</option>
                </select>
              </div>

              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setShowMobileFilters(!showMobileFilters)}
                className="md:hidden flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:border-[#F97316]"
              >
                <FiSliders className="w-4 h-4" />
                Filters
              </button>
            </div>
          </div>
        </div>

        {/* Main Columns Container */}
        <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* 1. Desktop Sidebar Filter Panel */}
          <aside className="hidden md:block w-64 shrink-0 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm sticky top-32">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-50">
              <h2 className="font-bold text-gray-900 flex items-center gap-2">
                <FiFilter className="text-[#F97316]" />
                Filters
              </h2>
              {isAnyFilterActive && (
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-[#F97316] hover:text-[#EA580C] hover:underline"
                >
                  Reset All
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="mb-6 pb-5 border-b border-gray-50">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Category</h3>
              <div className="flex flex-col gap-2 max-h-52 overflow-y-auto pr-2 scrollbar-thin">
                <button
                  onClick={() => setSelectedCategory("")}
                  className={`text-left text-sm py-1.5 px-3 rounded-lg font-medium transition-all ${
                    !selectedCategory
                      ? "bg-orange-50 text-[#F97316]"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-left text-sm py-1.5 px-3 rounded-lg font-medium transition-all ${
                      selectedCategory === cat
                        ? "bg-orange-50 text-[#F97316]"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Budget Filter */}
            <div className="mb-6 pb-5 border-b border-gray-50">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Budget (LKR)</h3>
              <form onSubmit={handleApplyBudget} className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#F97316]"
                  />
                  <span className="text-gray-400 text-xs">to</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#F97316]"
                  />
                </div>
                <div className="flex gap-2 mt-1">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 bg-[#F97316] text-white rounded-lg text-xs font-bold hover:bg-[#EA580C] transition-colors"
                  >
                    Apply
                  </button>
                  {(minPrice || maxPrice) && (
                    <button
                      type="button"
                      onClick={handleClearBudget}
                      className="px-2 py-1.5 border border-gray-200 rounded-lg text-xs font-bold text-gray-500 hover:bg-gray-50"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Delivery Time Filter */}
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Delivery Time</h3>
              <div className="flex flex-col gap-2">
                {[
                  { label: "Anytime", value: "" },
                  { label: "Express 24H", value: "1" },
                  { label: "Up to 3 days", value: "3" },
                  { label: "Up to 7 days", value: "7" },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setDeliveryTime(option.value)}
                    className={`text-left text-sm py-1.5 px-3 rounded-lg font-medium transition-all ${
                      deliveryTime === option.value
                        ? "bg-orange-50 text-[#F97316]"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* 2. Mobile Filters Overlay Panel */}
          {showMobileFilters && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm md:hidden flex justify-end">
              <div className="w-80 bg-white h-full p-6 shadow-2xl overflow-y-auto flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                    <h2 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                      <FiFilter className="text-[#F97316]" />
                      Filters
                    </h2>
                    <button
                      onClick={() => setShowMobileFilters(false)}
                      className="p-1 rounded-full border border-gray-200 text-gray-500 hover:bg-gray-50"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Mobile Category */}
                  <div className="mb-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Category</h3>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedCategory("")}
                        className={`text-xs px-3 py-1.5 rounded-full font-bold transition-all border ${
                          !selectedCategory
                            ? "bg-orange-50 text-[#F97316] border-[#F97316]"
                            : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        All Categories
                      </button>
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`text-xs px-3 py-1.5 rounded-full font-bold transition-all border ${
                            selectedCategory === cat
                              ? "bg-orange-50 text-[#F97316] border-[#F97316]"
                              : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mobile Budget */}
                  <div className="mb-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Budget (LKR)</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={minPriceInput}
                        onChange={(e) => setMinPriceInput(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700"
                      />
                      <span className="text-gray-400 text-xs">to</span>
                      <input
                        type="number"
                        placeholder="Max"
                        value={maxPriceInput}
                        onChange={(e) => setMaxPriceInput(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleApplyBudget}
                        className="flex-1 py-2 bg-[#F97316] text-white rounded-lg text-xs font-bold"
                      >
                        Apply
                      </button>
                      {(minPrice || maxPrice) && (
                        <button
                          onClick={handleClearBudget}
                          className="px-3 py-2 border border-gray-200 rounded-lg text-xs font-bold text-gray-500"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Mobile Delivery Time */}
                  <div className="mb-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Delivery Time</h3>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: "Anytime", value: "" },
                        { label: "Express 24H", value: "1" },
                        { label: "Up to 3 days", value: "3" },
                        { label: "Up to 7 days", value: "7" },
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setDeliveryTime(option.value)}
                          className={`text-xs px-3 py-1.5 rounded-full font-bold transition-all border ${
                            deliveryTime === option.value
                              ? "bg-orange-50 text-[#F97316] border-[#F97316]"
                              : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mobile Reset & Show Results Buttons */}
                <div className="border-t border-gray-100 pt-4 flex gap-3">
                  <button
                    onClick={handleResetFilters}
                    className="flex-1 py-2.5 border border-gray-200 text-gray-700 font-bold rounded-xl text-sm"
                  >
                    Reset All
                  </button>
                  <button
                    onClick={() => setShowMobileFilters(false)}
                    className="flex-1 py-2.5 bg-[#F97316] text-white font-bold rounded-xl text-sm"
                  >
                    Show Results
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. Gigs Results List / Grid */}
          <div className="flex-1 w-full">
            {loading ? (
              /* Loading Skeleton */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : !gigs || gigs.length === 0 ? (
              /* Empty State */
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center max-w-xl mx-auto mt-6">
                <div className="w-16 h-16 bg-orange-50 border border-orange-100 text-[#F97316] rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <FiInfo className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No matching services found</h3>
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                  We couldn't find any gigs that match your current search terms or filters. Try adjusting your search query, selecting another category, or removing budget filters.
                </p>
                {isAnyFilterActive ? (
                  <button
                    onClick={handleResetFilters}
                    className="bg-[#F97316] hover:bg-[#EA580C] text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-all active:scale-95"
                  >
                    Clear All Filters
                  </button>
                ) : (
                  <button
                    onClick={() => router.push("/")}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
                  >
                    Return Home
                  </button>
                )}
              </div>
            ) : (
              /* Gigs Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {gigs.map((gig) => (
                  <SearchGridItem
                    gig={gig}
                    key={gig.id}
                    isFavorited={favoriteIds.includes(gig.id)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default Search;
