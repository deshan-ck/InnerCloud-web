import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import { 
  GET_BUYER_JOB_REQUESTS_ROUTE,
  DELETE_JOB_REQUEST_ROUTE,
  HOST
} from "../../utils/constants";
import { FiBriefcase } from "react-icons/fi";

function BuyerRequests() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [deleteModal, setDeleteModal] = useState({ show: false, requestId: null, title: "" });
  const [deleting, setDeleting] = useState(false);
  const [imgErrors, setImgErrors] = useState({});

  const getRequestImage = (attachments) => {
    if (!attachments || attachments.length === 0) return null;
    const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"];
    const firstImage = attachments.find(file => 
      imageExtensions.some(ext => file.toLowerCase().endsWith(ext))
    );
    if (firstImage) {
      if (firstImage.startsWith("http")) return firstImage;
      const normalizedPath = firstImage.replace(/\\/g, "/");
      const cleanPath = normalizedPath.startsWith("/") ? normalizedPath.substring(1) : normalizedPath;
      return `${HOST}/${cleanPath}`;
    }
    return null;
  };

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  // Fetch on initial mount and when navigating back
  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const queryParam = filter !== "ALL" ? `?status=${filter}` : "";
      const response = await axios.get(
        `${GET_BUYER_JOB_REQUESTS_ROUTE}${queryParam}`,
        { withCredentials: true }
      );
      setRequests(response.data.jobRequests || []);
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      DRAFT: "bg-gray-100 text-gray-800",
      OPEN: "bg-blue-100 text-blue-800",
      SHORTLISTING: "bg-amber-100 text-amber-800",
      FREELANCER_SELECTED: "bg-green-100 text-green-800",
      CLOSED: "bg-gray-200 text-gray-650",
      CANCELLED: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleViewRequest = (requestId) => {
    router.push(`/buyer/requests/${requestId}`);
  };

  const handleEditRequest = (requestId) => {
    router.push(`/buyer/requests/edit/${requestId}`);
  };

  const openDeleteModal = (requestId, title) => {
    setDeleteModal({ show: true, requestId, title });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ show: false, requestId: null, title: "" });
  };

  const handleDeleteRequest = async () => {
    try {
      setDeleting(true);
      await axios.delete(DELETE_JOB_REQUEST_ROUTE(deleteModal.requestId), {
        withCredentials: true,
      });
      setRequests(requests.filter(req => req.id !== deleteModal.requestId));
      closeDeleteModal();
    } catch (error) {
      console.error("Error deleting request:", error);
      alert("Failed to delete request. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Job Requests</h1>
            <p className="text-gray-600 mt-2">Manage and track your posted job requests</p>
          </div>
          <button
            onClick={() => router.push("/buyer/create-request")}
            className="bg-[#F97316] hover:bg-[#EA580C] text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors shadow-md hover:shadow-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Post New Job
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6 p-2 flex gap-2 overflow-x-auto">
          {["ALL", "OPEN", "SHORTLISTING", "FREELANCER_SELECTED", "CLOSED"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-md font-medium whitespace-nowrap transition-colors ${
                filter === status
                  ? "bg-[#F97316] text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {status.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* Requests List */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <svg
              className="mx-auto h-16 w-16 text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No job requests found</h3>
            <p className="text-gray-600 mb-6">
              {filter === "ALL" 
                ? "You haven't created any job requests yet."
                : `You don't have any ${filter.toLowerCase().replace("_", " ")} requests.`}
            </p>
            <button
              onClick={() => router.push("/buyer/create-request")}
              className="bg-[#F97316] hover:bg-[#EA580C] text-white px-6 py-3 rounded-lg font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Your First Job Request
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => {
              const imageUrl = imgErrors[request.id] ? null : getRequestImage(request.attachments);
              return (
                <div
                  key={request.id}
                  className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6 border border-gray-200 flex flex-col md:flex-row gap-6 items-start animate-fade-in"
                >
                  {/* Request Details */}
                  <div className="flex-grow w-full flex flex-col min-w-0">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-grow min-w-0 pr-4">
                        <div className="flex flex-wrap items-start gap-3 justify-between md:justify-start">
                          <h3 className="text-xl font-bold text-gray-900 leading-snug truncate">
                            {request.title}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide whitespace-nowrap self-start ${getStatusBadgeColor(
                              request.status
                            )}`}
                          >
                            {request.status.replace("_", " ")}
                          </span>
                        </div>
                        <p className="text-gray-605 mt-2 line-clamp-2 text-sm leading-relaxed">{request.description}</p>
                      </div>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-xs bg-gray-50/50 p-3 rounded-xl border border-gray-100/50">
                      <div>
                        <p className="text-gray-400 font-semibold uppercase tracking-wider text-[9px] mb-0.5">Category</p>
                        <p className="font-bold text-gray-800 truncate">{request.category}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 font-semibold uppercase tracking-wider text-[9px] mb-0.5">Budget Range</p>
                        <p className="font-extrabold text-gray-900">
                          LKR {request.budgetMin?.toLocaleString()} - {request.budgetMax?.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-400 font-semibold uppercase tracking-wider text-[9px] mb-0.5">Timeline</p>
                        <p className="font-bold text-gray-800">{request.timeline} days</p>
                      </div>
                      <div>
                        <p className="text-gray-400 font-semibold uppercase tracking-wider text-[9px] mb-0.5">Date Posted</p>
                        <p className="font-bold text-gray-800">{formatDate(request.createdAt)}</p>
                      </div>
                    </div>

                    {/* Skills */}
                    {request.requiredSkills && request.requiredSkills.length > 0 && (
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-1.5">
                          {request.requiredSkills.map((skill, index) => (
                            <span
                              key={index}
                              className="bg-orange-50 text-[#F97316] border border-orange-100/50 px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Attachments */}
                    {request.attachments && request.attachments.length > 0 && (
                      <div className="mb-4 text-[11px] text-gray-400 font-semibold flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                          />
                        </svg>
                        <span>{request.attachments.length} file attachment(s)</span>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2.5 pt-4 border-t border-gray-100 mt-2">
                      <button
                        onClick={() => handleViewRequest(request.id)}
                        className="flex items-center gap-1.5 bg-[#F97316] hover:bg-[#EA580C] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow active:scale-95 duration-200"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        View Details
                      </button>
                      
                      {!(["CLOSED", "CANCELLED"].includes(request.status)) && (
                        <>
                          <button
                            onClick={() => handleEditRequest(request.id)}
                            className="flex items-center gap-1.5 bg-white hover:bg-blue-50 text-blue-600 border border-blue-200 hover:border-blue-300 px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 duration-200"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                          </button>
                          <button
                            onClick={() => openDeleteModal(request.id, request.title)}
                            className="flex items-center gap-1.5 bg-white hover:bg-rose-50 text-rose-600 border border-gray-200 hover:border-rose-200 px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 duration-200"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Thumbnail Image / Placeholder */}
                  <div className="w-64 h-64 rounded-xl overflow-hidden bg-gray-50 border border-gray-150 flex-shrink-0 relative self-center md:self-start">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={request.title}
                        className="w-full h-full object-cover"
                        onError={() => {
                          setImgErrors((prev) => ({ ...prev, [request.id]: true }));
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-orange-100 to-orange-50 flex flex-col items-center justify-center p-6 text-center">
                        <FiBriefcase className="w-16 h-16 text-[#F97316] mb-4" />
                        <span className="text-xs font-bold text-gray-505 uppercase tracking-widest leading-tight">
                          {request.category || "Job Request"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-100 p-3 rounded-full">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Job Request</h3>
              </div>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "<strong>{deleteModal.title}</strong>"? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={closeDeleteModal}
                disabled={deleting}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteRequest}
                disabled={deleting}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BuyerRequests;
