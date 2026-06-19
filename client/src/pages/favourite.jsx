import SearchGridItem from "../components/Search/SearchGridItem";
import { HOST } from "../utils/constants";
import axios from "axios";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useStateProvider } from "../context/StateContext";
import { FiHeart, FiSearch, FiInfo } from "react-icons/fi";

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

function Favourite() {
  const router = useRouter();
  const [{ userInfo, isSeller }] = useStateProvider();
  const [gigs, setGigs] = useState(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Redirect if not logged in
    if (userInfo === null) {
      router.push("/");
      return;
    }

    const getFavoritedGigs = async () => {
      if (!userInfo) return;
      try {
        setLoading(true);
        const { data } = await axios.get(`${HOST}/api/gigs/get-favorites`, {
          withCredentials: true,
        });
        setGigs(data.gigs || []);
      } catch (err) {
        console.error("Error fetching favorited gigs:", err);
      } finally {
        setLoading(false);
      }
    };

    getFavoritedGigs();
  }, [userInfo]);

  const handleToggleFavorite = async (gigId) => {
    try {
      const { data } = await axios.post(
        `${HOST}/api/gigs/toggle-favorite/${gigId}`,
        {},
        { withCredentials: true }
      );
      
      // If removed, filter out of the current page list
      if (!data.favorited) {
        setGigs((prevGigs) => prevGigs.filter((gig) => gig.id !== gigId));
      }
    } catch (err) {
      console.error("Error toggling favorite on favorites page:", err);
    }
  };

  if (!userInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#F97316]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Page Header */}
        <div className="mb-8 border-b border-gray-100 pb-6">
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
            <FiHeart className="text-red-500 fill-red-500 w-8 h-8" />
            My Saved Favorites
          </h1>
          <p className="mt-2 text-gray-500 text-sm">
            Keep track of services you'd like to hire or review later.
          </p>
        </div>

        {/* Saved Gigs List */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : !gigs || gigs.length === 0 ? (
          /* Empty Favorites State */
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center max-w-xl mx-auto mt-12">
            <div className="w-16 h-16 bg-red-50 border border-red-100 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <FiHeart className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Your favorites list is empty</h3>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">
              When exploring gigs or searching for services, click the heart icon on any card to save it here for quick access later.
            </p>
            <button
              onClick={() => router.push("/search")}
              className="bg-[#F97316] hover:bg-[#EA580C] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-sm transition-all active:scale-95"
            >
              Explore Gigs
            </button>
          </div>
        ) : (
          /* Gigs Cards Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {gigs.map((gig) => (
              <SearchGridItem
                key={gig.id}
                gig={gig}
                isFavorited={true}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default Favourite;
