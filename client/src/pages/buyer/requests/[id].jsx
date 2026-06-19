import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import {
  GET_JOB_REQUEST_ROUTE,
  DELETE_JOB_REQUEST_ROUTE,
  GET_SHORTLIST_ROUTE,
  SELECT_FREELANCER_ROUTE,
  GET_FREELANCER_PROFILE_ROUTE,
  HOST
} from "../../../utils/constants";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import { useStateProvider } from "../../../context/StateContext";
import ChatPopup from "../../../components/Messages/ChatPopup";
import {
  FiBriefcase,
  FiClock,
  FiCalendar,
  FiCheckCircle,
  FiTrash2,
  FiEdit,
  FiChevronLeft,
  FiFileText,
  FiImage,
  FiDownload,
  FiUser,
  FiStar,
  FiTrendingUp,
  FiAlertCircle,
  FiCpu,
  FiX,
  FiMail,
  FiPhone,
  FiGlobe
} from "react-icons/fi";

function ViewJobRequest() {
  const router = useRouter();
  const { id } = router.query;
  const [{ userInfo }] = useStateProvider();
  
  const [request, setRequest] = useState(null);
  const [shortlist, setShortlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [error, setError] = useState("");

  // Chat Popup State
  const [showChatPopup, setShowChatPopup] = useState(false);
  const [chatSeller, setChatSeller] = useState(null);

  // Lightbox Preview State
  const [lightboxImage, setLightboxImage] = useState(null);

  // Freelancer Profile Modal State
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    if (id) {
      fetchRequestAndShortlist();
    }
  }, [id]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setProfileModalOpen(false);
        setLightboxImage(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const fetchRequestAndShortlist = async () => {
    try {
      setLoading(true);
      setError("");
      
      // Fetch request details
      const response = await axios.get(GET_JOB_REQUEST_ROUTE(id), {
        withCredentials: true,
      });
      setRequest(response.data.jobRequest);

      // Fetch shortlist / applicants
      try {
        const shortlistResponse = await axios.get(GET_SHORTLIST_ROUTE(id), {
          withCredentials: true,
        });
        setShortlist(shortlistResponse.data.shortlist || []);
      } catch (err) {
        console.error("Error loading shortlist:", err);
      }
    } catch (error) {
      console.error("Error loading details:", error);
      setError("Failed to fetch request details. You may not be authorized.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await axios.delete(DELETE_JOB_REQUEST_ROUTE(id), {
        withCredentials: true,
      });
      router.push("/buyer/requests");
    } catch (error) {
      console.error("Error deleting request:", error);
      alert("Failed to delete request");
      setDeleting(false);
    }
  };

  const handleSelectFreelancer = async (freelancer, name) => {
    if (!freelancer) return;
    const freelancerId = freelancer.id;
    const gigs = freelancer.gigs || [];

    if (gigs.length === 0) {
      alert("This freelancer does not have any active service listings (Gigs) yet. They must create at least one Gig before you can hire them.");
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to select and hire ${name || "this freelancer"} for your request? This will award the contract and take you to checkout.`
      )
    ) {
      return;
    }

    try {
      setSelecting(true);
      await axios.post(
        SELECT_FREELANCER_ROUTE(id),
        { freelancerId },
        { withCredentials: true }
      );
      
      const primaryGigId = gigs[0].id;
      // Redirect directly to checkout
      router.push(`/checkout?gigId=${primaryGigId}&jobRequestId=${id}`);
    } catch (err) {
      console.error("Error hiring freelancer:", err);
      alert(err.response?.data?.error || "Failed to hire freelancer. Please try again.");
    } finally {
      setSelecting(false);
    }
  };

  const handleViewProfile = async (freelancerId) => {
    try {
      setLoadingProfile(true);
      setProfileError("");
      setSelectedProfile(null);
      setProfileModalOpen(true);
      
      const response = await axios.get(GET_FREELANCER_PROFILE_ROUTE(freelancerId), {
        withCredentials: true,
      });
      
      setSelectedProfile(response.data);
    } catch (err) {
      console.error("Error loading freelancer profile:", err);
      setProfileError(err.response?.data?.error || "Failed to load freelancer profile.");
    } finally {
      setLoadingProfile(false);
    }
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      DRAFT: "bg-gray-100 text-gray-800 border-gray-200",
      OPEN: "bg-blue-50 text-blue-700 border-blue-100",
      SHORTLISTING: "bg-amber-50 text-amber-700 border-amber-100",
      FREELANCER_SELECTED: "bg-emerald-50 text-emerald-700 border-emerald-100",
      COMPLETED: "bg-green-50 text-green-700 border-green-100",
      CANCELLED: "bg-red-50 text-red-700 border-red-100",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex justify-center items-center py-32">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#F97316]"></div>
          <p className="text-gray-400 text-xs font-semibold">Loading request data...</p>
        </div>
      </div>
    );
  }

  if (error && !request) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] py-16 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl p-8 border border-gray-100 shadow-sm text-center">
          <FiAlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-gray-900 mb-1">Authorization Denied</h3>
          <p className="text-gray-500 text-xs leading-relaxed mb-6">{error}</p>
          <button
            onClick={() => router.push("/buyer/requests")}
            className="w-full bg-[#F97316] text-white py-2.5 rounded-xl text-xs font-bold shadow hover:bg-[#EA580C] transition-all"
          >
            Go to My Requests
          </button>
        </div>
      </div>
    );
  }

  if (!request) return null;

  // Separate image attachments from other files
  const imageExtensions = /\.(jpg|jpeg|png|gif|webp)$/i;
  const imageAttachments = request.attachments?.filter((file) => imageExtensions.test(file)) || [];
  const otherAttachments = request.attachments?.filter((file) => !imageExtensions.test(file)) || [];

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        
        {/* Back Button */}
        <button
          onClick={() => router.push("/buyer/requests")}
          className="group flex items-center gap-1.5 text-gray-500 hover:text-[#F97316] text-sm font-semibold mb-6 transition-all"
        >
          <FiChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Requests</span>
        </button>

        {/* Header Block */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${getStatusBadgeColor(request.status)}`}>
                {request.status.replace("_", " ")}
              </span>
              <span className="text-gray-400 text-xs font-semibold">
                Posted on {formatDate(request.createdAt)}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight">
              {request.title}
            </h1>
          </div>

          <div className="flex gap-2 flex-shrink-0 self-start md:self-center">
            {!(["COMPLETED", "CANCELLED"].includes(request.status)) && (
              <>
                <button
                  onClick={() => router.push(`/buyer/requests/edit/${id}`)}
                  className="bg-white hover:bg-orange-50 text-gray-700 hover:text-[#F97316] border border-gray-200 hover:border-orange-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
                >
                  <FiEdit /> Edit
                </button>
                <button
                  onClick={() => setDeleteModal(true)}
                  className="bg-white hover:bg-rose-50 text-gray-500 hover:text-rose-600 border border-gray-200 hover:border-rose-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
                >
                  <FiTrash2 /> Delete
                </button>
              </>
            )}
          </div>
        </div>

        {/* Two-Column Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Main Info Block */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Scope / Description */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <FiFileText className="text-[#F97316]" /> Description Scope
              </h2>
              <p className="text-gray-700 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                {request.description}
              </p>
            </div>

            {/* Deliverables */}
            {request.deliverables && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <FiCheckCircle className="text-[#F97316]" /> Deliverables
                </h2>
                <p className="text-gray-700 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                  {request.deliverables}
                </p>
              </div>
            )}

            {/* Required Skills */}
            {request.requiredSkills && request.requiredSkills.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
                <h2 className="text-base font-bold text-gray-900">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {request.requiredSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3.5 py-1.5 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl text-xs font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Visual Attachments Previews */}
            {((imageAttachments.length > 0) || (otherAttachments.length > 0)) && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
                <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <FiImage className="text-[#F97316]" /> Request Attachments
                </h2>

                {/* Images Preview Grid */}
                {imageAttachments.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Image Previews</h3>
                    {imageAttachments.length === 1 ? (
                      <div
                        className="group relative w-full h-64 md:h-96 rounded-xl overflow-hidden bg-gray-50 border border-gray-200 cursor-pointer shadow-sm hover:shadow hover:border-[#F97316] transition-all"
                        onClick={() => setLightboxImage(`${HOST}/${imageAttachments[0].replace(/\\/g, "/")}`)}
                      >
                        <img
                          src={`${HOST}/${imageAttachments[0].replace(/\\/g, "/")}`}
                          alt="Attachment preview"
                          className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 flex items-center justify-center transition-all">
                          <span className="bg-white text-xs font-bold text-gray-800 px-3 py-2 rounded-xl shadow opacity-0 group-hover:opacity-100 transition-opacity">
                            Click to Zoom
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {imageAttachments.map((attachment, index) => {
                          const fileUrl = `${HOST}/${attachment.replace(/\\/g, "/")}`;
                          return (
                            <div
                              key={index}
                              className="group relative h-48 md:h-64 rounded-xl overflow-hidden bg-gray-50 border border-gray-200 cursor-pointer shadow-sm hover:shadow hover:border-[#F97316] transition-all"
                              onClick={() => setLightboxImage(fileUrl)}
                            >
                              <img
                                src={fileUrl}
                                alt={`Attachment ${index + 1}`}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 flex items-center justify-center transition-all">
                                <span className="bg-white text-xs font-bold text-gray-800 px-2.5 py-1.5 rounded-lg shadow opacity-0 group-hover:opacity-100 transition-opacity">
                                  Zoom Preview
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Non-image File Downloads */}
                {otherAttachments.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-gray-100">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Document Files</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {otherAttachments.map((attachment, index) => {
                        const name = attachment.split(/[/\\]/).pop();
                        const fileUrl = `${HOST}/${attachment.replace(/\\/g, "/")}`;
                        return (
                          <a
                            key={index}
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-orange-50/40 hover:border-orange-200 hover:text-[#F97316] transition-all group"
                          >
                            <div className="flex items-center gap-2.5 overflow-hidden">
                              <FiFileText className="w-4 h-4 text-gray-400 group-hover:text-[#F97316] flex-shrink-0" />
                              <span className="text-xs font-semibold text-gray-600 group-hover:text-[#F97316] truncate max-w-[150px]">
                                {name}
                              </span>
                            </div>
                            <FiDownload className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#F97316] flex-shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar Metadata Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Budget Range</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xs font-extrabold text-[#F97316]">LKR</span>
                  <span className="text-2xl font-black text-gray-900">
                    {request.budgetMin?.toLocaleString()} - {request.budgetMax?.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400 font-medium">Timeline:</span>
                  <span className="text-gray-800 font-bold flex items-center gap-1">
                    <FiClock /> {request.timeline} Days
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400 font-medium">Category:</span>
                  <span className="text-gray-800 font-bold">{request.category}</span>
                </div>
                {request.subcategory && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400 font-medium">Subcategory:</span>
                    <span className="text-gray-800 font-bold">{request.subcategory}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400 font-medium">Last Updated:</span>
                  <span className="text-gray-800 font-bold">{formatDate(request.updatedAt)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Applicants Board Section */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-xl font-black text-gray-900 flex items-center gap-2.5">
                <FiUser className="text-[#F97316]" /> Applied Candidates ({shortlist.length})
              </h2>
              <p className="text-gray-500 text-xs mt-1.5 font-medium">
                Multiple candidates can apply. Hire the best match for your project below.
              </p>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-gray-400 font-bold uppercase tracking-wider">
              <FiCpu /> Powered by smart match
            </span>
          </div>

          {shortlist.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                <FiUser className="text-gray-300 w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-gray-800 mb-1">No applications yet</h4>
              <p className="text-gray-500 text-xs max-w-xs mx-auto leading-relaxed">
                As soon as freelancers apply to this request, their matches and compatibility scores will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {shortlist.map((item) => {
                const fl = item.freelancer;
                const isSelected = request.selectedFreelancerId === fl?.id;
                
                // Determine match score styling
                const matchPercent = Math.round(item.matchScore);
                let scoreBadgeClass = "text-slate-700 bg-slate-50 border-slate-200";
                let scoreProgressClass = "bg-slate-400";
                if (matchPercent >= 75) {
                  scoreBadgeClass = "text-emerald-700 bg-emerald-50 border-emerald-100";
                  scoreProgressClass = "bg-emerald-500";
                } else if (matchPercent >= 40) {
                  scoreBadgeClass = "text-orange-700 bg-orange-50 border-orange-100";
                  scoreProgressClass = "bg-[#F97316]";
                }

                return (
                  <div
                    key={item.id}
                    className={`group relative border rounded-2xl p-6 transition-all duration-300 flex flex-col lg:flex-row justify-between gap-6 hover:shadow-md ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-50/5 ring-1 ring-emerald-500/20"
                        : "border-gray-100 bg-white hover:border-[#F97316]/30"
                    }`}
                  >
                    {/* Selected Banner Ribbon */}
                    {isSelected && (
                      <div className="absolute top-0 right-0 bg-emerald-500 text-white font-extrabold text-[10px] uppercase tracking-wider px-3.5 py-1 rounded-bl-xl shadow-sm flex items-center gap-1">
                        <FiCheckCircle className="w-3 h-3" /> Awarded Freelancer
                      </div>
                    )}

                    {/* Left: Avatar and Profile Details */}
                    <div className="flex gap-4 items-start flex-1 min-w-0">
                      {fl?.profileImage ? (
                        <div className="relative flex-shrink-0">
                          <img
                            src={`${HOST}/${fl.profileImage}`}
                            alt=""
                            onClick={() => handleViewProfile(fl?.id)}
                            className="w-14 h-14 rounded-full object-cover border border-gray-200 shadow-sm cursor-pointer hover:ring-2 hover:ring-[#F97316] transition-all duration-200"
                          />
                        </div>
                      ) : (
                        <div
                          onClick={() => handleViewProfile(fl?.id)}
                          className="w-14 h-14 bg-gradient-to-br from-orange-100 to-orange-50 text-[#F97316] font-black text-xl flex items-center justify-center rounded-full flex-shrink-0 shadow-sm border border-orange-100 cursor-pointer hover:ring-2 hover:ring-[#F97316] transition-all duration-200"
                        >
                          {(fl?.fullName?.[0] || fl?.username?.[0] || "F").toUpperCase()}
                        </div>
                      )}

                      <div className="space-y-2 min-w-0 flex-1">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4
                              onClick={() => handleViewProfile(fl?.id)}
                              className="text-base font-extrabold text-gray-900 truncate cursor-pointer hover:text-[#F97316] transition-colors"
                            >
                              {fl?.fullName || fl?.username || "Freelancer profile"}
                            </h4>
                            <span className="text-xs text-gray-400 font-semibold">
                              @{fl?.username || "unknown"}
                            </span>
                          </div>
                          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider mt-0.5">
                            AI-Matched Applicant
                          </p>
                        </div>

                        <p className="text-gray-600 text-xs sm:text-sm leading-relaxed line-clamp-3 pr-4">
                          {fl?.description || "No bio description provided."}
                        </p>

                        {/* Matching Skills Badges */}
                        {item.skillsMatch && item.skillsMatch.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {item.skillsMatch.map((skill, index) => (
                              <span
                                key={index}
                                className="px-2 py-0.5 bg-emerald-50/60 border border-emerald-100/80 text-emerald-700 text-[10px] font-bold rounded-lg"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Middle: AI Match Score & Performance Info */}
                    <div className="flex flex-row lg:flex-col justify-between lg:justify-center gap-4 bg-gray-50 border border-gray-100/80 rounded-2xl p-4 lg:min-w-[170px] shadow-sm flex-shrink-0">
                      <div className="space-y-1 flex-1 lg:flex-initial">
                        <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                          <span>Smart Match</span>
                          <span className="text-gray-600 font-extrabold">{matchPercent}%</span>
                        </div>
                        <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${scoreProgressClass}`} style={{ width: `${matchPercent}%` }}></div>
                        </div>
                      </div>

                      <div className="hidden lg:block w-full border-t border-gray-200 my-1" />

                      <div className="flex items-center gap-4 lg:justify-between w-auto lg:w-full">
                        <div className="text-left lg:text-center flex-1">
                          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Rating</span>
                          <div className="text-xs font-bold text-gray-800 mt-0.5 flex items-center justify-start lg:justify-center gap-1">
                            <FiStar className="text-yellow-500 fill-yellow-500 w-3.5 h-3.5" />
                            <span>{item.ratingScore ? item.ratingScore.toFixed(1) : "New"}</span>
                          </div>
                        </div>
                        <div className="text-left lg:text-center flex-1">
                          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Gigs</span>
                          <span className="text-xs font-bold text-gray-800 mt-0.5 block">
                            {fl?._count?.gigs || 0} Active
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex sm:flex-row lg:flex-col items-center justify-end gap-2.5 flex-shrink-0 self-stretch lg:self-center lg:min-w-[140px]">
                      <button
                        onClick={() => handleViewProfile(fl?.id)}
                        className="flex-1 lg:flex-initial w-full bg-white hover:bg-orange-50/50 text-gray-700 hover:text-[#F97316] border border-gray-200 hover:border-orange-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] shadow-sm"
                      >
                        <FiUser className="w-3.5 h-3.5" /> View Profile
                      </button>

                      <button
                        onClick={() => {
                          setChatSeller(fl);
                          setShowChatPopup(true);
                        }}
                        className="flex-1 lg:flex-initial w-full bg-white hover:bg-orange-50/50 text-gray-700 hover:text-[#F97316] border border-gray-200 hover:border-orange-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] shadow-sm"
                      >
                        <FiMail className="w-3.5 h-3.5" /> Contact
                      </button>

                      {request.selectedFreelancerId ? (
                        isSelected ? (
                          <div className="flex-1 lg:flex-initial w-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm">
                            <FiCheckCircle className="w-3.5 h-3.5" /> Selected
                          </div>
                        ) : (
                          <div className="flex-1 lg:flex-initial w-full bg-gray-50 text-gray-400 border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
                            Hired
                          </div>
                        )
                      ) : (
                        <button
                          onClick={() => handleSelectFreelancer(fl, fl?.fullName || fl?.username)}
                          disabled={selecting}
                          className="flex-1 lg:flex-initial w-full bg-[#F97316] hover:bg-[#EA580C] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow hover:shadow-md active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-1.5"
                        >
                          Select & Hire
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Delete Modal Confirmation */}
      {deleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-red-50 border border-red-100 p-3 rounded-full">
                <FiAlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Delete Job Request</h3>
            </div>
            <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mb-6">
              Are you sure you want to delete this job request? All applications and Shortlist match scores will be permanently lost. This action is irreversible.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal(false)}
                disabled={deleting}
                className="flex-1 py-2.5 border border-gray-300 text-gray-700 rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow hover:shadow-md transition-colors disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Freelancer Profile Dossier Modal */}
      {profileModalOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in"
          onClick={() => setProfileModalOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 p-6 md:p-8 animate-scale-up relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setProfileModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 p-2.5 rounded-full transition-colors"
              aria-label="Close Profile"
            >
              <FiX className="w-5 h-5" />
            </button>

            {loadingProfile ? (
              <div className="py-24 flex flex-col items-center justify-center gap-3">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#F97316]"></div>
                <p className="text-gray-400 text-xs font-semibold">Retrieving freelancer profile...</p>
              </div>
            ) : profileError ? (
              <div className="py-16 text-center max-w-md mx-auto">
                <FiAlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-gray-800 mb-1">Error Loading Profile</h4>
                <p className="text-gray-500 text-xs leading-relaxed mb-6">{profileError}</p>
                <button
                  onClick={() => setProfileModalOpen(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2.5 rounded-xl text-xs font-bold transition-colors"
                >
                  Close
                </button>
              </div>
            ) : selectedProfile ? (
              <div className="space-y-8 text-left">
                {/* Dossier Header */}
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center border-b border-gray-100 pb-6">
                  {selectedProfile.profile?.user?.profileImage ? (
                    <img
                      src={`${HOST}/${selectedProfile.profile.user.profileImage}`}
                      alt={selectedProfile.profile.user.fullName}
                      className="w-20 h-20 rounded-full object-cover border border-gray-200 shadow-sm flex-shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-orange-100 text-[#F97316] font-black text-3xl flex items-center justify-center rounded-full flex-shrink-0 shadow-sm border border-orange-50">
                      {(selectedProfile.profile?.user?.fullName?.[0] || selectedProfile.profile?.user?.username?.[0] || "F").toUpperCase()}
                    </div>
                  )}

                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-xl md:text-2xl font-black text-gray-900 leading-none">
                        {selectedProfile.profile?.user?.fullName || selectedProfile.profile?.user?.username}
                      </h3>
                      <span className="text-xs text-gray-400 font-bold">
                        @{selectedProfile.profile?.user?.username}
                      </span>
                      
                      {/* Availability status badge */}
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide border ${
                        selectedProfile.profile?.availability === "AVAILABLE"
                          ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                          : selectedProfile.profile?.availability === "BUSY"
                          ? "bg-amber-50 border-amber-100 text-amber-700"
                          : "bg-rose-50 border-rose-100 text-rose-700"
                      }`}>
                        {selectedProfile.profile?.availability?.replace("_", " ") || "AVAILABLE"}
                      </span>
                    </div>

                    <p className="text-[#F97316] text-sm font-extrabold">
                      {selectedProfile.profile?.title || "Freelancer Specialist"}
                    </p>

                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                      Member since {formatDate(selectedProfile.profile?.user?.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Professional Statistics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Hourly Rate</span>
                    <div className="text-sm font-black text-gray-800 mt-1 flex items-baseline justify-center gap-0.5">
                      <span className="text-[10px] text-[#F97316] font-extrabold">LKR</span>
                      <span className="text-lg">
                        {selectedProfile.profile?.hourlyRate?.toLocaleString() || "N/A"}
                      </span>
                    </div>
                  </div>

                  <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Completed Orders</span>
                    <span className="text-lg font-black text-gray-800 mt-1 block">
                      {selectedProfile.stats?.completedOrders || 0}
                    </span>
                  </div>

                  <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Total Earnings</span>
                    <div className="text-sm font-black text-gray-800 mt-1 flex items-baseline justify-center gap-0.5">
                      <span className="text-[10px] text-[#F97316] font-extrabold">LKR</span>
                      <span className="text-lg">
                        {selectedProfile.profile?.totalEarnings?.toLocaleString() || 0}
                      </span>
                    </div>
                  </div>

                  <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Avg Rating</span>
                    <div className="text-lg font-black text-gray-800 mt-1 flex items-center justify-center gap-1">
                      <FiStar className="text-yellow-500 fill-yellow-500 w-4 h-4" />
                      <span>{selectedProfile.stats?.averageRating ? parseFloat(selectedProfile.stats.averageRating).toFixed(1) : "0.0"}</span>
                    </div>
                  </div>

                  <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center col-span-2 md:col-span-1">
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Response Time</span>
                    <span className="text-lg font-black text-gray-800 mt-1 block">
                      {selectedProfile.stats?.responseTime ? `${selectedProfile.stats.responseTime}h` : "N/A"}
                    </span>
                  </div>
                </div>

                {/* Main dossier body (2 column layout) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
                  {/* Left Column: Bio / Skills */}
                  <div className="lg:col-span-2 space-y-6">
                    <div className="space-y-3">
                      <h4 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                        <FiFileText className="text-[#F97316] w-4 h-4" /> Professional Bio
                      </h4>
                      <p className="text-gray-700 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap bg-gray-50/50 border border-gray-100 rounded-2xl p-5 shadow-sm">
                        {selectedProfile.profile?.bio || "No professional biography has been provided."}
                      </p>
                    </div>

                    {/* Portfolio Showcase Section */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                        <FiBriefcase className="text-[#F97316] w-4 h-4" /> Portfolio Showcase
                      </h4>
                      
                      {!selectedProfile.portfolioItems || selectedProfile.portfolioItems.length === 0 ? (
                        <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center text-gray-500 text-xs font-semibold">
                          No verified portfolio items to display.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {selectedProfile.portfolioItems.map((item) => (
                            <div key={item.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col gap-3.5">
                              {item.images && item.images.length > 0 && (
                                <div className="aspect-video w-full rounded-xl overflow-hidden bg-gray-50 border border-gray-100 relative group">
                                  <img
                                    src={`${HOST}/${item.images[0]}`}
                                    alt={item.title}
                                    onClick={() => setLightboxImage(`${HOST}/${item.images[0]}`)}
                                    className="w-full h-full object-cover cursor-zoom-in group-hover:scale-105 transition-transform duration-355"
                                  />
                                </div>
                              )}
                              <div className="space-y-1.5 flex-1 flex flex-col justify-between">
                                <div>
                                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">{item.category}</span>
                                  <h5 className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-1">{item.title}</h5>
                                  <p className="text-gray-600 text-xs line-clamp-2 leading-relaxed mt-1">{item.description}</p>
                                </div>
                                
                                {item.tags && item.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-2.5">
                                    {item.tags.slice(0, 3).map((tag, idx) => (
                                      <span key={idx} className="px-2 py-0.5 bg-gray-100 border border-gray-150 text-gray-600 text-[9px] font-bold rounded-md">
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Skills, Languages, Active Gigs */}
                  <div className="space-y-6">
                    {/* Skills pill container */}
                    <div className="space-y-3.5">
                      <h4 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">Expertise & Skills</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProfile.profile?.skills && selectedProfile.profile.skills.length > 0 ? (
                          selectedProfile.profile.skills.map((skill, index) => (
                            <span
                              key={index}
                              className="px-2.5 py-1 bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold rounded-xl shadow-sm"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-400 text-xs italic">No skills listed.</span>
                        )}
                      </div>
                    </div>

                    {/* Languages pill container */}
                    <div className="space-y-3.5">
                      <h4 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">Languages</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProfile.profile?.languages && selectedProfile.profile.languages.length > 0 ? (
                          selectedProfile.profile.languages.map((lang, index) => (
                            <span
                              key={index}
                              className="px-2.5 py-1 bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold rounded-xl shadow-sm"
                            >
                              {lang}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-400 text-xs italic">No languages listed.</span>
                        )}
                      </div>
                    </div>

                    {/* Active Gigs list */}
                    <div className="space-y-3.5">
                      <h4 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">Active Services / Gigs</h4>
                      
                      {!selectedProfile.gigs || selectedProfile.gigs.length === 0 ? (
                        <div className="border border-dashed border-gray-200 rounded-2xl p-4 text-center text-gray-400 text-xs italic">
                          No active services offered.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {selectedProfile.gigs.map((gig) => (
                            <a
                              href={`/gig/${gig.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              key={gig.id}
                              className="flex gap-3 bg-white border border-gray-100 hover:border-orange-200 rounded-2xl p-3 shadow-sm hover:shadow transition-all group cursor-pointer"
                            >
                              {gig.images && gig.images.length > 0 ? (
                                <img
                                  src={`${HOST}/uploads/${gig.images[0]}`}
                                  alt={gig.title}
                                  className="w-12 h-12 rounded-xl object-cover border border-gray-150 flex-shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
                                  <FiBriefcase className="text-gray-400 w-5 h-5" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                                <h5 className="text-xs font-bold text-gray-700 group-hover:text-[#F97316] line-clamp-1 transition-colors leading-tight">
                                  {gig.title}
                                </h5>
                                <div className="flex items-baseline justify-between mt-1.5">
                                  <span className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">{gig.category}</span>
                                  <div className="flex items-baseline gap-0.5 text-xs font-extrabold text-[#F97316]">
                                    <span className="text-[9px]">LKR</span>
                                    <span>{gig.price?.toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Client Reviews Section */}
                <div className="border-t border-gray-100 pt-6 space-y-4">
                  <h4 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                    <FiStar className="text-[#F97316] w-4 h-4" /> Client Reviews ({selectedProfile.reviews?.length || 0})
                  </h4>

                  {!selectedProfile.reviews || selectedProfile.reviews.length === 0 ? (
                    <div className="border border-dashed border-gray-200 rounded-2xl p-6 text-center text-gray-500 text-xs font-semibold">
                      This freelancer has not received any reviews yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {selectedProfile.reviews.map((rev) => (
                        <div key={rev.id} className="bg-gray-50/50 border border-gray-100 rounded-2xl p-5 shadow-sm space-y-2.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              {rev.reviewer?.profileImage ? (
                                <img
                                  src={`${HOST}/${rev.reviewer.profileImage}`}
                                  alt={rev.reviewer.fullName}
                                  className="w-8 h-8 rounded-full object-cover border border-gray-200"
                                />
                              ) : (
                                <div className="w-8 h-8 bg-purple-100 text-purple-700 font-extrabold text-xs flex items-center justify-center rounded-full border border-purple-50">
                                  {rev.reviewer?.fullName?.[0]?.toUpperCase() || "C"}
                                </div>
                              )}
                              <div>
                                <h5 className="text-xs font-bold text-gray-800">{rev.reviewer?.fullName || "Client"}</h5>
                                <p className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">{formatDate(rev.createdAt)}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <FiStar
                                  key={star}
                                  className={`w-3.5 h-3.5 ${
                                    rev.rating >= star
                                      ? "text-yellow-400 fill-yellow-400"
                                      : "text-gray-200"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-gray-600 text-xs leading-relaxed italic">
                            "{rev.reviewText || "No feedback comments left."}"
                          </p>
                          {rev.gig && (
                            <p className="text-[10px] text-gray-400 font-bold">
                              Project Service: <span className="text-gray-500 font-extrabold">{rev.gig.title}</span>
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Lightbox Immersive Overlay */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[100] bg-black bg-opacity-95 flex items-center justify-center p-4 cursor-zoom-out animate-fade-in"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh] w-full flex items-center justify-center">
            <img
              src={lightboxImage}
              alt="Expanded Preview"
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl select-none"
            />
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-[-40px] right-0 bg-white text-gray-900 hover:bg-gray-100 w-9 h-9 rounded-full flex items-center justify-center font-bold shadow text-sm transition-transform hover:scale-105"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {showChatPopup && userInfo && chatSeller && (
        <ChatPopup
          onClose={() => setShowChatPopup(false)}
          gigId={chatSeller.id}
          seller={chatSeller}
          isUser={true}
        />
      )}

      <Footer />
    </div>
  );
}

export default ViewJobRequest;
