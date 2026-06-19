import { HOST, IMAGES_URL } from "../../utils/constants";
import Image from "next/image";
import { useRouter } from "next/router";
import React from "react";
import { FaStar } from "react-icons/fa";
import { FiHeart } from "react-icons/fi";

function SearchGridItem({ gig, isFavorited, onToggleFavorite }) {
  const router = useRouter();

  const calculateRatings = () => {
    const { reviews } = gig;
    let rating = 0;
    if (!reviews?.length) {
      return 0;
    }
    reviews?.forEach((review) => {
      rating += review.rating;
    });
    return (rating / reviews.length).toFixed(1);
  };

  const rating = calculateRatings();
  const reviewCount = gig.reviews?.length || 0;

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl hover:border-[#F97316] transition-all duration-300 cursor-pointer group flex flex-col h-full"
      onClick={() => router.push(`/gig/${gig.id}`)}
    >
      {/* Gig Image - Square Aspect Ratio */}
      <div className="relative w-full aspect-square bg-gray-100 overflow-hidden">
        {gig.images && gig.images.length > 0 ? (
          <Image
            src={`${IMAGES_URL}/${gig.images[0]}`}
            alt={gig.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-50 to-orange-100">
            <span className="text-[#F97316] font-bold text-lg">No Image</span>
          </div>
        )}

        {/* Favorite Heart Button */}
        {onToggleFavorite && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(gig.id);
            }}
            className="absolute top-3 right-3 bg-white p-2 rounded-full shadow-lg hover:bg-orange-50 transition-all active:scale-95 duration-200 z-10"
          >
            <FiHeart
              className={`w-4 h-4 transition-colors ${
                isFavorited
                  ? "text-red-500 fill-red-500"
                  : "text-gray-600 hover:text-[#F97316]"
              }`}
            />
          </button>
        )}
      </div>

      {/* Card Info Content */}
      <div className="p-4 flex flex-col justify-between flex-grow">
        <div>
          {/* Seller Profile Header */}
          <div className="flex items-center gap-2 mb-3">
            {gig.createdBy?.profileImage ? (
              <div className="relative h-7 w-7 rounded-full overflow-hidden flex-shrink-0">
                <Image
                  src={`${HOST}/${gig.createdBy.profileImage}`}
                  alt={gig.createdBy.username || "Profile"}
                  fill
                  className="object-cover"
                  sizes="28px"
                />
              </div>
            ) : (
              <div className="bg-orange-100 h-7 w-7 flex items-center justify-center rounded-full flex-shrink-0">
                <span className="text-xs text-[#F97316] font-bold">
                  {gig.createdBy?.username?.[0]?.toUpperCase() || "?"}
                </span>
              </div>
            )}
            <span className="text-xs font-semibold text-gray-600 line-clamp-1">
              {gig.createdBy?.username || "Anonymous"}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-sm font-bold text-gray-900 line-clamp-2 min-h-[40px] group-hover:text-[#F97316] transition-colors mb-2 leading-snug">
            {gig.title}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mb-2 text-xs">
            <div className="flex items-center gap-0.5 text-yellow-500">
              <FaStar className="w-3.5 h-3.5 fill-current" />
              <span className="font-bold text-gray-800">
                {rating > 0 ? rating : "New"}
              </span>
            </div>
            {reviewCount > 0 && (
              <span className="text-gray-400">({reviewCount})</span>
            )}
          </div>

          {/* Category Badge */}
          <span className="inline-block px-2.5 py-0.5 bg-orange-50 text-[#F97316] border border-orange-100/50 rounded-full text-[10px] font-bold mb-3 uppercase tracking-wider">
            {gig.category}
          </span>
        </div>

        {/* Card Footer - Divider & Price */}
        <div className="border-t border-gray-50 pt-3 mt-1 flex items-center justify-between">
          <div className="flex items-baseline gap-0.5">
            <span className="text-[10px] font-semibold text-gray-400">LKR</span>
            <span className="text-sm font-extrabold text-gray-900">
              {gig.price.toLocaleString()}
            </span>
          </div>
          <span className="text-[11px] font-bold text-[#F97316] group-hover:underline">
            View Details
          </span>
        </div>
      </div>
    </div>
  );
}

export default SearchGridItem;
