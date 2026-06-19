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
  SUBMIT_REQUIREMENTS_ROUTE,
  EXTEND_REVIEW_TIME_ROUTE,
  IMAGES_URL,
  GET_DELIVERY_FILES_ROUTE,
  START_WORK_ROUTE,
} from "../../../utils/constants";
import ReviewModal from "../../../components/ReviewModal";
import DisputeModal from "../../../components/DisputeModal";
import ChatPopup from "../../../components/Messages/ChatPopup";
import RevisionPopup from "../../../components/RevisionPopup";
import { useStateProvider } from "../../../context/StateContext";

const getFileNameFromPath = (path) => {
  if (!path) return "";
  const parts = path.split("/");
  const filename = parts[parts.length - 1];
  const cleanDeliveryName = filename.replace(/^delivery-\d+-\d+-/, "");
  if (cleanDeliveryName !== filename) return cleanDeliveryName;
  return filename.replace(/^\d+-/, "");
};

function OrderDetails() {
  const router = useRouter();
  const { orderId } = router.query;
  const [order, setOrder] = useState(null);
  const [files, setFiles] = useState([]);
  const [revisions, setRevisions] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [showChatPopup, setShowChatPopup] = useState(false);
  const [showRevisionPopup, setShowRevisionPopup] = useState(false);
  const [error, setError] = useState("");

  const [{ userInfo }] = useStateProvider();


  // Post-payment Order Process States
  const [requirementsInput, setRequirementsInput] = useState("");
  const [reqFiles, setReqFiles] = useState([]);
  const [submittingRequirements, setSubmittingRequirements] = useState(false);
  const [submittingExtension, setSubmittingExtension] = useState(false);
  const [timeObject, setTimeObject] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false });

  const isFreelancer = order && userInfo && order.gig?.createdBy?.id === userInfo.id;

  const handleAcceptOrder = async () => {
    try {
      await axios.post(ACCEPT_ORDER_ROUTE(orderId), {}, { withCredentials: true });
      fetchOrderDetails();
      fetchDeliveries();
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

  const handleStartWork = async () => {
    try {
      await axios.post(START_WORK_ROUTE(orderId), {}, { withCredentials: true });
      fetchOrderDetails();
      alert("You have started working on this project! The buyer has been notified.");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to start working");
    }
  };



  useEffect(() => {
    if (!orderId) return;

    fetchOrderDetails();
    fetchFiles();
    fetchRevisions();
    fetchDeliveries();

    // Poll every 10 seconds to keep the workspace state synchronized in real-time
    const interval = setInterval(() => {
      fetchOrderDetails();
      fetchFiles();
      fetchRevisions();
      fetchDeliveries();
    }, 10000);

    return () => clearInterval(interval);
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

  const fetchDeliveries = async () => {
    try {
      const response = await axios.get(GET_DELIVERY_FILES_ROUTE(orderId), {
        withCredentials: true,
      });
      setDeliveries(response.data.deliveries || []);
    } catch (error) {
      console.error("Failed to fetch deliveries:", error);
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

  const handleRequestRevision = async (data) => {
    try {
      await axios.post(
        REQUEST_REVISION_ROUTE(orderId),
        data,
        { withCredentials: true }
      );
      fetchRevisions();
      fetchOrderDetails();
      fetchDeliveries();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to request revision");
      throw err;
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
      fetchDeliveries();
      setShowReviewModal(true);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to accept delivery");
    }
  };

  const handleRequirementsSubmit = async (e) => {
    e.preventDefault();
    if (!requirementsInput.trim()) {
      setError("Please describe your requirements instructions");
      return;
    }
    setSubmittingRequirements(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("requirementsText", requirementsInput);
      if (reqFiles && reqFiles.length > 0) {
        Array.from(reqFiles).forEach((file) => {
          formData.append("files", file);
        });
      }

      await axios.post(SUBMIT_REQUIREMENTS_ROUTE(orderId), formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      setRequirementsInput("");
      setReqFiles([]);
      fetchOrderDetails();
      fetchFiles();
      alert("Requirements submitted successfully! The freelancer has been notified.");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit requirements");
    } finally {
      setSubmittingRequirements(false);
    }
  };

  const handleExtendReviewTime = async () => {
    setSubmittingExtension(true);
    setError("");

    try {
      await axios.post(
        EXTEND_REVIEW_TIME_ROUTE(orderId),
        {},
        { withCredentials: true }
      );
      fetchOrderDetails();
      alert("Review time extended successfully by 3 days.");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to extend review time");
    } finally {
      setSubmittingExtension(false);
    }
  };

  useEffect(() => {
    if (!order || order.status !== "DELIVERED") {
      setTimeObject({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false });
      return;
    }

    const calculateTimeLeft = () => {
      const baseDate = order.reviewExtendedUntil || order.deliveredAt;
      if (!baseDate) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: false };

      const deadline = order.reviewExtendedUntil ? new Date(order.reviewExtendedUntil).getTime() : new Date(order.deliveredAt).getTime() + 3 * 24 * 60 * 60 * 1000;
      const now = new Date().getTime();
      const difference = deadline - now;

      if (difference <= 0) {
        fetchOrderDetails();
        return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      return { days, hours, minutes, seconds, expired: false };
    };

    setTimeObject(calculateTimeLeft());

    const interval = setInterval(() => {
      setTimeObject(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(interval);
  }, [order]);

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

  const getActiveStep = () => {
    if (!order) return 2;
    // Use status as the ONLY source of truth — isCompleted can be stale/incorrect
    // activeStep = how many steps are DONE (stepNum < activeStep → ✓, stepNum === activeStep → active, > → gray)
    switch (order.status) {
      case "PENDING":
        // Step 1 (Paid) is always done once order exists.
        // Step 2 (Requirements) is active until requirements are submitted.
        return order.requirementsSubmittedAt ? 3 : 2;
      case "AWAITING_START":
      case "IN_PROGRESS":
      case "REVISION_REQUESTED":
      case "DISPUTED":
        // Steps 1 (Paid) + 2 (Requirements) done; step 3 (In Progress) active
        return 3;
      case "DELIVERED":
        // Steps 1-3 done; step 4 (Delivered) active
        return 4;
      case "ACCEPTED":
        // All 5 steps done — return 6 so every stepNum (1-5) < 6 → isCompleted
        return 6;
      default:
        return 2;
    }
  };

  // activeStep represents how many steps are COMPLETED (0-indexed done count)
  // Step indices: 0=Paid, 1=Requirements, 2=In Progress, 3=Delivered, 4=Completed
  // activeStep=2 means steps 0,1 are done; step 2 is active
  const activeStep = getActiveStep();
  const steps = [
    { title: "Paid", desc: "Escrow protection" },
    { title: "Requirements", desc: "Instructions" },
    { title: "In Progress", desc: "Freelancer working" },
    { title: "Delivered", desc: "Review delivery" },
    { title: "Completed", desc: "Funds released" },
  ];

  const getStatusBadge = (status) => {
    const colors = {
      PENDING: "bg-amber-50 text-amber-700 border border-amber-200",
      AWAITING_START: "bg-indigo-50 text-indigo-700 border border-indigo-200",
      IN_PROGRESS: "bg-blue-50 text-blue-700 border border-blue-200",
      DELIVERED: "bg-purple-50 text-purple-700 border border-purple-200",
      REVISION_REQUESTED: "bg-orange-50 text-orange-700 border border-orange-200",
      ACCEPTED: "bg-emerald-50 text-emerald-700 border border-emerald-200",
      DISPUTED: "bg-rose-50 text-rose-700 border border-rose-200",
      CANCELLED: "bg-slate-50 text-slate-700 border border-slate-205",
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${colors[status] || "bg-gray-50 text-gray-700 border-gray-205"}`}>
        {status?.split("_").join(" ")}
      </span>
    );
  };

  const getFileBadge = (fileName) => {
    const ext = fileName?.split('.').pop()?.toLowerCase();
    const map = {
      pdf: { icon: "📕", label: "PDF", style: "bg-rose-50 text-rose-750 border border-rose-150" },
      zip: { icon: "📦", label: "ZIP", style: "bg-amber-50 text-amber-750 border border-amber-150" },
      rar: { icon: "📦", label: "RAR", style: "bg-amber-50 text-amber-750 border border-amber-150" },
      png: { icon: "🖼️", label: "PNG", style: "bg-emerald-50 text-emerald-750 border border-emerald-150" },
      jpg: { icon: "🖼️", label: "JPG", style: "bg-emerald-50 text-emerald-750 border border-emerald-150" },
      jpeg: { icon: "🖼️", label: "JPEG", style: "bg-emerald-50 text-emerald-750 border border-emerald-150" },
      doc: { icon: "📘", label: "DOC", style: "bg-blue-50 text-blue-750 border border-blue-150" },
      docx: { icon: "📘", label: "DOCX", style: "bg-blue-50 text-blue-750 border border-blue-150" },
      txt: { icon: "📄", label: "TXT", style: "bg-slate-50 text-slate-700 border border-slate-150" },
      mp4: { icon: "🎥", label: "MP4", style: "bg-indigo-50 text-indigo-750 border border-indigo-150" },
      mkv: { icon: "🎥", label: "MKV", style: "bg-indigo-50 text-indigo-750 border border-indigo-150" },
      mov: { icon: "🎥", label: "MOV", style: "bg-indigo-50 text-indigo-750 border border-indigo-150" },
      avi: { icon: "🎥", label: "AVI", style: "bg-indigo-50 text-indigo-750 border border-indigo-150" },
      webm: { icon: "🎥", label: "WEBM", style: "bg-indigo-50 text-indigo-750 border border-indigo-150" },
    };
    return map[ext] || { icon: "📄", label: ext?.toUpperCase() || "FILE", style: "bg-slate-50 text-slate-605 border border-slate-150" };
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0.00";
    return (bytes / (1024 * 1024)).toFixed(2);
  };

  const baseImageServerUrl = IMAGES_URL ? IMAGES_URL.replace("/uploads", "") : "";
  // Remove old progressWidth — new stepper uses flex connector segments

  return (
    <div className="min-h-screen bg-slate-50/50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link href={isFreelancer ? "/seller/orders" : "/buyer/orders"}>
          <button className="text-slate-500 hover:text-slate-800 flex items-center gap-1.5 mb-6 text-sm font-semibold transition">
            ← Back to Orders
          </button>
        </Link>

        {/* Process Tracker */}
        <div className="bg-white border border-slate-100 shadow-sm rounded-2xl px-6 pt-5 pb-6 mb-6">
          {/* Header row */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Order Progress</p>
              <p className="text-sm font-semibold text-slate-700">
                {activeStep >= 6 ? "🎉 Order Complete — funds released" :
                 activeStep === 5 ? "Delivery accepted — processing payment" :
                 activeStep === 4 ? "Delivery received — review now" :
                 activeStep === 3 ? "Freelancer is working on your order" :
                 "Submit your project requirements to begin"}
              </p>
            </div>
            <span className="text-[11px] font-bold text-slate-400 bg-slate-50 border border-slate-100 px-3 py-1 rounded-full">
              {Math.min(activeStep - 1, steps.length)} / {steps.length} done
            </span>
          </div>

          {/* Step row — flex with inline connectors */}
          <div className="flex items-start">
            {steps.map((step, idx) => {
              const stepNum = idx + 1; // steps are 1-indexed logically
              const isCompleted = stepNum < activeStep;
              const isActive = stepNum === activeStep;
              const isUpcoming = stepNum > activeStep;
              const isLast = idx === steps.length - 1;

              return (
                <React.Fragment key={idx}>
                  {/* Step node + label */}
                  <div className="flex flex-col items-center" style={{ minWidth: 0, flex: "0 0 auto" }}>
                    {/* Circle */}
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500 ${
                        isCompleted
                          ? "bg-emerald-500 shadow-sm"
                          : isActive
                          ? "bg-white border-2 border-blue-500"
                          : "bg-white border-2 border-slate-200"
                      }`}
                      style={isActive ? { boxShadow: "0 0 0 5px rgba(59,130,246,0.12)" } : {}}
                    >
                      {isCompleted ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      ) : isActive ? (
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
                      ) : (
                        <span className="text-[11px] font-bold text-slate-300">{stepNum}</span>
                      )}
                    </div>

                    {/* Label block */}
                    <div className="mt-2.5 text-center" style={{ width: "80px" }}>
                      <p className={`text-[11px] font-bold leading-tight ${
                        isCompleted ? "text-slate-700" : isActive ? "text-blue-600" : "text-slate-400"
                      }`}>
                        {step.title}
                      </p>
                      <p className={`text-[10px] mt-0.5 leading-tight ${
                        isCompleted ? "text-emerald-600 font-semibold" : isActive ? "text-blue-400 font-medium" : "text-slate-350"
                      }`}>
                        {isCompleted ? "✓ Done" : isActive ? "In progress" : step.desc}
                      </p>
                    </div>
                  </div>

                  {/* Connector line — green only when BOTH sides are completed */}
                  {!isLast && (
                    <div
                      className="flex-1 mx-1 mt-[18px] h-[2px] rounded-full transition-all duration-700"
                      style={{ backgroundColor: stepNum < activeStep - 1 ? "#10b981" : "#e2e8f0" }}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Two-Column Grid Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Stream */}
          <div className="lg:col-span-8 space-y-6">
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-705 px-4 py-3.5 rounded-xl font-medium text-sm">
                ⚠️ {error}
              </div>
            )}

            {/* Requirements Submission Form (Buyer) */}
            {!isFreelancer && order.status === "PENDING" && !order.requirementsSubmittedAt && (
              <div className="bg-blue-50/20 border border-blue-200 rounded-2xl p-6 shadow-sm">
                <h2 className="text-xl font-extrabold mb-1 text-slate-900">Project Requirements</h2>
                <p className="text-sm text-slate-550 mb-4">
                  Please provide instructions and attachments below so the freelancer can start working.
                </p>
                <form id="requirements-form" onSubmit={handleRequirementsSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Instructions & Guidelines *
                    </label>
                    <textarea
                      value={requirementsInput}
                      onChange={(e) => setRequirementsInput(e.target.value)}
                      rows={6}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none transition-all"
                      placeholder="Describe what you want the seller to do. Include any specific guidelines, content, or credentials..."
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Reference Files (Optional)
                    </label>
                    <div className="relative border-2 border-dashed border-slate-200 rounded-xl p-6 bg-white hover:bg-slate-50/50 hover:border-slate-350 transition flex flex-col items-center justify-center text-center cursor-pointer">
                      <span className="text-3xs mb-2">📁</span>
                      <span className="text-xs font-bold text-slate-705">Choose reference files</span>
                      <span className="text-[10px] text-slate-400 mt-1">Supported formats: PDF, DOC, ZIP, PNG, MP4, MOV (Max 20MB)</span>
                      <input
                        type="file"
                        multiple
                        onChange={(e) => setReqFiles(e.target.files)}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip,.psd,.ai,.fig,.sketch,.mp4,.mkv,.mov,.avi,.webm"
                      />
                    </div>
                    {reqFiles && reqFiles.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        {Array.from(reqFiles).map((file, idx) => (
                          <div key={idx} className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-650">
                            <span>📄 {file.name}</span>
                            <span className="text-slate-400 font-normal">({formatFileSize(file.size)} MB)</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </form>
              </div>
            )}

            {/* Requirements Status (Freelancer Awaiting Requirements) */}
            {isFreelancer && order.status === "PENDING" && !order.requirementsSubmittedAt && (
              <div className="bg-amber-50/20 border border-amber-200 rounded-2xl p-6 text-center py-10">
                <div className="text-3xl mb-3">⏱</div>
                <h2 className="text-lg font-bold text-amber-905">Awaiting Buyer Requirements</h2>
                <p className="text-sm text-amber-705 max-w-md mx-auto mt-1">
                  The buyer has not yet submitted their order instructions. You should start working only after requirements are submitted.
                </p>
              </div>
            )}

            {/* Awaiting Start Status (Buyer View) */}
            {!isFreelancer && order.status === "AWAITING_START" && (
              <div className="bg-amber-50/20 border border-amber-200 rounded-2xl p-6 text-center py-10 shadow-sm">
                <div className="text-3xl mb-3">⏱</div>
                <h2 className="text-lg font-bold text-amber-900 leading-snug">Awaiting Freelancer to Start Working</h2>
                <p className="text-sm text-amber-700 max-w-md mx-auto mt-2 leading-relaxed">
                  You have successfully submitted your requirements. The freelancer has 24 hours to click <strong>"Start Working"</strong> to begin your project (deadline: {order.requirementsSubmittedAt ? new Date(new Date(order.requirementsSubmittedAt).getTime() + 24 * 60 * 60 * 1000).toLocaleString() : "N/A"}). If they do not start in time, the order will be automatically cancelled and you will receive a full refund.
                </p>
              </div>
            )}

            {/* Awaiting Start Status (Freelancer View) */}
            {isFreelancer && order.status === "AWAITING_START" && (
              <div className="bg-indigo-50/20 border border-indigo-205 rounded-2xl p-6 text-center py-10 shadow-sm">
                <div className="text-3xl mb-3">🚀</div>
                <h2 className="text-lg font-bold text-indigo-900 leading-snug">Requirements Submitted - Action Required</h2>
                <p className="text-sm text-indigo-750 max-w-md mx-auto mt-2 leading-relaxed mb-6">
                  The buyer has submitted their requirements. You must start working on this project within 24 hours of submission (deadline: {order.requirementsSubmittedAt ? new Date(new Date(order.requirementsSubmittedAt).getTime() + 24 * 60 * 60 * 1000).toLocaleString() : "N/A"}) to avoid automatic cancellation and refund of the payment.
                </p>
                <button
                  onClick={handleStartWork}
                  className="bg-[#F97316] hover:bg-[#EA580C] text-white px-6 py-3 rounded-xl font-bold transition-all active:scale-95 shadow"
                >
                  Start Working on Project
                </button>
              </div>
            )}

            {/* Delivered Review banner */}
            {order.status === "DELIVERED" && (
              <div className="bg-white border-l-4 border-l-purple-600 border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
                <div className="space-y-3">
                  <div>
                    <span className="bg-purple-50 text-purple-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-purple-100">
                      Review Pending
                    </span>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 leading-snug">Delivery Received & Awaiting Approval</h2>
                    <p className="text-xs text-slate-500 mt-1 max-w-lg">
                      Please review the delivered files and final work. You must accept the delivery to close the order, or request a revision if adjustments are needed.
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3 pt-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Time Remaining:</span>
                    <div className="flex gap-1">
                      <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
                        <span className="text-sm font-bold font-mono text-slate-800">{timeObject.days}</span>
                        <span className="text-[8px] text-slate-400 font-bold uppercase">d</span>
                      </div>
                      <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
                        <span className="text-sm font-bold font-mono text-slate-800">{timeObject.hours}</span>
                        <span className="text-[8px] text-slate-400 font-bold uppercase">h</span>
                      </div>
                      <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
                        <span className="text-sm font-bold font-mono text-slate-800">{timeObject.minutes}</span>
                        <span className="text-[8px] text-slate-400 font-bold uppercase">m</span>
                      </div>
                      <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1">
                        <span className="text-sm font-bold font-mono text-slate-800">{timeObject.seconds}</span>
                        <span className="text-[8px] text-slate-400 font-bold uppercase">s</span>
                      </div>
                    </div>
                  </div>
                </div>

                {!isFreelancer && (
                  <button
                    onClick={handleExtendReviewTime}
                    disabled={submittingExtension}
                    className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-xl text-xs font-bold disabled:bg-slate-200 disabled:text-slate-400 transition shadow-sm w-full md:w-auto shrink-0 border border-slate-800"
                  >
                    {submittingExtension ? "Extending..." : "Extend Review (3 Days)"}
                  </button>
                )}
              </div>
            )}

            {/* Project Requirements Display */}
            {order.requirementsText && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">Project Requirements</h2>
                <div className="bg-blue-50/30 p-5 rounded-xl border border-blue-100/50 border-l-4 border-l-blue-600">
                  <p className="text-[10px] font-bold text-blue-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span>📋</span> Instructions provided by Buyer:
                  </p>
                  <p className="text-slate-700 whitespace-pre-wrap text-sm leading-relaxed font-medium">{order.requirementsText}</p>
                  <p className="text-[10px] text-slate-400 mt-4 border-t border-slate-100/80 pt-3 flex justify-between items-center">
                    <span>InnerCloud Hold Protection Active</span>
                    <span>Submitted: {new Date(order.requirementsSubmittedAt).toLocaleString()}</span>
                  </p>
                </div>
              </div>
            )}

            {/* Submitted Deliveries Card */}
            {deliveries.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="border-b border-slate-100 pb-4 mb-2">
                  <h2 className="text-base font-bold text-slate-900">Submitted Deliveries</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Project deliverables submitted by the freelancer.</p>
                </div>

                <div className="space-y-6 divide-y divide-slate-100">
                  {deliveries.map((delivery, index) => {
                    const isLatest = index === 0;
                    return (
                      <div key={delivery.id} className={`space-y-4 ${index > 0 ? "pt-6" : ""}`}>
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-800 text-sm">
                              Delivery Version #{delivery.version}
                            </span>
                            {isLatest && (
                              <span className="bg-blue-50 text-blue-700 text-[9px] font-bold px-2 py-0.5 rounded-full border border-blue-100 uppercase tracking-wider">
                                Latest
                              </span>
                            )}
                            {delivery.isRevision && (
                              <span className="bg-orange-50 text-orange-700 text-[9px] font-bold px-2 py-0.5 rounded-full border border-orange-100 uppercase tracking-wider">
                                Revision Response
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-bold text-slate-400">
                            {new Date(delivery.createdAt).toLocaleString()}
                          </span>
                        </div>

                        {delivery.notes && (
                          <div className="bg-slate-50/50 p-4.5 rounded-xl border border-slate-100/80">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                              Seller's Message:
                            </p>
                            <p className="text-xs text-slate-655 leading-relaxed whitespace-pre-wrap">
                              {delivery.notes}
                            </p>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {delivery.files.map((filePath, fIdx) => {
                            const fileName = getFileNameFromPath(filePath);
                            const badge = getFileBadge(fileName);
                            const fileUrl = `${IMAGES_URL}/${filePath.replace(/^uploads\//, "")}`;
                            const isImage = ["png", "jpg", "jpeg", "gif", "webp"].includes(fileName.split('.').pop()?.toLowerCase());

                            return (
                              <div key={fIdx} className="flex flex-col p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-55 hover:border-slate-200 transition duration-150 relative overflow-hidden group">
                                <div className="flex items-center gap-3">
                                  {isImage ? (
                                    <img
                                      src={fileUrl}
                                      alt={fileName}
                                      className="w-12 h-12 object-cover rounded-lg border border-slate-200 flex-shrink-0 bg-slate-100 shadow-sm"
                                    />
                                  ) : (
                                    <div className="w-12 h-12 rounded-lg border border-slate-150 bg-slate-50 flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
                                      {badge.icon}
                                    </div>
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="font-bold text-slate-800 text-xs truncate leading-snug group-hover:text-blue-600 transition-colors">
                                      {fileName}
                                    </p>
                                    <span className={`inline-block text-[8px] px-1 py-0.5 rounded font-bold mt-1 ${badge.style}`}>
                                      {badge.label}
                                    </span>
                                  </div>
                                </div>
                                <div className="mt-4 pt-3 border-t border-slate-100 flex items-end justify-end">
                                  <a
                                    href={fileUrl}
                                    download={fileName}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-white border border-slate-200 text-slate-705 hover:text-blue-600 hover:border-blue-200 px-3.5 py-1.5 rounded-lg text-[10px] font-bold shadow-sm transition"
                                  >
                                    Download
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Order Files Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Workspace Files</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Assets, deliverables, and specs uploaded for this project.</p>
                </div>
                <label className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition shadow-sm select-none">
                  {uploadingFiles ? "Uploading..." : "+ Upload File"}
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip,.psd,.ai,.fig,.sketch,.mp4,.mkv,.mov,.avi,.webm"
                    disabled={uploadingFiles}
                  />
                </label>
              </div>

              {files.length === 0 ? (
                <div className="text-center py-10 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                  <span className="text-2xl mb-1 block">📁</span>
                  <p className="text-slate-400 text-xs font-medium">No files uploaded yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {files.map((file) => {
                    const badge = getFileBadge(file.fileName);
                    return (
                      <div key={file.id} className="flex flex-col p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 transition duration-150 relative overflow-hidden group">
                        {file.isDeliverable && (
                          <span className="absolute top-0 right-0 bg-emerald-500 text-white text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-bl-lg">
                            Final Delivery
                          </span>
                        )}
                        <div className="flex items-center gap-3">
                          {file.fileType?.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp"].includes(file.fileName?.split('.').pop()?.toLowerCase()) ? (
                            <img
                              src={`${IMAGES_URL}/${file.filePath?.replace(/^uploads\//, "")}`}
                              alt={file.fileName}
                              className="w-12 h-12 object-cover rounded-lg border border-slate-200 flex-shrink-0 bg-slate-100 shadow-sm"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg border border-slate-150 bg-slate-50 flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
                              {badge.icon}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-slate-800 text-xs truncate leading-snug group-hover:text-blue-600 transition-colors">
                              {file.fileName}
                            </p>
                            <span className={`inline-block text-[8px] px-1 py-0.5 rounded font-bold mt-1 ${badge.style}`}>
                              {badge.label}
                            </span>
                          </div>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-medium">
                          <div>
                            <p>By {file.uploader?.fullName || "System"}</p>
                            <p className="text-slate-400 text-[9px] mt-0.5">{formatFileSize(file.fileSize)} MB</p>
                          </div>
                          <a
                            href={DOWNLOAD_FILE_ROUTE(file.id)}
                            download
                            className="bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-200 px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-sm transition"
                          >
                            Download
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Submit Requirements & Start Order Button (Buyer) */}
            {!isFreelancer && order.status === "PENDING" && !order.requirementsSubmittedAt && (
              <div className="flex justify-start">
                <button
                  type="submit"
                  form="requirements-form"
                  disabled={submittingRequirements}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl font-bold disabled:bg-orange-300 transition shadow-sm w-full sm:w-auto"
                >
                  {submittingRequirements ? "Submitting..." : "Submit Requirements & Start Order"}
                </button>
              </div>
            )}

            {/* Revisions Card */}
            {revisions.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="border-b border-slate-100 pb-3 mb-5">
                  <h2 className="text-base font-bold text-slate-900">Revision History ({revisions.length} / {order.gig?.revisions || 0})</h2>
                  <p className="text-xs text-slate-400 mt-0.5">Logs of revision requests and freelancer responses.</p>
                </div>
                <div className="relative pl-6 border-l border-slate-200 space-y-6">
                  {revisions.map((revision) => (
                    <div key={revision.id} className="relative">
                      <span className={`absolute -left-[30.5px] top-1.5 w-3 h-3 rounded-full border-2 bg-white z-10 ${
                        revision.status === "COMPLETED" ? "border-emerald-500" :
                        revision.status === "IN_PROGRESS" ? "border-blue-500" :
                        "border-amber-500"
                      }`} />
                      <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-bold text-slate-800 text-sm">{revision.reason}</p>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${
                            revision.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                            revision.status === "IN_PROGRESS" ? "bg-blue-50 text-blue-700 border-blue-100" :
                            "bg-amber-50 text-amber-700 border-amber-100"
                          }`}>
                            {revision.status}
                          </span>
                        </div>
                        <p className="text-slate-500 text-xs leading-relaxed">{revision.description}</p>
                        <p className="text-[9px] text-slate-400 font-medium pt-1">
                          Requested by {revision.requester?.fullName || "Buyer"} on {new Date(revision.requestedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column Summary Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            {/* Order Info Summary */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
              {order.gig?.images?.[0] && (
                <img
                  src={`${IMAGES_URL}/${order.gig.images[0]}`}
                  alt={order.gig.title}
                  className="w-full h-40 object-cover rounded-xl border border-slate-150 shadow-sm"
                />
              )}
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg leading-tight hover:text-blue-600 transition">
                  {order.gig?.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-semibold">Order #{order.id}</p>
              </div>

              <div className="divide-y divide-slate-100 text-xs font-medium">
                <div className="flex justify-between py-2.5 items-center">
                  <span className="text-slate-400">Status</span>
                  {getStatusBadge(order.status)}
                </div>
                <div className="flex justify-between py-2.5 items-center">
                  <span className="text-slate-400">Total Price</span>
                  <span className="font-extrabold text-slate-900 text-sm">LKR {order.price.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2.5 items-center">
                  <span className="text-slate-400">Ordered On</span>
                  <span className="font-semibold text-slate-700">{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between py-2.5 items-center">
                  <span className="text-slate-400">Delivery Timeline</span>
                  <span className="font-semibold text-slate-700">{order.gig?.deliveryTime} days</span>
                </div>
              </div>

              {/* Chat Workspace Trigger */}
              <button
                onClick={() => setShowChatPopup(true)}
                className="w-full bg-orange-600 text-white hover:bg-orange-700 py-3.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
              >
                Open Chat Workspace
              </button>

              {/* Primary Action Buttons (Accept, Reject, Leave Review, etc.) */}
              <div className="space-y-2 pt-2">
                {isFreelancer ? (
                  <>
                    {order.status === "AWAITING_START" && (
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={handleStartWork}
                          className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
                        >
                          Start Working on Project
                        </button>
                        <button
                          onClick={handleRejectOrder}
                          className="w-full bg-rose-600 hover:bg-rose-700 text-white py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
                        >
                          Reject Order
                        </button>
                      </div>
                    )}
                    {["IN_PROGRESS", "REVISION_REQUESTED"].includes(order.status) && (
                      <Link href={`/seller/orders/deliver/${order.id}`} className="w-full">
                        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-xs font-bold transition shadow-sm">
                          Deliver Completed Work
                        </button>
                      </Link>
                    )}
                  </>
                ) : (
                  <>
                    {order.status === "DELIVERED" && (
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={handleAcceptDelivery}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
                        >
                          Accept Delivery & Close
                        </button>
                        {revisions.length < (order.gig?.revisions || 0) ? (
                          <button
                            onClick={() => setShowRevisionPopup(!showRevisionPopup)}
                            className="w-full border border-orange-205 text-orange-700 bg-orange-50/50 hover:bg-orange-55 py-2.5 rounded-xl text-xs font-bold transition"
                          >
                            {showRevisionPopup ? "Close Revision Form" : `Request Revision (${revisions.length}/${order.gig?.revisions || 0})`}
                          </button>
                        ) : (
                          <div className="text-center py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-bold text-slate-500">
                            Revision Limit Reached ({revisions.length}/{order.gig?.revisions || 0})
                          </div>
                        )}
                      </div>
                    )}
                    {order.status === "ACCEPTED" && !order.dispute && (
                      <button
                        onClick={() => setShowReviewModal(true)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
                      >
                        Leave a Review
                      </button>
                    )}
                    {["IN_PROGRESS", "DELIVERED", "REVISION_REQUESTED"].includes(order.status) && !order.dispute && (
                      <button
                        onClick={() => setShowDisputeModal(true)}
                        className="w-full border border-rose-200 text-rose-700 bg-rose-50/20 hover:bg-rose-50/50 py-2.5 rounded-xl text-xs font-bold transition"
                      >
                        Create Dispute
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Collaboration Members Sidebar Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
              <div className="border-b border-slate-100 pb-2">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Project Collaboration</h4>
              </div>
              
              <div className="space-y-3.5">
                {/* Buyer (Client) */}
                <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors duration-150">
                  {order.buyer?.profileImage ? (
                    <img
                      src={`${baseImageServerUrl}/${order.buyer.profileImage}`}
                      alt={order.buyer.fullName}
                      className="w-10 h-10 rounded-full object-cover shadow-sm border border-slate-100 ring-2 ring-slate-50"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 border border-blue-100 font-extrabold flex items-center justify-center text-sm shadow-sm">
                      {order.buyer?.fullName?.charAt(0) || "B"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-slate-800 truncate">{order.buyer?.fullName}</p>
                      <span className="text-[8px] bg-blue-50 text-blue-700 font-bold px-1.5 py-0.5 rounded border border-blue-100 uppercase tracking-wider">
                        Client
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">@{order.buyer?.username}</p>
                  </div>
                </div>

                {/* Freelancer (Expert) */}
                <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors duration-150 border-t border-slate-50 pt-3.5">
                  {order.gig?.createdBy?.profileImage ? (
                    <img
                      src={`${baseImageServerUrl}/${order.gig.createdBy.profileImage}`}
                      alt={order.gig.createdBy.fullName}
                      className="w-10 h-10 rounded-full object-cover shadow-sm border border-slate-100 ring-2 ring-slate-50"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 font-extrabold flex items-center justify-center text-sm shadow-sm">
                      {order.gig?.createdBy?.fullName?.charAt(0) || "S"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-slate-805 truncate">{order.gig?.createdBy?.fullName}</p>
                      <span className="text-[8px] bg-emerald-50 text-emerald-700 font-bold px-1.5 py-0.5 rounded border border-emerald-100 uppercase tracking-wider">
                        Expert
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">@{order.gig?.createdBy?.username}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals & Popups */}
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

      {showChatPopup && (
        <ChatPopup
          gigId={order.id}
          seller={isFreelancer ? order.buyer : order.gig?.createdBy}
          onClose={() => setShowChatPopup(false)}
        />
      )}

      {showRevisionPopup && (
        <RevisionPopup
          orderId={order.id}
          currentCount={revisions.length}
          maxCount={order.gig?.revisions || 0}
          onClose={() => setShowRevisionPopup(false)}
          onSubmit={handleRequestRevision}
          positionClass={showChatPopup ? "right-[400px]" : "right-6"}
        />
      )}
    </div>
  );
}

export default OrderDetails;
