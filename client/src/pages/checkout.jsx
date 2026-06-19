// @ts-nocheck
import React, { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import axios from "axios";
import { CREATE_ORDER, GET_GIG_DATA, HOST } from "../utils/constants";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "../components/CheckoutForm";
import { useRouter } from "next/router";
import { 
  FiClock, 
  FiRefreshCcw, 
  FiLock, 
  FiShield, 
  FiInfo, 
  FiArrowLeft,
  FiBriefcase,
  FiAlertCircle
} from "react-icons/fi";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "pk_test_xeqIPdYS2PpKbHmKG4gJqpde"
);

function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const [gig, setGig] = useState(null);
  const [price, setPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { gigId, jobRequestId } = router.query;

  useEffect(() => {
    const fetchCheckoutData = async () => {
      try {
        setLoading(true);
        // Create Order Intent
        const intentPromise = axios.post(
          CREATE_ORDER,
          { gigId, jobRequestId },
          { withCredentials: true }
        );
        // Fetch Gig details
        const gigPromise = axios.get(`${GET_GIG_DATA}/${gigId}`);

        const [intentRes, gigRes] = await Promise.all([intentPromise, gigPromise]);

        setClientSecret(intentRes.data.clientSecret);
        setGig(gigRes.data.gig);
        setPrice(intentRes.data.price || gigRes.data.gig.price);
      } catch (error) {
        console.error("Error creating checkout session:", error);
      } finally {
        setLoading(false);
      }
    };

    if (gigId) {
      fetchCheckoutData();
    }
  }, [gigId, jobRequestId]);

  const appearance = {
    theme: "flat",
    variables: {
      colorPrimary: "#F97316",
      colorBackground: "#ffffff",
      colorText: "#111827",
      colorDanger: "#ef4444",
      fontFamily: "Inter, system-ui, sans-serif",
      spacingUnit: "3.5px",
      borderRadius: "8px",
      colorBorder: "#d1d5db",
      colorTextPlaceholder: "#9ca3af",
      fontSizeBase: "14px",
    },
    rules: {
      ".Input": {
        padding: "8px 12px",
        border: "1px solid #d1d5db",
        boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        transition: "border-color 0.15s ease, box-shadow 0.15s ease",
      },
      ".Input:focus": {
        borderColor: "#F97316",
        boxShadow: "0 0 0 1px #F97316",
      },
      ".Label": {
        fontSize: "12px",
        fontWeight: "600",
        color: "#4b5563",
        marginBottom: "4px",
      },
      ".Tab": {
        padding: "8px 12px",
        border: "1px solid #d1d5db",
      },
      ".Tab:focus": {
        borderColor: "#F97316",
        boxShadow: "0 0 0 1px #F97316",
      },
    },
  };

  const options = {
    clientSecret,
    appearance,
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Back navigation */}
        <button
          onClick={() => router.back()}
          className="group flex items-center gap-1.5 text-gray-500 hover:text-[#F97316] text-sm font-semibold mb-8 transition-all"
        >
          <FiArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Gig Details</span>
        </button>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#F97316]"></div>
            <p className="text-gray-400 text-xs font-semibold">Initializing secure checkout session...</p>
          </div>
        ) : !gig ? (
          <div className="bg-white rounded-2xl border border-gray-150 p-8 text-center max-w-md mx-auto shadow-sm">
            <FiAlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-gray-900 mb-1">Session Expired</h3>
            <p className="text-gray-500 text-xs leading-relaxed mb-6">We couldn't retrieve the checkout details for this gig. Please return to the gig page and try again.</p>
            <button
              onClick={() => router.push("/")}
              className="w-full bg-[#F97316] text-white py-2.5 rounded-xl text-xs font-bold shadow hover:bg-[#EA580C] transition-all"
            >
              Back to Home
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Secure Payment Form */}
            <div className="lg:col-span-7 space-y-4 max-w-xl w-full">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 md:p-6 space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                  <div className="bg-orange-50 border border-orange-100 p-2.5 rounded-xl">
                    <FiLock className="w-5 h-5 text-[#F97316]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Secure Payment</h2>
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider mt-0.5">Step 1 of 1 • Payment Details</p>
                  </div>
                </div>

                {clientSecret && (
                  <Elements options={options} stripe={stripePromise}>
                    <CheckoutForm gigPrice={price} />
                  </Elements>
                )}
              </div>

              {/* Secure Transaction Info */}
              <div className="bg-gray-50 rounded-2xl border border-gray-150 p-5 flex items-start gap-4">
                <FiShield className="w-6 h-6 text-green-600 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-gray-800">InnerCloud Escrow Protection</h4>
                  <p className="text-[11px] text-gray-500 leading-relaxed font-semibold">
                    Your payment is held safely in escrow. Money is only released to the freelancer after you review and approve the submitted deliverables. If you are not satisfied, you can request revisions or open a dispute.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Order Summary Sidebar */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8 space-y-6">
                <h3 className="text-base font-bold text-gray-900">Order Summary</h3>

                {/* Gig Mini-Preview */}
                <div className="flex gap-4 items-start pb-6 border-b border-gray-100">
                  {gig.images && gig.images.length > 0 ? (
                    <img
                      src={`${HOST}/uploads/${gig.images[0]}`}
                      alt={gig.title}
                      className="w-20 h-20 rounded-xl object-cover border border-gray-200 shadow-sm flex-shrink-0 bg-gray-50"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-orange-50 text-[#F97316] flex items-center justify-center rounded-xl flex-shrink-0 border border-orange-100">
                      <FiBriefcase className="w-8 h-8 text-[#F97316]" />
                    </div>
                  )}
                  <div className="space-y-1.5 min-w-0">
                    <h4 className="text-sm font-extrabold text-gray-950 line-clamp-2 leading-snug">
                      {gig.title}
                    </h4>
                    <span className="inline-block px-2.5 py-0.5 bg-orange-50 text-[#F97316] border border-orange-100/50 rounded-full text-[10px] font-bold">
                      {gig.category}
                    </span>
                  </div>
                </div>

                {/* Delivery details */}
                <div className="space-y-3 pb-6 border-b border-gray-100 text-xs text-gray-500 font-semibold">
                  <div className="flex justify-between items-center">
                    <span>Delivery Time</span>
                    <span className="text-gray-900 font-bold flex items-center gap-1">
                      <FiClock /> {gig.deliveryTime} Days
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Revisions included</span>
                    <span className="text-gray-900 font-bold flex items-center gap-1">
                      <FiRefreshCcw /> {gig.revisions} Revisions
                    </span>
                  </div>
                </div>

                {/* Pricing breakdown */}
                <div className="space-y-3.5 pb-6 border-b border-gray-100">
                  <div className="flex justify-between items-center text-sm font-semibold text-gray-600">
                    <span>Service Subtotal</span>
                    <span className="text-gray-900 font-bold">LKR {price.toLocaleString()}</span>
                  </div>
                </div>

                {/* Grand Total */}
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-gray-800">Total Price</span>
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-xs font-bold text-[#F97316]">LKR</span>
                    <span className="text-xl font-black text-gray-950">
                      {price.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Secure Checkout Trust Footer */}
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-gray-400">
                <FiLock className="w-3.5 h-3.5 text-gray-400" />
                <span>SSL Encrypted Payments • Secure ESCROW Gateway</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Checkout;
