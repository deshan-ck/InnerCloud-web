import Companies from "../components/Landing/Companies";
import Everything from "../components/Landing/Everything";
import FiverrBusiness from "../components/Landing/FiverrBusiness";
import HeroBanner from "../components/Landing/HeroBanner";
import HowItWorks from "../components/Landing/HowItWorks";
import JoinFiverr from "../components/Landing/JoinFiverr";
import Categories from "../components/Landing/Categories";
import PopularServices from "../components/Landing/PopularServices";
import WhyInnerCloud from "../components/Landing/WhyInnerCloud";
import Services from "../components/Landing/Services";
import React, { useEffect, useState } from "react";
import { useStateProvider } from "../context/StateContext";
import { reducerCases } from "../context/constants";
import axios from "axios";
import { GET_PUBLISHED_JOB_REQUESTS_ROUTE, SEARCH_GIGS_ROUTE, HOST } from "../utils/constants";
import { useRouter } from "next/router";
import {
  FiBriefcase, FiClock, FiDollarSign, FiMapPin,
  FiCalendar, FiUser, FiFilter, FiSearch, FiStar, FiHeart
} from "react-icons/fi";

function Index() {
  const [{ userInfo, isSeller }, dispatch] = useStateProvider();
  const [jobRequests, setJobRequests] = useState([]);
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [favoriteIds, setFavoriteIds] = useState([]);
  const router = useRouter();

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

  useEffect(() => {
    console.log("Index useEffect - userInfo:", userInfo, "isSeller:", isSeller);
    if (userInfo && isSeller) {
      console.log("Fetching job requests for seller");
      fetchJobRequests();
    } else if (userInfo && !isSeller) {
      console.log("Fetching gigs for buyer");
      fetchGigs();
    }
  }, [userInfo, isSeller, categoryFilter]);

  const fetchJobRequests = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (categoryFilter !== "all") params.append("category", categoryFilter);
      if (searchQuery) params.append("search", searchQuery);

      const response = await axios.get(
        `${GET_PUBLISHED_JOB_REQUESTS_ROUTE}?${params.toString()}`,
        { withCredentials: true }
      );
      setJobRequests(response.data.jobRequests || []);
    } catch (error) {
      console.error("Error fetching job requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGigs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      // Always pass at least one parameter (backend requires searchTerm OR category)
      if (searchQuery) {
        params.append("searchTerm", searchQuery);
      }
      if (categoryFilter !== "all") {
        params.append("category", categoryFilter);
      } else if (!searchQuery) {
        // If "all" category and no search, pass empty category to fetch all gigs
        params.append("category", "");
      }

      console.log("Fetching gigs with params:", params.toString());
      const response = await axios.get(
        `${SEARCH_GIGS_ROUTE}?${params.toString()}`
      );
      console.log("Gigs response:", response.data);
      setGigs(response.data.gigs || []);
    } catch (error) {
      console.error("Error fetching gigs:", error);
      console.error("Error details:", error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (isSeller) {
      fetchJobRequests();
    } else {
      fetchGigs();
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const calculateRating = (reviews) => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  const categories = [
    "all",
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

  // Show gigs for buyers
  if (userInfo && !isSeller) {
    return (
      <div className="min-h-screen bg-white pt-8 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Discover Talented Freelancers
            </h1>
            <p className="text-lg text-gray-600">
              Browse gigs and hire skilled professionals for your projects
            </p>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-lg shadow-md border border-gray-100 p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <form onSubmit={handleSearch} className="flex-1">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search for services..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent"
                  />
                </div>
              </form>

              {/* Category Filter */}
              <div className="relative">
                <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="pl-10 pr-8 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent appearance-none bg-white cursor-pointer min-w-[200px]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "all" ? "All Categories" : cat}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleSearch}
                className="bg-[#F97316] hover:bg-[#EA580C] text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Search
              </button>
            </div>
          </div>

          {/* Gigs Grid */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
            </div>
          ) : gigs.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md border border-gray-100 p-12 text-center">
              <div className="max-w-md mx-auto">
                <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                  <FiBriefcase className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  No Gigs Available
                </h3>
                <p className="text-gray-600 mb-6">
                  There are currently no gigs matching your filters. Try a different search!
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {gigs.map((gig) => {
                const rating = calculateRating(gig.reviews);
                const reviewCount = gig.reviews?.length || 0;

                return (
                  <div
                    key={gig.id}
                    className="bg-white rounded-lg shadow-md border border-gray-100 overflow-hidden hover:shadow-xl hover:border-[#F97316] transition-all cursor-pointer group"
                    onClick={() => router.push(`/gig/${gig.id}`)}
                  >
                    {/* Image */}
                    <div className="relative aspect-square bg-gray-200 overflow-hidden">
                      {gig.images && gig.images.length > 0 ? (
                        <img
                          src={`${HOST}/uploads/${gig.images[0]}`}
                          alt={gig.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = "/placeholder-gig.png";
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200">
                          <FiBriefcase className="w-16 h-16 text-orange-400" />
                        </div>
                      )}
                       <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (!userInfo) {
                            dispatch({
                              type: reducerCases.TOGGLE_LOGIN_MODAL,
                              showLoginModal: true,
                            });
                            return;
                          }
                          try {
                            const { data } = await axios.post(
                              `${HOST}/api/gigs/toggle-favorite/${gig.id}`,
                              {},
                              { withCredentials: true }
                            );
                            if (data.favorited) {
                              setFavoriteIds((prev) => [...prev, gig.id]);
                            } else {
                              setFavoriteIds((prev) => prev.filter((id) => id !== gig.id));
                            }
                          } catch (err) {
                            console.error("Error toggling favorite:", err);
                          }
                        }}
                        className="absolute top-3 right-3 bg-white p-2 rounded-full shadow-lg hover:bg-orange-50 transition-colors"
                      >
                        <FiHeart
                          className={`w-4 h-4 transition-colors ${
                            favoriteIds.includes(gig.id)
                              ? "text-red-500 fill-red-500"
                              : "text-gray-600 hover:text-[#F97316]"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      {/* Seller Info */}
                      <div className="flex items-center gap-2 mb-3">
                        {gig.createdBy?.profileImage ? (
                          <img
                            src={`${HOST}/${gig.createdBy.profileImage}`}
                            alt={gig.createdBy.username}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                            <span className="text-[#F97316] font-semibold text-sm">
                              {gig.createdBy?.username?.[0]?.toUpperCase() || "?"}
                            </span>
                          </div>
                        )}
                        <span className="text-sm font-medium text-gray-700">
                          {gig.createdBy?.username || "Anonymous"}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-base font-semibold text-gray-900 mb-2 line-clamp-2 min-h-[48px]">
                        {gig.title}
                      </h3>

                      {/* Rating */}
                      <div className="flex items-center gap-2 mb-3">
                        <div className="flex items-center gap-1">
                          <FiStar className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold text-gray-900">
                            {rating > 0 ? rating : "New"}
                          </span>
                        </div>
                        {reviewCount > 0 && (
                          <span className="text-sm text-gray-500">
                            ({reviewCount})
                          </span>
                        )}
                      </div>

                      {/* Category */}
                      <span className="inline-block px-3 py-1 bg-orange-100 text-[#F97316] rounded-full text-xs font-medium mb-3">
                        {gig.category}
                      </span>

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                        <div className="flex items-center gap-1 font-bold text-gray-900">
                          <span className="text-sm text-gray-600">LKR</span>
                          <span className="text-lg">
                            {gig.price}
                          </span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/gig/${gig.id}`);
                          }}
                          className="text-sm text-[#F97316] font-semibold hover:text-[#EA580C]"
                        >
                          View Details →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Stats */}
          {gigs.length > 0 && (
            <div className="mt-8 text-center text-gray-600">
              Showing {gigs.length} gig{gigs.length !== 1 ? "s" : ""}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show job requests for sellers
  if (userInfo && isSeller) {
    return (
      <div className="min-h-screen bg-white pt-8 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Available Job Requests
            </h1>
            <p className="text-lg text-gray-600">
              Browse and apply to job requests that match your skills
            </p>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-lg shadow-md border border-gray-100 p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <form onSubmit={handleSearch} className="flex-1">
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search job requests..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent"
                  />
                </div>
              </form>

              {/* Category Filter */}
              <div className="relative">
                <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="pl-10 pr-8 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent appearance-none bg-white cursor-pointer min-w-[200px]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "all" ? "All Categories" : cat}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={fetchJobRequests}
                className="bg-[#F97316] hover:bg-[#EA580C] text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                Search
              </button>
            </div>
          </div>

          {/* Job Requests Grid */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
            </div>
          ) : jobRequests.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md border border-gray-100 p-12 text-center">
              <div className="max-w-md mx-auto">
                <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                  <FiBriefcase className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  No Job Requests Available
                </h3>
                <p className="text-gray-600 mb-6">
                  There are currently no job requests matching your filters. Check back later!
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {jobRequests.map((job) => {
                const imageAttachment = job.attachments?.find(file => 
                  /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
                );

                return (
                  <div
                    key={job.id}
                    className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 hover:shadow-xl hover:border-[#F97316] hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between"
                    onClick={() => router.push(`/job-request/${job.id}`)}
                  >
                    <div className="flex flex-col md:flex-row gap-5 mb-4">
                      {/* Left: Job Request Details */}
                      <div className="flex-1">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#F97316] line-clamp-2 transition-colors">
                            {job.title}
                          </h3>
                          <span className="inline-flex items-center px-3 py-1 bg-orange-50 text-[#F97316] border border-orange-100 rounded-full text-xs font-semibold whitespace-nowrap">
                            {job.category}
                          </span>
                        </div>

                        {/* Buyer Info */}
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                          {job.buyer?.profileImage ? (
                            <img
                              src={`${HOST}/${job.buyer.profileImage}`}
                              alt={job.buyer?.fullName || "Buyer"}
                              className="w-6 h-6 rounded-full object-cover border border-gray-200"
                            />
                          ) : (
                            <div className="bg-orange-100 p-1 rounded-full">
                              <FiUser className="w-3 h-3 text-[#F97316]" />
                            </div>
                          )}
                          <span className="font-medium text-gray-700">
                            {job.buyer?.isOrganization
                              ? job.buyer.organizationName
                              : job.buyer?.fullName || "Anonymous"}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">
                          {job.description}
                        </p>
                      </div>

                      {/* Right: Attached Image Preview */}
                      {imageAttachment && (
                        <div className="w-48 h-48 relative rounded-xl overflow-hidden flex-shrink-0 bg-gray-50 border border-gray-200 shadow-sm self-center md:self-start group-hover:scale-105 transition-transform duration-300">
                          <img
                            src={`${HOST}/${imageAttachment.replace(/\\/g, "/")}`}
                            alt={job.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = "none";
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      {/* Skills */}
                      {job.requiredSkills && job.requiredSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {job.requiredSkills.slice(0, 4).map((skill, index) => (
                            <span
                              key={index}
                              className="px-2.5 py-1 bg-gray-50 border border-gray-100 text-gray-600 rounded-lg text-xs font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                          {job.requiredSkills.length > 4 && (
                            <span className="px-2.5 py-1 bg-orange-50 text-[#F97316] rounded-lg text-xs font-semibold">
                              +{job.requiredSkills.length - 4} more
                            </span>
                          )}
                        </div>
                      )}

                      {/* Footer Info & Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1 font-semibold text-gray-900 bg-green-50 px-2.5 py-1 rounded-lg border border-green-100">
                            <span className="text-xs text-green-700 font-extrabold">LKR</span>
                            <span className="text-green-700 text-sm">
                              {job.budgetMin.toLocaleString()} - {job.budgetMax.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100">
                            <FiClock className="w-3.5 h-3.5 text-gray-500" />
                            <span className="text-gray-700 font-medium text-xs">{job.timeline} days</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4">
                          <div className="flex items-center gap-1 text-xs text-gray-400 font-medium">
                            <FiCalendar className="w-3 h-3" />
                            <span>{formatDate(job.createdAt)}</span>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/job-request/${job.id}`);
                            }}
                            className="bg-[#F97316] hover:bg-[#EA580C] text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-all hover:shadow-md active:scale-95"
                          >
                            View & Apply
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Stats */}
          {jobRequests.length > 0 && (
            <div className="mt-8 text-center text-gray-600">
              Showing {jobRequests.length} job request{jobRequests.length !== 1 ? "s" : ""}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show marketing content for guests only
  return (
    <div>
      <HeroBanner />
      <HowItWorks />
      <Categories />
      <PopularServices />
      <WhyInnerCloud />
    </div>
  );
}

export default Index;
