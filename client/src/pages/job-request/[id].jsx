import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import { useStateProvider } from "../../context/StateContext";
import {
  GET_JOB_REQUEST_ROUTE,
  APPLY_JOB_REQUEST_ROUTE,
  WITHDRAW_JOB_REQUEST_ROUTE,
  GET_PUBLIC_USER_PROFILE_ROUTE,
  HOST
} from "../../utils/constants";
import {
  FiArrowLeft,
  FiBriefcase,
  FiClock,
  FiDollarSign,
  FiCalendar,
  FiUser,
  FiCheckCircle,
  FiFileText,
  FiDownload,
  FiAlertCircle,
  FiImage,
  FiAward,
  FiX,
  FiGlobe,
  FiMail,
  FiPhone
} from "react-icons/fi";

function JobRequestDetails() {
  const router = useRouter();
  const { id } = router.query;
  const [{ userInfo, isSeller }] = useStateProvider();

  const [request, setRequest] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Lightbox State
  const [lightboxImage, setLightboxImage] = useState(null);

  // Buyer Profile Modal State
  const [selectedBuyerProfile, setSelectedBuyerProfile] = useState(null);
  const [loadingBuyerProfile, setLoadingBuyerProfile] = useState(false);
  const [buyerProfileModalOpen, setBuyerProfileModalOpen] = useState(false);
  const [buyerProfileError, setBuyerProfileError] = useState("");

  useEffect(() => {
    if (id) {
      fetchRequestDetails();
    }
  }, [id]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setBuyerProfileModalOpen(false);
        setLightboxImage(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleViewBuyerProfile = async (buyerId) => {
    try {
      setLoadingBuyerProfile(true);
      setBuyerProfileError("");
      setSelectedBuyerProfile(null);
      setBuyerProfileModalOpen(true);

      const response = await axios.get(GET_PUBLIC_USER_PROFILE_ROUTE(buyerId), {
        withCredentials: true,
      });

      setSelectedBuyerProfile(response.data.user);
    } catch (err) {
      console.error("Error loading buyer profile:", err);
      setBuyerProfileError(err.response?.data?.error || "Failed to load buyer profile.");
    } finally {
      setLoadingBuyerProfile(false);
    }
  };

  const fetchRequestDetails = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get(GET_JOB_REQUEST_ROUTE(id), {
        withCredentials: true,
      });
      setRequest(response.data.jobRequest);
      setHasApplied(response.data.hasApplied);
    } catch (err) {
      console.error("Error fetching job request:", err);
      setError("Failed to load job request details. It may not exist or you might not have access.");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!userInfo) {
      alert("Please log in to apply for this job request.");
      return;
    }
    if (!isSeller) {
      alert("Only sellers/freelancers can apply to job requests.");
      return;
    }

    try {
      setApplying(true);
      setError("");
      setSuccess("");
      
      const response = await axios.post(
        APPLY_JOB_REQUEST_ROUTE(id),
        {},
        { withCredentials: true }
      );
      
      setHasApplied(true);
      setSuccess("Your application was submitted successfully! The buyer has been notified.");
    } catch (err) {
      console.error("Error applying to job request:", err);
      const backendError = err.response?.data?.error || "Failed to submit application. Please try again.";
      setError(backendError);
    } finally {
      setApplying(false);
    }
  };

  const handleWithdraw = async () => {
    if (!userInfo) {
      alert("Please log in to withdraw your application.");
      return;
    }
    if (!isSeller) {
      alert("Only sellers/freelancers can manage applications.");
      return;
    }

    try {
      setApplying(true);
      setError("");
      setSuccess("");
      
      await axios.delete(
        WITHDRAW_JOB_REQUEST_ROUTE(id),
        { withCredentials: true }
      );
      
      setHasApplied(false);
      setSuccess("Your application has been withdrawn successfully.");
    } catch (err) {
      console.error("Error withdrawing from job request:", err);
      const backendError = err.response?.data?.error || "Failed to withdraw application. Please try again.";
      setError(backendError);
    } finally {
      setApplying(false);
    }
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
      <div className="min-h-screen bg-gray-50 flex justify-center items-center py-32">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
          <p className="text-gray-500 font-medium text-sm">Loading request details...</p>
        </div>
      </div>
    );
  }

  if (error && !request) {
    return (
      <div className="min-h-screen bg-gray-50 py-16 px-4">
        <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
          <FiAlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="bg-[#F97316] hover:bg-[#EA580C] text-white px-6 py-3 rounded-xl font-semibold transition-all inline-flex items-center gap-2"
          >
            <FiArrowLeft /> Back to Homepage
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
    <div className="min-h-screen bg-[#FAFAFA] pb-16 pt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back navigation */}
        <button
          onClick={() => router.push("/")}
          className="group flex items-center gap-2 text-gray-600 hover:text-[#F97316] font-medium mb-6 transition-all"
        >
          <FiArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Gigs & Requests</span>
        </button>

        {/* Success/Error Banner */}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-3 animate-fade-in shadow-sm">
            <FiCheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <p className="text-sm font-medium">{success}</p>
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center gap-3 animate-fade-in shadow-sm">
            <FiAlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left Column: Scope & Deliverables */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Header info */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="px-3 py-1 bg-orange-50 text-[#F97316] border border-orange-100 rounded-full text-xs font-semibold uppercase tracking-wider">
                  {request.category}
                </span>
                {request.subcategory && (
                  <span className="px-3 py-1 bg-gray-50 text-gray-600 border border-gray-100 rounded-full text-xs font-medium">
                    {request.subcategory}
                  </span>
                )}
                <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-xs font-semibold capitalize ml-auto">
                  {request.status}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight mb-4">
                {request.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 pt-4 border-t border-gray-100">
                <div
                  onClick={() => handleViewBuyerProfile(request.buyerId)}
                  className="flex items-center gap-2 cursor-pointer group"
                >
                  {request.buyer?.profileImage ? (
                    <img
                      src={`${HOST}/${request.buyer.profileImage}`}
                      alt={request.buyer.fullName || "Buyer"}
                      className="w-8 h-8 rounded-full object-cover border border-gray-200 group-hover:ring-2 group-hover:ring-[#F97316] transition-all"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center font-bold text-xs text-[#F97316] group-hover:ring-2 group-hover:ring-[#F97316] transition-all">
                      {request.buyer?.fullName?.[0]?.toUpperCase() || request.buyer?.email?.[0]?.toUpperCase() || "B"}
                    </div>
                  )}
                  <span className="font-semibold text-gray-700 group-hover:text-[#F97316] transition-colors">
                    {request.buyer?.isOrganization
                      ? request.buyer.organizationName
                      : request.buyer?.fullName || "Private Buyer"}
                  </span>
                </div>
                <div className="hidden sm:block text-gray-300">|</div>
                <div className="flex items-center gap-1.5">
                  <FiCalendar className="w-4 h-4 text-gray-400" />
                  <span>Posted on {formatDate(request.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* Attachments Section */}
            {((imageAttachments.length > 0) || (otherAttachments.length > 0)) && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-6">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <FiImage className="text-[#F97316]" /> Project Attachments
                </h2>

                {/* Images Gallery */}
                {imageAttachments.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Image Previews</h3>
                    {imageAttachments.length === 1 ? (
                      <div
                        className="group relative w-64 h-64 md:w-80 md:h-80 rounded-xl overflow-hidden bg-gray-50 border border-gray-200 cursor-pointer shadow-sm hover:shadow hover:border-[#F97316] transition-all"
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
                              className="group relative aspect-square w-full rounded-xl overflow-hidden bg-gray-50 border border-gray-200 cursor-pointer shadow-sm hover:shadow hover:border-[#F97316] transition-all"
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

                {/* Other Files */}
                {otherAttachments.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-gray-100">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Document & Code Files</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {otherAttachments.map((attachment, index) => {
                        const fileName = attachment.split(/[/\\]/).pop();
                        const fileUrl = `${HOST}/${attachment.replace(/\\/g, "/")}`;
                        return (
                          <a
                            key={index}
                            href={fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl hover:bg-orange-50 hover:border-orange-200 hover:text-[#F97316] transition-all group"
                          >
                            <div className="flex items-center gap-3 overflow-hidden">
                              <FiFileText className="w-5 h-5 text-gray-400 group-hover:text-[#F97316]" />
                              <span className="text-sm font-medium text-gray-700 group-hover:text-[#F97316] truncate">
                                {fileName}
                              </span>
                            </div>
                            <FiDownload className="w-4 h-4 text-gray-400 group-hover:text-[#F97316] flex-shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FiFileText className="text-[#F97316]" /> Project Scope & Description
              </h2>
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                {request.description}
              </p>
            </div>

            {/* Deliverables */}
            {request.deliverables && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-4">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <FiCheckCircle className="text-[#F97316]" /> Required Deliverables
                </h2>
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                  {request.deliverables}
                </p>
              </div>
            )}

            {/* Required Skills */}
            {request.requiredSkills && request.requiredSkills.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-4">
                <h2 className="text-lg font-bold text-gray-900">Required Skillsets</h2>
                <div className="flex flex-wrap gap-2">
                  {request.requiredSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3.5 py-1.5 bg-gray-50 hover:bg-orange-50 border border-gray-200 hover:border-orange-200 text-gray-700 hover:text-[#F97316] rounded-xl text-xs font-semibold transition-all duration-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Pricing & Quick Application Sidebar */}
          <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-40">
            
            {/* Value card */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 space-y-6">
              
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Budget Range</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-xs font-extrabold text-[#F97316]">LKR</span>
                    <span className="text-2xl md:text-3xl font-extrabold text-gray-900">
                      {request.budgetMin?.toLocaleString()} - {request.budgetMax?.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-100">
                  <div>
                    <span className="text-xs font-medium text-gray-400 block">Timeline</span>
                    <div className="flex items-center gap-1.5 mt-1 font-semibold text-gray-900">
                      <FiClock className="text-gray-400" />
                      <span>{request.timeline} Days</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-gray-400 block">Status</span>
                    <div className="flex items-center gap-1.5 mt-1 font-semibold text-emerald-600">
                      <FiCheckCircle className="text-emerald-500" />
                      <span className="capitalize">{request.status?.toLowerCase()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Button Section */}
              <div className="space-y-3">
                {!userInfo ? (
                  <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-center">
                    <FiAlertCircle className="w-5 h-5 text-amber-600 mx-auto mb-2" />
                    <p className="text-xs text-amber-800 font-medium leading-relaxed">
                      Please log in to apply.
                    </p>
                  </div>
                ) : !isSeller ? (
                  <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl text-center">
                    <FiAward className="w-6 h-6 text-[#F97316] mx-auto mb-2" />
                    <p className="text-xs text-orange-800 font-medium leading-relaxed">
                      You are logged in as a buyer. Only registered freelancer profiles can apply to public requests.
                    </p>
                  </div>
                ) : userInfo?.verificationStatus !== "VERIFIED" ? (
                  <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-center">
                    <FiAlertCircle className="w-6 h-6 text-amber-600 mx-auto mb-2" />
                    <p className="text-xs text-amber-800 font-extrabold leading-relaxed">
                      Verification Required
                    </p>
                    <p className="text-[10px] text-amber-700 mt-1 leading-relaxed">
                      Your seller account is not verified yet. Please go to your profile page, complete setup, and upload your identity document for review.
                    </p>
                    <button
                      onClick={() => router.push("/seller/freelancer-profile")}
                      className="mt-3 w-full bg-amber-600 hover:bg-amber-700 text-white py-2 px-3 rounded-lg text-xs font-bold transition-all shadow-sm"
                    >
                      Verify Now
                    </button>
                  </div>
                ) : hasApplied ? (
                  <>
                    <div className="w-full bg-emerald-50 text-emerald-700 border border-emerald-200 py-3.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm">
                      <FiCheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" /> Applied Successfully
                    </div>
                    <button
                      onClick={handleWithdraw}
                      disabled={applying}
                      className="w-full bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 hover:border-rose-300 py-3.5 px-4 rounded-xl font-bold transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
                    >
                      {applying ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-rose-600"></div>
                          <span>Withdrawing...</span>
                        </>
                      ) : (
                        <>
                          <FiX className="w-4 h-4" /> Withdraw Application
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleApply}
                    disabled={applying}
                    className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white py-3.5 px-4 rounded-xl font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:shadow-md disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
                  >
                    {applying ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <FiBriefcase /> Apply to Request
                      </>
                    )}
                  </button>
                )}

                {isSeller && !hasApplied && (
                  <p className="text-[11px] text-gray-400 text-center leading-relaxed px-2">
                    Applying uses our smart compatibility engine to evaluate your active services and reviews, placing you instantly on the buyer's radar.
                  </p>
                )}
              </div>
            </div>
            
            {/* Safety tips / FAQ card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Freelancing Safely</h3>
              <ul className="text-xs text-gray-500 space-y-2 list-disc list-inside">
                <li>Never share personal contact info prior to booking.</li>
                <li>Ensure project deliverables are clearly defined.</li>
                <li>All payments are securely held in InnerCloud Escrow.</li>
              </ul>
            </div>

          </div>
        </div>
      </div>

      {/* Buyer Profile Dossier Modal */}
      {buyerProfileModalOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 overflow-y-auto animate-fade-in"
          onClick={() => setBuyerProfileModalOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 p-6 md:p-8 animate-scale-up relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setBuyerProfileModalOpen(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 p-2.5 rounded-full transition-colors"
              aria-label="Close Profile"
            >
              <FiX className="w-5 h-5" />
            </button>

            {loadingBuyerProfile ? (
              <div className="py-24 flex flex-col items-center justify-center gap-3">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#F97316]"></div>
                <p className="text-gray-400 text-xs font-semibold">Retrieving buyer profile...</p>
              </div>
            ) : buyerProfileError ? (
              <div className="py-16 text-center max-w-md mx-auto">
                <FiAlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-gray-800 mb-1">Error Loading Profile</h4>
                <p className="text-gray-500 text-xs leading-relaxed mb-6">{buyerProfileError}</p>
                <button
                  onClick={() => setBuyerProfileModalOpen(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2.5 rounded-xl text-xs font-bold transition-colors"
                >
                  Close
                </button>
              </div>
            ) : selectedBuyerProfile ? (
              <div className="space-y-6 text-left">
                {/* Dossier Header */}
                <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center border-b border-gray-100 pb-5">
                  {selectedBuyerProfile.profileImage ? (
                    <img
                      src={`${HOST}/${selectedBuyerProfile.profileImage}`}
                      alt={selectedBuyerProfile.fullName}
                      className="w-16 h-16 rounded-full object-cover border border-gray-200 shadow-sm flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-orange-100 text-[#F97316] font-black text-2xl flex items-center justify-center rounded-full flex-shrink-0 shadow-sm border border-orange-50">
                      {(selectedBuyerProfile.fullName?.[0] || selectedBuyerProfile.username?.[0] || "B").toUpperCase()}
                    </div>
                  )}

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg md:text-xl font-extrabold text-gray-900 leading-none">
                        {selectedBuyerProfile.fullName || "Private Buyer"}
                      </h3>
                      <span className="text-xs text-gray-400 font-semibold">
                        @{selectedBuyerProfile.username || "anonymous"}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-orange-50 border border-orange-100 text-[#F97316] tracking-wide">
                        Buyer
                      </span>
                    </div>

                    <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                      Member since {formatDate(selectedBuyerProfile.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Country/City/Timezone quick stats */}
                <div className="grid grid-cols-3 gap-3 bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Location</span>
                    <span className="text-xs font-bold text-gray-800 mt-1 block truncate">
                      {selectedBuyerProfile.city && selectedBuyerProfile.country
                        ? `${selectedBuyerProfile.city}, ${selectedBuyerProfile.country}`
                        : selectedBuyerProfile.country || "Global"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Timezone</span>
                    <span className="text-xs font-bold text-gray-800 mt-1 block truncate">
                      {selectedBuyerProfile.timezone || "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Requests Posted</span>
                    <span className="text-xs font-black text-[#F97316] mt-1 block">
                      {selectedBuyerProfile._count?.jobRequests || 0}
                    </span>
                  </div>
                </div>

                {/* Professional Biography / Description */}
                <div className="space-y-2">
                  <h4 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FiFileText className="text-[#F97316] w-3.5 h-3.5" /> About the Client
                  </h4>
                  <p className="text-gray-700 text-xs leading-relaxed whitespace-pre-wrap bg-gray-50/50 border border-gray-100 rounded-2xl p-4 shadow-sm">
                    {selectedBuyerProfile.description || "This client has not provided a biography yet."}
                  </p>
                </div>

                {/* Organization Details (Rendered only if isOrganization is true) */}
                {selectedBuyerProfile.isOrganization && (
                  <div className="space-y-4 pt-2">
                    <h4 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider">Company / Organization Details</h4>
                    <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                        <div>
                          <span className="text-gray-400 block">Organization Name</span>
                          <span className="font-semibold text-gray-800">{selectedBuyerProfile.organizationName || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block">Industry Sector</span>
                          <span className="font-semibold text-gray-800">{selectedBuyerProfile.industry || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block">Company Size</span>
                          <span className="font-semibold text-gray-800">{selectedBuyerProfile.companySize ? `${selectedBuyerProfile.companySize} employees` : "N/A"}</span>
                        </div>
                        {selectedBuyerProfile.organizationWebsite && (
                          <div>
                            <span className="text-gray-400 block">Website</span>
                            <a
                              href={selectedBuyerProfile.organizationWebsite}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-[#F97316] hover:text-[#EA580C] hover:underline flex items-center gap-1 mt-0.5"
                            >
                              <FiGlobe className="w-3.5 h-3.5" /> Visit Site
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Lightbox Immersive Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[100] bg-black bg-opacity-90 flex items-center justify-center p-4 cursor-zoom-out animate-fade-in"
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
              className="absolute top-[-40px] right-0 bg-white text-gray-900 hover:bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-lg text-lg transition-transform hover:scale-105"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobRequestDetails;
