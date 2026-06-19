import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import axios from "axios";
import Image from "next/image";
import Head from "next/head";
import Link from "next/link";
import { HOST, IMAGES_URL } from "../../utils/constants";
import SearchGridItem from "../../components/Search/SearchGridItem";
import { 
  FiMapPin, 
  FiCalendar, 
  FiClock, 
  FiDollarSign, 
  FiExternalLink, 
  FiMessageSquare, 
  FiUser, 
  FiStar,
  FiBriefcase,
  FiX,
  FiAward,
  FiChevronLeft,
  FiChevronRight
} from "react-icons/fi";
import { FaStar, FaRegStar } from "react-icons/fa";

function FreelancerPublicProfile() {
  const router = useRouter();
  const { username } = router.query;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [activeTab, setActiveTab] = useState("portfolio");
  const [selectedPortfolio, setSelectedPortfolio] = useState(null);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  useEffect(() => {
    if (!username) return;

    const fetchProfileData = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await axios.get(`${HOST}/api/freelancer/profile/${username}`);
        setProfileData(data);
        // Default to Gigs if no portfolio items, else default to Portfolio
        if (!data.portfolioItems || data.portfolioItems.length === 0) {
          setActiveTab("gigs");
        } else {
          setActiveTab("portfolio");
        }
      } catch (err) {
        console.error("Error fetching freelancer profile:", err);
        setError(err.response?.data?.error || "Failed to load freelancer profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
        <p className="mt-4 text-gray-500 font-medium">Loading profile...</p>
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-lg text-center max-w-md w-full">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiUser className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Found</h2>
          <p className="text-gray-500 text-sm mb-6">
            {error || "The freelancer profile you are looking for does not exist or has been removed."}
          </p>
          <button
            onClick={() => router.push("/")}
            className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white px-6 py-3 rounded-xl font-bold transition-all active:scale-95 shadow"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const { profile, portfolioItems, reviews, reviewDistribution, gigs, stats } = profileData;
  const user = profile.user;

  const getAvailabilityBadge = (status) => {
    switch (status) {
      case "AVAILABLE":
        return (
          <span className="relative inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full border border-green-150">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Available For Hire
          </span>
        );
      case "BUSY":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full border border-amber-150">
            <span className="h-2 w-2 rounded-full bg-amber-500"></span>
            Busy / Working
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-50 text-gray-600 text-xs font-bold rounded-full border border-gray-150">
            <span className="h-2 w-2 rounded-full bg-gray-400"></span>
            Not Available
          </span>
        );
    }
  };

  const getMemberSince = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <Head>
        <title>{user?.fullName || username} (@{username}) | InnerCloud Expert</title>
        <meta name="description" content={`View freelancer profile, portfolio, reviews, and services from ${user?.fullName || username} on InnerCloud.`} />
      </Head>

      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1 text-gray-500 hover:text-gray-900 mb-6 font-semibold transition-colors text-sm"
        >
          &larr; Back
        </button>

        {/* Outer Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - User Summary Profile Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm flex flex-col items-center text-center">
              
              {/* Profile Image / Fallback */}
              <div className="relative mb-5">
                {user?.profileImage ? (
                  <div className="relative h-32 w-32 rounded-full overflow-hidden border-4 border-white shadow-md bg-gray-50">
                    <Image
                      src={`${HOST}/${user.profileImage}`}
                      alt="Profile Picture"
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="bg-gradient-to-br from-orange-400 to-[#F97316] h-32 w-32 flex items-center justify-center rounded-full border-4 border-white shadow-md">
                    <span className="text-5xl text-white font-extrabold">
                      {(user?.fullName?.[0] || username?.[0] || "U").toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              {/* Status Badge */}
              <div className="mb-4">
                {getAvailabilityBadge(profile.availability)}
              </div>

              {/* Names */}
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight leading-tight">
                {user?.fullName || username}
              </h1>
              <p className="text-gray-400 text-sm mt-1">@{user?.username || username}</p>

              {/* Professional Title */}
              <p className="text-[#F97316] font-semibold text-md mt-3 line-clamp-2 px-2">
                {profile.title || "Elite Professional"}
              </p>

              {/* Rating stars overview */}
              <div className="flex items-center justify-center gap-1.5 mt-3">
                <div className="flex text-yellow-500 text-sm">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <FaStar
                      key={i}
                      className={
                        Math.ceil(stats.averageRating) > i ? "text-yellow-400" : "text-gray-200"
                      }
                    />
                  ))}
                </div>
                <span className="text-gray-900 font-extrabold text-sm">{stats.averageRating.toFixed(1)}</span>
                <span className="text-gray-400 text-sm">({stats.totalOrders} orders)</span>
              </div>

              {/* Contact Redirect Trigger */}
              <button
                onClick={() => {
                  const element = document.getElementById("gigs-section-profile");
                  if (element) {
                    element.scrollIntoView({ behavior: "smooth" });
                    setActiveTab("gigs");
                  }
                }}
                className="w-full mt-6 bg-[#F97316] hover:bg-[#EA580C] text-white py-3 rounded-xl font-bold transition-all active:scale-98 shadow-sm hover:shadow-md flex items-center justify-center gap-2"
              >
                <FiMessageSquare className="w-5 h-5" />
                Contact Me / Hire
              </button>

              <div className="w-full border-t border-gray-100 my-6"></div>

              {/* Info Stats List */}
              <div className="w-full space-y-3.5 text-left text-sm text-gray-600">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-400">
                    <FiMapPin className="w-4 h-4" /> Country
                  </span>
                  <span className="font-semibold text-gray-800">{user?.country || "Worldwide"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-400">
                    <FiCalendar className="w-4 h-4" /> Member Since
                  </span>
                  <span className="font-semibold text-gray-800">{getMemberSince(user?.createdAt)}</span>
                </div>
                {profile.hourlyRate && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-gray-400">
                      <FiDollarSign className="w-4 h-4" /> Hourly Rate
                    </span>
                    <span className="font-semibold text-gray-800">LKR {profile.hourlyRate.toLocaleString()}/hr</span>
                  </div>
                )}
                {stats.responseTime && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-gray-400">
                      <FiClock className="w-4 h-4" /> Avg. Response
                    </span>
                    <span className="font-semibold text-gray-800">{stats.responseTime} hours</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-gray-400">
                    <FiBriefcase className="w-4 h-4" /> Completed Orders
                  </span>
                  <span className="font-semibold text-gray-800">{stats.completedOrders}</span>
                </div>
              </div>
            </div>

            {/* Skills Card */}
            {profile.skills && profile.skills.length > 0 && (
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                <h3 className="text-md font-bold text-gray-900 mb-4 uppercase tracking-wider text-xs">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-orange-50 text-[#F97316] text-xs font-semibold rounded-full border border-orange-100/50"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Languages Card */}
            {profile.languages && profile.languages.length > 0 && (
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                <h3 className="text-md font-bold text-gray-900 mb-4 uppercase tracking-wider text-xs">Languages</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.languages.map((lang, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-100/50"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Navigation Tabs & Dynamic Content Grid */}
          <div className="lg:col-span-2 space-y-6" id="gigs-section-profile">
            
            {/* Tabs Header Card */}
            <div className="bg-white border border-gray-100 rounded-2xl p-2 shadow-sm flex overflow-x-auto gap-2">
              <button
                onClick={() => setActiveTab("portfolio")}
                className={`flex-1 py-3 px-4 font-bold text-sm rounded-xl transition-all text-center whitespace-nowrap ${
                  activeTab === "portfolio"
                    ? "bg-[#F97316] text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                Portfolio ({portfolioItems?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab("gigs")}
                className={`flex-1 py-3 px-4 font-bold text-sm rounded-xl transition-all text-center whitespace-nowrap ${
                  activeTab === "gigs"
                    ? "bg-[#F97316] text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                Services / Gigs ({gigs?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab("reviews")}
                className={`flex-1 py-3 px-4 font-bold text-sm rounded-xl transition-all text-center whitespace-nowrap ${
                  activeTab === "reviews"
                    ? "bg-[#F97316] text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                Client Reviews ({reviews?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab("about")}
                className={`flex-1 py-3 px-4 font-bold text-sm rounded-xl transition-all text-center whitespace-nowrap ${
                  activeTab === "about"
                    ? "bg-[#F97316] text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                About Me
              </button>
            </div>

            {/* Dynamic Content Panel */}
            <div className="min-h-[400px]">
              
              {/* PORTFOLIO TAB PANEL */}
              {activeTab === "portfolio" && (
                <div>
                  {!portfolioItems || portfolioItems.length === 0 ? (
                    <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center shadow-sm">
                      <div className="w-16 h-16 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100">
                        <FiBriefcase className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">No Portfolio Showcase Yet</h3>
                      <p className="text-gray-500 text-sm max-w-sm mx-auto leading-relaxed">
                        This freelancer hasn't added any verified portfolio items to display.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {portfolioItems.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            setSelectedPortfolio(item);
                            setActiveMediaIndex(0);
                          }}
                          className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-[#F97316]/50 cursor-pointer transition-all duration-300 group flex flex-col"
                        >
                          <div className="relative h-48 bg-gray-50 overflow-hidden">
                            {item.images && item.images.length > 0 ? (
                              <img
                                src={`${HOST}/${item.images[0]}`}
                                alt={item.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                onError={(e) => {
                                  e.target.src = "/placeholder-portfolio.png";
                                }}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-orange-50/50">
                                <span className="text-[#F97316] font-bold text-xs">No Showcase Media</span>
                              </div>
                            )}
                            <div className="absolute bottom-3 left-3">
                              <span className="inline-block px-2.5 py-1 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold rounded-full uppercase tracking-wider">
                                {item.category}
                              </span>
                            </div>
                          </div>

                          <div className="p-5 flex-grow flex flex-col justify-between">
                            <div>
                              <h4 className="font-bold text-gray-900 group-hover:text-[#F97316] transition-colors leading-tight line-clamp-1 mb-2">
                                {item.title}
                              </h4>
                              <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed mb-4">
                                {item.description}
                              </p>
                            </div>
                            
                            {item.tags && item.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-auto">
                                {item.tags.slice(0, 3).map((tag, idx) => (
                                  <span key={idx} className="px-2 py-0.5 bg-gray-50 text-gray-600 text-[10px] font-semibold rounded border border-gray-100">
                                    {tag}
                                  </span>
                                ))}
                                {item.tags.length > 3 && (
                                  <span className="text-[10px] text-gray-400 font-semibold pl-1 flex items-center">
                                    +{item.tags.length - 3} more
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SERVICES / GIGS TAB PANEL */}
              {activeTab === "gigs" && (
                <div>
                  {!gigs || gigs.length === 0 ? (
                    <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center shadow-sm">
                      <div className="w-16 h-16 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100">
                        <FiBriefcase className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">No Active Gigs Available</h3>
                      <p className="text-gray-500 text-sm max-w-sm mx-auto leading-relaxed">
                        This freelancer currently doesn't have any active gig listings published on the platform.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {gigs.map((gig) => (
                        <SearchGridItem
                          key={gig.id}
                          gig={{
                            ...gig,
                            createdBy: user, // satisfy the SearchGridItem profile reference
                          }}
                          isFavorited={false}
                          onToggleFavorite={null} // Omit favorite toggle
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* REVIEWS TAB PANEL */}
              {activeTab === "reviews" && (
                <div className="space-y-6">
                  {/* Rating distribution summary breakdown */}
                  <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center gap-8">
                    
                    {/* Overall Score Circle */}
                    <div className="text-center shrink-0">
                      <div className="text-5xl font-extrabold text-gray-900">{stats.averageRating.toFixed(1)}</div>
                      <div className="flex text-yellow-400 justify-center my-2.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <FaStar
                            key={i}
                            className={
                              Math.ceil(stats.averageRating) > i ? "text-yellow-400" : "text-gray-200"
                            }
                          />
                        ))}
                      </div>
                      <div className="text-gray-400 text-xs font-bold uppercase tracking-wider">
                        {reviews?.length || 0} Total Reviews
                      </div>
                    </div>

                    {/* Breakdown Progress Bars */}
                    <div className="w-full space-y-2.5">
                      {[5, 4, 3, 2, 1].map((stars) => {
                        const count = reviewDistribution?.[stars] || 0;
                        const percentage = reviews?.length > 0 ? (count / reviews.length) * 100 : 0;
                        return (
                          <div key={stars} className="flex items-center gap-3 text-sm">
                            <span className="w-12 font-semibold text-gray-700 flex items-center justify-end gap-1">
                              {stars} <FaStar className="text-yellow-400 w-3 h-3 inline" />
                            </span>
                            <div className="flex-1 bg-gray-100 h-2 rounded-full overflow-hidden">
                              <div
                                className="bg-yellow-400 h-full rounded-full transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <span className="w-8 text-gray-400 text-right font-medium">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reviews List */}
                  {!reviews || reviews.length === 0 ? (
                    <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center shadow-sm">
                      <div className="w-16 h-16 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100">
                        <FiStar className="w-8 h-8" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">No Reviews Yet</h3>
                      <p className="text-gray-500 text-sm max-w-sm mx-auto leading-relaxed">
                        This freelancer hasn't received any client ratings or reviews yet.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((review) => (
                        <div key={review.id} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row gap-4">
                          
                          {/* Reviewer Image */}
                          <div className="shrink-0">
                            {review.reviewer?.profileImage ? (
                              <div className="relative h-12 w-12 rounded-full overflow-hidden border border-gray-100">
                                <Image
                                  src={`${HOST}/${review.reviewer.profileImage}`}
                                  alt="Reviewer"
                                  fill
                                  className="object-cover"
                                />
                              </div>
                            ) : (
                              <div className="bg-purple-100 text-purple-700 h-12 w-12 flex items-center justify-center rounded-full font-bold">
                                {(review.reviewer?.fullName?.[0] || "?").toUpperCase()}
                              </div>
                            )}
                          </div>

                          {/* Review Content */}
                          <div className="flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 mb-2">
                                <div>
                                  <h5 className="font-bold text-gray-900 leading-snug">{review.reviewer?.fullName}</h5>
                                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                                    Ordered: {review.gig?.title}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 text-xs">
                                  <div className="flex text-yellow-400">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                      <FaStar
                                        key={i}
                                        className={review.rating > i ? "text-yellow-400" : "text-gray-200"}
                                      />
                                    ))}
                                  </div>
                                  <span className="font-bold text-gray-800">{review.rating}</span>
                                </div>
                              </div>
                              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line italic">
                                "{review.reviewText || "No feedback left."}"
                              </p>
                            </div>
                            
                            <div className="text-[10px] text-gray-400 font-bold mt-4 flex items-center gap-1">
                              <FiCalendar className="w-3 h-3" />
                              {new Date(review.createdAt).toLocaleDateString(undefined, {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ABOUT ME TAB PANEL */}
              {activeTab === "about" && (
                <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FiUser className="text-[#F97316]" /> About {user?.fullName || username}
                  </h3>
                  <div className="text-gray-600 text-md leading-relaxed whitespace-pre-line space-y-4">
                    {profile.bio ? (
                      <p>{profile.bio}</p>
                    ) : user?.description ? (
                      <p>{user.description}</p>
                    ) : (
                      <p className="italic text-gray-400">
                        This freelancer hasn't written a biography yet.
                      </p>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>

      {/* PORTFOLIO SHOWCASE DETAIL MODAL */}
      {selectedPortfolio && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]">
            
            {/* Modal Left Side - Media Showcase */}
            <div className="relative md:w-1/2 bg-slate-900 flex items-center justify-center min-h-[300px] md:h-auto overflow-hidden">
              {selectedPortfolio.images && selectedPortfolio.images.length > 0 ? (
                <>
                  <img
                    src={`${HOST}/${selectedPortfolio.images[activeMediaIndex]}`}
                    alt="Portfolio Media"
                    className="w-full h-full object-contain max-h-[50vh] md:max-h-[90vh]"
                    onError={(e) => {
                      e.target.src = "/placeholder-portfolio.png";
                    }}
                  />
                  {selectedPortfolio.images.length > 1 && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMediaIndex((prev) => 
                            prev === 0 ? selectedPortfolio.images.length - 1 : prev - 1
                          );
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full backdrop-blur-sm transition-all"
                      >
                        <FiChevronLeft className="w-6 h-6" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMediaIndex((prev) => 
                            prev === selectedPortfolio.images.length - 1 ? 0 : prev + 1
                          );
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full backdrop-blur-sm transition-all"
                      >
                        <FiChevronRight className="w-6 h-6" />
                      </button>
                      
                      {/* Pagination indicator dots */}
                      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 z-10">
                        {selectedPortfolio.images.map((_, i) => (
                          <div
                            key={i}
                            className={`h-2 w-2 rounded-full transition-all ${
                              activeMediaIndex === i ? "bg-white scale-125" : "bg-white/40"
                            }`}
                          ></div>
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="text-gray-500 font-bold text-sm">No Images</div>
              )}
            </div>

            {/* Modal Right Side - Description & Metadata */}
            <div className="md:w-1/2 p-6 md:p-8 flex flex-col justify-between overflow-y-auto max-h-[50vh] md:max-h-[90vh]">
              <div>
                
                {/* Header title/category */}
                <div className="flex justify-between items-start gap-4 mb-4">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 bg-orange-50 text-[#F97316] text-[10px] font-bold rounded border border-orange-100/50 uppercase tracking-wider mb-2">
                      {selectedPortfolio.category}
                    </span>
                    <h3 className="text-2xl font-extrabold text-gray-900 leading-tight">
                      {selectedPortfolio.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => setSelectedPortfolio(null)}
                    className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-900"
                  >
                    <FiX className="w-6 h-6" />
                  </button>
                </div>

                <div className="border-t border-gray-100 my-4"></div>

                {/* Description */}
                <div className="space-y-4 text-gray-600 text-sm leading-relaxed mb-6">
                  <p className="whitespace-pre-line">{selectedPortfolio.description}</p>
                </div>

                {/* Tags block */}
                {selectedPortfolio.tags && selectedPortfolio.tags.length > 0 && (
                  <div className="mb-6">
                    <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Skills &amp; Technologies Used</h5>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedPortfolio.tags.map((tag, idx) => (
                        <span key={idx} className="px-2.5 py-0.5 bg-gray-50 text-gray-600 text-xs font-semibold rounded border border-gray-150">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer specs / link details */}
              <div className="border-t border-gray-100 pt-6 mt-4">
                <div className="grid grid-cols-2 gap-4 text-xs text-gray-500 mb-5">
                  {selectedPortfolio.clientName && (
                    <div className="flex items-center gap-2">
                      <FiUser className="w-4 h-4 text-gray-400 shrink-0" />
                      <div>
                        <div className="text-[9px] uppercase tracking-wider font-bold text-gray-400">Client</div>
                        <div className="font-semibold text-gray-700">{selectedPortfolio.clientName}</div>
                      </div>
                    </div>
                  )}
                  {selectedPortfolio.completionDate && (
                    <div className="flex items-center gap-2">
                      <FiCalendar className="w-4 h-4 text-gray-400 shrink-0" />
                      <div>
                        <div className="text-[9px] uppercase tracking-wider font-bold text-gray-400">Completed Date</div>
                        <div className="font-semibold text-gray-700">
                          {new Date(selectedPortfolio.completionDate).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {selectedPortfolio.projectUrl && (
                  <a
                    href={selectedPortfolio.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-gray-900 hover:bg-black text-white py-3 rounded-xl font-bold transition-all active:scale-98 flex items-center justify-center gap-2 shadow"
                  >
                    <FiExternalLink className="w-4 h-4" />
                    Visit Live Project
                  </a>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Basic keyframe fade animation injection */}
      <style jsx>{`
        .animate-fade-in {
          animation: fadeIn 0.25s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

export default FreelancerPublicProfile;
