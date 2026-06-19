import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import axios from "axios";
import { useStateProvider } from "../../../../context/StateContext";
import {
  GET_ORDER_DETAILS_ROUTE,
  GET_REVISIONS_ROUTE,
  UPLOAD_DELIVERY_ROUTE,
  IMAGES_URL,
} from "../../../../utils/constants";

function DeliverOrder() {
  const router = useRouter();
  const { orderId } = router.query;
  const [{ userInfo }] = useStateProvider();
  
  const [order, setOrder] = useState(null);
  const [revisions, setRevisions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [deliveryFiles, setDeliveryFiles] = useState([]);
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrderData = async () => {
      try {
        const [orderRes, revsRes] = await Promise.all([
          axios.get(GET_ORDER_DETAILS_ROUTE(orderId), { withCredentials: true }),
          axios.get(GET_REVISIONS_ROUTE(orderId), { withCredentials: true }),
        ]);
        
        const fetchedOrder = orderRes.data.order;
        setOrder(fetchedOrder);
        setRevisions(revsRes.data.revisions || []);
        
        // Security check: only freelancer of this order can access
        const isFreelancer = fetchedOrder?.gig?.userId === userInfo?.id;
        if (!isFreelancer) {
          alert("Access denied. Only the assigned freelancer can deliver this order.");
          router.push(`/buyer/orders/${orderId}`);
        }
      } catch (err) {
        console.error("Error loading order:", err);
        setError("Failed to load order details.");
      } finally {
        setLoading(false);
      }
    };

    if (orderId && userInfo) {
      fetchOrderData();
    }
  }, [orderId, userInfo]);

  const handleFileChange = (e) => {
    if (e.target.files) {
      setDeliveryFiles(e.target.files);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0.00";
    return (bytes / (1024 * 1024)).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!deliveryFiles || deliveryFiles.length === 0) {
      setError("Please select at least one delivery file");
      return;
    }
    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData();
      Array.from(deliveryFiles).forEach((file) => {
        formData.append("files", file);
      });
      formData.append("notes", deliveryNotes);
      
      const pendingRevision = revisions.find((r) => r.status === "PENDING");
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

      alert("Delivery submitted successfully!");
      router.push(`/buyer/orders/${orderId}`);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit final delivery");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center bg-white p-8 rounded-2xl border border-slate-200 max-w-sm shadow-sm">
          <span className="text-3xl">⚠️</span>
          <h2 className="text-lg font-bold text-slate-800 mt-2">Order Not Found</h2>
          <p className="text-xs text-slate-550 mt-1">We couldn't load the order details. Please check the URL and try again.</p>
          <Link href="/seller/orders">
            <button className="mt-4 bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-xl">
              Go to Sales
            </button>
          </Link>
        </div>
      </div>
    );
  }

  const isRevisionDelivery = revisions.some((r) => r.status === "PENDING");

  return (
    <>
      <Head>
        <title>Deliver Completed Work - InnerCloud</title>
        <meta name="description" content="Deliver finished files and instructions to your client." />
      </Head>

      <div className="min-h-screen bg-slate-50/60 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Back button */}
          <Link href={`/buyer/orders/${orderId}`}>
            <button className="text-slate-500 hover:text-slate-800 text-xs font-bold flex items-center gap-1.5 transition">
              ← Cancel & Back to Order Dashboard
            </button>
          </Link>

          {/* Heading */}
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-905">
              {isRevisionDelivery ? "Deliver Revision Work" : "Deliver Completed Project"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Provide your final files and clear instructions/deliverables to close this deal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {/* Form Column */}
            <div className="md:col-span-2 space-y-6">
              {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-705 px-4 py-3.5 rounded-xl font-medium text-sm">
                  ⚠️ {error}
                </div>
              )}

              {isRevisionDelivery && (
                <div className="bg-amber-50/35 border border-amber-200/60 p-4.5 rounded-xl text-xs leading-relaxed text-amber-800">
                  <span className="font-bold">⚠️ Revision Requested:</span> Make sure to address all adjustments specified by the buyer in their revision request before submitting.
                </div>
              )}

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* File Upload Zone */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Upload Delivery Files *
                    </label>
                    <div className="relative border-2 border-dashed border-slate-200 rounded-xl p-8 bg-slate-50/30 hover:bg-slate-50/80 hover:border-slate-350 transition flex flex-col items-center justify-center text-center cursor-pointer">
                      <span className="text-4xl mb-2.5">📤</span>
                      <span className="text-xs font-bold text-slate-700">Choose delivery files</span>
                      <span className="text-[10px] text-slate-400 mt-1">Supported formats: PDF, DOC, ZIP, PNG, JPG (Max 50MB)</span>
                      <input
                        type="file"
                        multiple
                        onChange={handleFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip,.psd,.ai,.fig,.sketch"
                        required
                      />
                    </div>

                    {deliveryFiles && deliveryFiles.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {Array.from(deliveryFiles).map((file, idx) => (
                          <div key={idx} className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-3 py-2 rounded-lg text-xs font-medium text-slate-650">
                            <span>📦 {file.name}</span>
                            <span className="text-slate-400 font-normal">({formatFileSize(file.size)} MB)</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Notes to Buyer */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Message / Notes to Buyer
                    </label>
                    <textarea
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      rows={5}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none transition-all placeholder:text-slate-400"
                      placeholder="Describe the final work, include links, instructions, or next steps..."
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3.5 rounded-xl font-bold disabled:bg-orange-300 transition shadow-sm"
                    >
                      {submitting ? "Uploading final files..." : "Submit Final Delivery"}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Sidebar info card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
              <div>
                <span className="bg-blue-50 text-blue-700 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-blue-100">
                  Order Summary
                </span>
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-slate-900 text-sm leading-tight">
                  {order.gig?.title}
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Order #{order.id}</p>
              </div>
              
              <div className="divide-y divide-slate-100 text-[11px] font-medium pt-2">
                <div className="flex justify-between py-2 items-center">
                  <span className="text-slate-400">Total Price</span>
                  <span className="font-bold text-slate-900">LKR {order.price?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2 items-center">
                  <span className="text-slate-400">Timeline</span>
                  <span className="font-semibold text-slate-700">{order.gig?.deliveryTime} days</span>
                </div>
                <div className="flex justify-between py-2 items-center">
                  <span className="text-slate-400">Ordered On</span>
                  <span className="font-semibold text-slate-700">{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between py-2 items-center">
                  <span className="text-slate-400">Revisions Round</span>
                  <span className="font-semibold text-slate-700">{revisions.length} / {order.gig?.revisions || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default DeliverOrder;
