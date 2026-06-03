import { GET_USER_GIGS_ROUTE, HOST } from "../../../utils/constants";
import axios from "axios";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { FiEdit, FiTrash2, FiEye, FiDollarSign, FiClock, FiStar } from "react-icons/fi";

function Index() {
  const router = useRouter();
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch on initial mount
  useEffect(() => {
    getUserGigs();
  }, []);

  // Refetch whenever we navigate to this page
  useEffect(() => {
    if (router.isReady) {
      getUserGigs();
    }
  }, [router.asPath, router.isReady]);

  const getUserGigs = async () => {
    try {
      setLoading(true);
      console.log("Fetching gigs from:", GET_USER_GIGS_ROUTE);
      const {
        data: { gigs: gigsData },
      } = await axios.get(GET_USER_GIGS_ROUTE, {
        withCredentials: true,
      });
      console.log("Gigs fetched:", gigsData?.length || 0);
      setGigs(gigsData || []);
    } catch (err) {
      console.error("Error fetching gigs:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setDeleting(true);
      // Add delete API call here when backend is ready
      // await axios.delete(DELETE_GIG_ROUTE(id), { withCredentials: true });
      setGigs(prev => prev.filter(gig => gig.id !== id));
      setDeleteModal(null);
    } catch (err) {
      console.error("Error deleting gig:", err);
      alert(err.response?.data?.error || "Failed to delete gig");
    } finally {
      setDeleting(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      ACTIVE: { bg: "bg-green-100", text: "text-green-800", label: "Active" },
      PAUSED: { bg: "bg-yellow-100", text: "text-yellow-800", label: "Paused" },
      DRAFT: { bg: "bg-gray-100", text: "text-gray-800", label: "Draft" },
      PENDING: { bg: "bg-blue-100", text: "text-blue-800", label: "Pending" },
    };
    return colors[status] || colors.ACTIVE;
  };

  const stats = {
    total: gigs.length,
    active: gigs.length, // All gigs are active since no status field in DB
    totalViews: gigs.reduce((sum, g) => sum + (g.views || 0), 0),
    totalOrders: gigs.reduce((sum, g) => sum + (g.orders || 0), 0),
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Gigs</h1>
            <p className="text-gray-600 mt-2">Manage and track your service offerings</p>
          </div>
          <button
            onClick={() => router.push("/seller/gigs/create")}
            className="mt-4 md:mt-0 bg-[#F97316] hover:bg-[#EA580C] text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors shadow-md hover:shadow-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New Gig
          </button>
        </div>

        {/* Stats Cards */}
        {gigs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Gigs</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Gigs</p>
                  <p className="text-3xl font-bold text-green-600 mt-1">{stats.active}</p>
                </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Views</p>
                  <p className="text-3xl font-bold text-purple-600 mt-1">{stats.totalViews}</p>
                </div>
                <div className="bg-purple-100 p-3 rounded-full">
                  <FiEye className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Orders</p>
                  <p className="text-3xl font-bold text-orange-600 mt-1">{stats.totalOrders}</p>
                </div>
                <div className="bg-orange-100 p-3 rounded-full">
                  <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Gigs Grid */}
        {gigs.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No Gigs Yet</h3>
              <p className="text-gray-600 mb-6">Create your first gig to start offering your services</p>
              <button
                onClick={() => router.push("/seller/gigs/create")}
                className="bg-[#F97316] hover:bg-[#EA580C] text-white px-8 py-3 rounded-lg font-semibold transition-colors inline-flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Your First Gig
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gigs.map((gig) => {
              // Since gigs don't have status field in DB yet, default to ACTIVE
              const statusInfo = getStatusColor('ACTIVE');
              
              return (
                <div key={gig.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
                  {/* Image */}
                  <div className="relative h-48 bg-gray-200">
                    {gig.images && gig.images.length > 0 ? (
                      <img
                        src={`${HOST}/uploads/${gig.images[0]}`}
                        alt={gig.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = "/placeholder-gig.png";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200">
                        <svg className="w-16 h-16 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute top-3 right-3">
                      <span className={`inline-flex items-center px-3 py-1 ${statusInfo.bg} ${statusInfo.text} rounded-full text-xs font-semibold`}>
                        {statusInfo.label}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 min-h-[56px]">
                      {gig.title}
                    </h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                        {gig.category}
                      </span>
                      {gig.rating && (
                        <div className="flex items-center gap-1 text-sm">
                          <FiStar className="text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold">{gig.rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 mb-4 text-sm">
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <FiEye className="mx-auto mb-1 text-gray-500" />
                        <p className="font-semibold text-gray-900">{gig.views || 0}</p>
                        <p className="text-xs text-gray-500">Views</p>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <svg className="w-4 h-4 mx-auto mb-1 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        <p className="font-semibold text-gray-900">{gig.orders || 0}</p>
                        <p className="text-xs text-gray-500">Orders</p>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <FiClock className="mx-auto mb-1 text-gray-500" />
                        <p className="font-semibold text-gray-900">{gig.deliveryTime || gig.time}</p>
                        <p className="text-xs text-gray-500">Days</p>
                      </div>
                    </div>

                    {/* Price & Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="flex items-center gap-1 font-bold text-gray-900">
                        <span className="text-sm text-green-600">LKR</span>
                        <span className="text-2xl">{gig.price}</span>
                      </div>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => router.push(`/seller/gigs/${gig.id}`)}
                          className="p-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                          title="Edit"
                        >
                          <FiEdit size={18} />
                        </button>
                        <button
                          onClick={() => setDeleteModal(gig)}
                          className="p-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          <FiTrash2 size={18} />
                        </button>
                      </div>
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
            <h3 className="text-xl font-bold text-gray-900 mb-3">Delete Gig?</h3>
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

export default Index;
