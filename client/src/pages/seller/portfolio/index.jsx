import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import {
  GET_MY_PORTFOLIO_ROUTE,
  DELETE_PORTFOLIO_ITEM_ROUTE,
  HOST,
} from "../../../utils/constants";
import { FiPlus, FiEdit, FiTrash2, FiExternalLink, FiCheck, FiClock, FiX } from "react-icons/fi";

const statusConfig = {
  PENDING: {
    label: "Pending Review",
    color: "yellow",
    bgColor: "bg-yellow-100",
    textColor: "text-yellow-800",
    icon: FiClock,
  },
  VERIFIED: {
    label: "Approved",
    color: "green",
    bgColor: "bg-green-100",
    textColor: "text-green-800",
    icon: FiCheck,
  },
  REJECTED: {
    label: "Rejected",
    color: "red",
    bgColor: "bg-red-100",
    textColor: "text-red-800",
    icon: FiX,
  },
};

function Portfolio() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [portfolioItems, setPortfolioItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [lastFetch, setLastFetch] = useState(Date.now());

  // Fetch on initial mount
  useEffect(() => {
    fetchPortfolio();
  }, []);

  // Refetch whenever we navigate to this page
  useEffect(() => {
    if (router.isReady) {
      fetchPortfolio();
    }
  }, [router.asPath, router.isReady]);

  useEffect(() => {
    if (filter === "ALL") {
      setFilteredItems(portfolioItems);
    } else {
      setFilteredItems(portfolioItems.filter(item => item.verificationStatus === filter));
    }
  }, [filter, portfolioItems]);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      console.log("Fetching portfolio from:", GET_MY_PORTFOLIO_ROUTE);
      const response = await axios.get(GET_MY_PORTFOLIO_ROUTE, {
        withCredentials: true,
      });
      console.log("Portfolio response:", response.data);
      console.log("Portfolio items count:", response.data.portfolioItems?.length || 0);
      setPortfolioItems(response.data.portfolioItems || []);
      setLastFetch(Date.now()); // Update timestamp when data is fetched
    } catch (err) {
      console.error("Error fetching portfolio:", err);
      console.error("Error response:", err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setDeleting(true);
      await axios.delete(DELETE_PORTFOLIO_ITEM_ROUTE(id), {
        withCredentials: true,
      });
      setPortfolioItems(prev => prev.filter(item => item.id !== id));
      setDeleteModal(null);
      setLastFetch(Date.now()); // Update timestamp after delete
    } catch (err) {
      console.error("Error deleting portfolio item:", err);
      alert(err.response?.data?.error || "Failed to delete portfolio item");
    } finally {
      setDeleting(false);
    }
  };

  const getImageUrl = (images) => {
    if (!images || images.length === 0) return "/placeholder-portfolio.png";
    // Add lastFetch timestamp to bust cache when data is updated
    return `${HOST}/${images[0]}?t=${lastFetch}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Portfolio</h1>
            <p className="text-gray-600 mt-2">Showcase your best work to attract clients</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-3">
            <button
              onClick={() => router.push("/seller/freelancer-profile")}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Edit Profile
            </button>
            <button
              onClick={() => router.push("/seller/portfolio/add")}
              className="flex items-center gap-2 px-6 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg font-semibold transition-colors"
            >
              <FiPlus size={20} />
              Add Portfolio Item
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {["ALL", "PENDING", "VERIFIED", "REJECTED"].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-2 rounded-lg font-semibold whitespace-nowrap transition-colors ${
                filter === status
                  ? "bg-[#F97316] text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {status === "ALL" ? "All" : statusConfig[status]?.label || status}
              <span className="ml-2 text-sm">
                ({status === "ALL" ? portfolioItems.length : portfolioItems.filter(i => i.verificationStatus === status).length})
              </span>
            </button>
          ))}
        </div>

        {/* Portfolio Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                <FiPlus size={48} className="text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {filter === "ALL" ? "No Portfolio Items Yet" : `No ${statusConfig[filter]?.label} Items`}
              </h3>
              <p className="text-gray-600 mb-6">
                {filter === "ALL" 
                  ? "Start building your portfolio by adding your first project"
                  : `You don't have any ${statusConfig[filter]?.label.toLowerCase()} portfolio items`}
              </p>
              <button
                onClick={() => router.push("/seller/portfolio/add")}
                className="inline-flex items-center gap-2 px-8 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg font-semibold transition-colors"
              >
                <FiPlus size={20} />
                Add Your First Portfolio Item
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map(item => {
              const statusInfo = statusConfig[item.verificationStatus] || statusConfig.PENDING;
              const StatusIcon = statusInfo.icon;

              return (
                <div key={item.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
                  {/* Image */}
                  <div className="relative h-48 bg-gray-200">
                    <img
                      src={getImageUrl(item.images)}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = "/placeholder-portfolio.png";
                      }}
                    />
                    <div className="absolute top-3 right-3">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 ${statusInfo.bgColor} ${statusInfo.textColor} rounded-full text-sm font-semibold`}>
                        <StatusIcon size={14} />
                        {statusInfo.label}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
                      {item.title}
                    </h3>
                    
                    {item.category && (
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full mb-3">
                        {item.category}
                      </span>
                    )}

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {item.description}
                    </p>

                    {/* Tags */}
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {item.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {tag}
                          </span>
                        ))}
                        {item.tags.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded">
                            +{item.tags.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Project Details */}
                    <div className="text-xs text-gray-500 mb-4 space-y-1">
                      {item.clientName && (
                        <div>Client: <span className="font-medium text-gray-700">{item.clientName}</span></div>
                      )}
                      {item.completionDate && (
                        <div>Completed: <span className="font-medium text-gray-700">{new Date(item.completionDate).toLocaleDateString()}</span></div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-4 border-t">
                      {item.projectUrl && (
                        <a
                          href={item.projectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                        >
                          <FiExternalLink size={16} />
                          View
                        </a>
                      )}
                      <button
                        onClick={() => router.push(`/seller/portfolio/edit/${item.id}`)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                      >
                        <FiEdit size={16} />
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteModal(item)}
                        className="flex items-center justify-center gap-2 px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-3">Delete Portfolio Item?</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{deleteModal.title}"? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal(null)}
                disabled={deleting}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteModal.id)}
                disabled={deleting}
                className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Portfolio;
