import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import Link from "next/link";
import {
  GET_ORDER_DETAILS_ROUTE,
  GET_ORDER_FILES_ROUTE,
  UPLOAD_ORDER_FILES_ROUTE,
  DOWNLOAD_FILE_ROUTE,
  REQUEST_REVISION_ROUTE,
  GET_REVISIONS_ROUTE,
  ACCEPT_DELIVERY_ROUTE,
  ACCEPT_ORDER_ROUTE,
  REJECT_ORDER_ROUTE,
  UPLOAD_DELIVERY_ROUTE,
} from "../../../utils/constants";
import ReviewModal from "../../../components/ReviewModal";
import DisputeModal from "../../../components/DisputeModal";
import { useStateProvider } from "../../../context/StateContext";

function OrderDetails() {
  const router = useRouter();
  const { orderId } = router.query;
  const [order, setOrder] = useState(null);
  const [files, setFiles] = useState([]);
  const [revisions, setRevisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [revisionData, setRevisionData] = useState({ reason: "", description: "" });
  const [error, setError] = useState("");

  const [{ userInfo }] = useStateProvider();
  const [showDeliveryForm, setShowDeliveryForm] = useState(false);
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [deliveryFiles, setDeliveryFiles] = useState([]);
  const [submittingDelivery, setSubmittingDelivery] = useState(false);

  const isFreelancer = order && userInfo && order.gig?.createdBy?.id === userInfo.id;

  const handleAcceptOrder = async () => {
    try {
      await axios.post(ACCEPT_ORDER_ROUTE(orderId), {}, { withCredentials: true });
      fetchOrderDetails();
      alert("Order accepted successfully!");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to accept order");
    }
  };

  const handleRejectOrder = async () => {
    const reason = prompt("Please enter the reason for rejection:");
    if (reason === null) return; // User cancelled prompt
    try {
      await axios.post(REJECT_ORDER_ROUTE(orderId), { reason }, { withCredentials: true });
      fetchOrderDetails();
      alert("Order rejected successfully.");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to reject order");
    }
  };

  const handleDeliverOrder = async (e) => {
    e.preventDefault();
    if (!deliveryFiles || deliveryFiles.length === 0) {
      setError("Please select at least one delivery file");
      return;
    }
    setSubmittingDelivery(true);
    setError("");
    try {
      const formData = new FormData();
      Array.from(deliveryFiles).forEach((file) => {
        formData.append("files", file);
      });
      formData.append("notes", deliveryNotes);
      
      const pendingRevision = revisions.find(r => r.status === "PENDING");
      if (pendingRevision) {
        formData.append("isRevision", "true");
        formData.append("revisionId", pendingRevision.id);
      } else {
        formData.append("isRevision", "false");
      }

      await axios.post(UPLOAD_DELIVERY_ROUTE(orderId), formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      setDeliveryNotes("");
      setDeliveryFiles([]);
      setShowDeliveryForm(false);
      fetchOrderDetails();
      fetchFiles();
      fetchRevisions();
      alert("Order delivered successfully!");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to upload delivery");
    } finally {
      setSubmittingDelivery(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
      fetchFiles();
      fetchRevisions();
    }
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      const response = await axios.get(GET_ORDER_DETAILS_ROUTE(orderId), {
        withCredentials: true,
      });
      setOrder(response.data.order);
    } catch (error) {
      console.error("Failed to fetch order:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFiles = async () => {
    try {
      const response = await axios.get(GET_ORDER_FILES_ROUTE(orderId), {
        withCredentials: true,
      });
      setFiles(response.data.files || []);
    } catch (error) {
      console.error("Failed to fetch files:", error);
    }
  };

  const fetchRevisions = async () => {
    try {
      const response = await axios.get(GET_REVISIONS_ROUTE(orderId), {
        withCredentials: true,
      });
      setRevisions(response.data.revisions || []);
    } catch (error) {
      console.error("Failed to fetch revisions:", error);
    }
  };

  const handleFileUpload = async (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;

    setUploadingFiles(true);
    setError("");

    try {
      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append("files", file);
      });
      formData.append("isDeliverable", "false");

      await axios.post(UPLOAD_ORDER_FILES_ROUTE(orderId), formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      fetchFiles();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to upload files");
    } finally {
      setUploadingFiles(false);
    }
  };

  const handleRequestRevision = async () => {
    if (!revisionData.reason || !revisionData.description) {
      setError("Please fill in all revision fields");
      return;
    }

    try {
      await axios.post(
        REQUEST_REVISION_ROUTE(orderId),
        revisionData,
        { withCredentials: true }
      );
      setShowRevisionForm(false);
      setRevisionData({ reason: "", description: "" });
      fetchRevisions();
      fetchOrderDetails();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to request revision");
    }
  };

  const handleAcceptDelivery = async () => {
    if (!confirm("Are you sure you want to accept this delivery? This action cannot be undone.")) {
      return;
    }

    try {
      await axios.post(ACCEPT_DELIVERY_ROUTE(orderId), {}, {
        withCredentials: true,
      });
      fetchOrderDetails();
      setShowReviewModal(true);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to accept delivery");
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      PENDING: "bg-yellow-100 text-yellow-800",
      IN_PROGRESS: "bg-blue-100 text-blue-800",
      DELIVERED: "bg-purple-100 text-purple-800",
      REVISION_REQUESTED: "bg-orange-100 text-orange-800",
      ACCEPTED: "bg-green-100 text-green-800",
      DISPUTED: "bg-red-100 text-red-800",
      CANCELLED: "bg-gray-100 text-gray-800",
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[status]}`}>
        {status.replace(/_/g, " ")}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="text-center py-12">
          <p className="text-gray-500">Order not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <Link href={isFreelancer ? "/seller/orders" : "/buyer/orders"}>
          <button className="text-blue-600 hover:underline mb-4">← Back to Orders</button>
        </Link>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Order Header */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">{order.gig?.title}</h1>
              <p className="text-gray-600">Order #{order.id}</p>
            </div>
            {getStatusBadge(order.status)}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-600">Freelancer</p>
              <Link href={`/profile/${order.gig?.createdBy?.username}`}>
                <p className="font-semibold hover:text-blue-600 cursor-pointer">
                  {order.gig?.createdBy?.fullName}
                </p>
              </Link>
            </div>
            <div>
              <p className="text-sm text-gray-600">Price</p>
              <p className="font-semibold">LKR {order.price}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Ordered On</p>
              <p className="font-semibold">{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Delivery Time</p>
              <p className="font-semibold">{order.gig?.deliveryTime} days</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            {isFreelancer ? (
              <>
                {order.status === "PENDING" && (
                  <>
                    <button
                      onClick={handleAcceptOrder}
                      className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
                    >
                      ✓ Accept Order
                    </button>
                    <button
                      onClick={handleRejectOrder}
                      className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700"
                    >
                      ✗ Reject Order
                    </button>
                  </>
                )}
                {["IN_PROGRESS", "REVISION_REQUESTED"].includes(order.status) && (
                  <button
                    onClick={() => setShowDeliveryForm(!showDeliveryForm)}
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                  >
                    {showDeliveryForm ? "Cancel Delivery" : "Deliver Work"}
                  </button>
                )}
              </>
            ) : (
              <>
                {order.status === "DELIVERED" && (
                  <>
                    <button
                      onClick={handleAcceptDelivery}
                      className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
                    >
                      ✓ Accept Delivery
                    </button>
                    <button
                      onClick={() => setShowRevisionForm(!showRevisionForm)}
                      className="bg-orange-600 text-white px-6 py-2 rounded hover:bg-orange-700"
                    >
                      Request Revision
                    </button>
                  </>
                )}
                {order.status === "ACCEPTED" && !order.dispute && (
                  <button
                    onClick={() => setShowReviewModal(true)}
                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                  >
                    Leave a Review
                  </button>
                )}
                {["IN_PROGRESS", "DELIVERED", "REVISION_REQUESTED"].includes(order.status) && !order.dispute && (
                  <button
                    onClick={() => setShowDisputeModal(true)}
                    className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700"
                  >
                    Create Dispute
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Upload Delivery Form (Freelancer) */}
        {showDeliveryForm && isFreelancer && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4 text-slate-800">Deliver Completed Work</h3>
            <form onSubmit={handleDeliverOrder} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Delivery Files *
                </label>
                <input
                  type="file"
                  multiple
                  onChange={(e) => setDeliveryFiles(e.target.files)}
                  className="w-full border rounded px-3 py-2 bg-white"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip,.psd,.ai,.fig,.sketch"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG, ZIP, PSD, AI, FIG, SKETCH (Max 50MB)
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Notes to Buyer (Optional)
                </label>
                <textarea
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  rows={4}
                  className="w-full border rounded px-3 py-2 bg-white"
                  placeholder="Describe your delivery, instructions, or notes for the buyer..."
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={submittingDelivery}
                  className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-blue-300"
                >
                  {submittingDelivery ? "Submitting..." : "Submit Delivery"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeliveryForm(false)}
                  className="bg-gray-200 text-gray-700 px-6 py-2 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Revision Request Form */}
        {showRevisionForm && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Request Revision</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Reason *</label>
                <input
                  type="text"
                  value={revisionData.reason}
                  onChange={(e) => setRevisionData({ ...revisionData, reason: e.target.value })}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Brief reason for revision"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Detailed Description *</label>
                <textarea
                  value={revisionData.description}
                  onChange={(e) => setRevisionData({ ...revisionData, description: e.target.value })}
                  rows={4}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Explain what needs to be revised..."
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleRequestRevision}
                  className="bg-orange-600 text-white px-6 py-2 rounded hover:bg-orange-700"
                >
                  Submit Revision Request
                </button>
                <button
                  onClick={() => setShowRevisionForm(false)}
                  className="bg-gray-200 text-gray-700 px-6 py-2 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Files Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Order Files</h2>
            <label className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 cursor-pointer">
              {uploadingFiles ? "Uploading..." : "+ Upload Files"}
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip,.psd,.ai,.fig,.sketch"
                disabled={uploadingFiles}
              />
            </label>
          </div>

          {files.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No files uploaded yet</p>
          ) : (
            <div className="space-y-2">
              {files.map((file) => (
                <div key={file.id} className="flex items-center justify-between bg-gray-50 p-4 rounded">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📄</span>
                    <div>
                      <p className="font-semibold">{file.fileName}</p>
                      <p className="text-sm text-gray-600">
                        Uploaded by {file.uploader?.fullName} • {(file.fileSize / 1024 / 1024).toFixed(2)} MB
                        {file.isDeliverable && <span className="ml-2 text-green-600 font-medium">• Deliverable</span>}
                      </p>
                    </div>
                  </div>
                  <a
                    href={DOWNLOAD_FILE_ROUTE(file.id)}
                    download
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Revisions Section */}
        {revisions.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Revision History</h2>
            <div className="space-y-4">
              {revisions.map((revision) => (
                <div key={revision.id} className="border-l-4 border-orange-500 pl-4 py-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{revision.reason}</p>
                      <p className="text-gray-600 mt-1">{revision.description}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Requested {new Date(revision.requestedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs ${
                      revision.status === "COMPLETED" ? "bg-green-100 text-green-800" :
                      revision.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-800" :
                      "bg-yellow-100 text-yellow-800"
                    }`}>
                      {revision.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showReviewModal && (
        <ReviewModal
          orderId={order.id}
          gigId={order.gigId}
          onClose={() => setShowReviewModal(false)}
          onSuccess={() => {
            setShowReviewModal(false);
            alert("Review submitted successfully!");
          }}
        />
      )}

      {showDisputeModal && (
        <DisputeModal
          orderId={order.id}
          onClose={() => setShowDisputeModal(false)}
          onSuccess={() => {
            setShowDisputeModal(false);
            fetchOrderDetails();
            alert("Dispute created successfully. Our team will review your case.");
          }}
        />
      )}
    </div>
  );
}

export default OrderDetails;
