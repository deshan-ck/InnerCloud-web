import { ORDER_SUCCESS_ROUTE } from "../utils/constants";
import axios from "axios";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { FiCheckCircle, FiArrowRight, FiShield } from "react-icons/fi";

function Success() {
  const router = useRouter();
  const { payment_intent } = router.query;
  const [countdown, setCountdown] = useState(5);
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    if (!router.isReady) return;

    const changeOrderStatus = async () => {
      try {
        const response = await axios.put(
          ORDER_SUCCESS_ROUTE,
          { paymentIntent: payment_intent },
          { withCredentials: true }
        );
        if (response.data && response.data.orderId) {
          setOrderId(response.data.orderId);
        }
      } catch (err) {
        console.error("Error updating order status:", err);
      }
    };

    if (payment_intent) {
      changeOrderStatus();
    } else {
      // If accessed directly without a payment intent, redirect to home
      router.push("/");
    }
  }, [payment_intent, router, router.isReady]);

  // Countdown timer effect
  useEffect(() => {
    if (!payment_intent) return;

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [payment_intent]);

  // Redirection trigger when countdown reaches 0
  useEffect(() => {
    if (countdown === 0) {
      if (orderId) {
        router.push(`/buyer/orders/${orderId}`);
      } else {
        router.push("/buyer/orders");
      }
    }
  }, [countdown, orderId, router]);

  const handleManualRedirect = () => {
    if (orderId) {
      router.push(`/buyer/orders/${orderId}`);
    } else {
      router.push("/buyer/orders");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-sm border border-gray-150 p-8 md:p-10 text-center space-y-6">
        
        {/* Animated Check Circle Container */}
        <div className="relative flex justify-center">
          <div className="absolute inset-0 bg-green-100 rounded-full w-20 h-20 mx-auto animate-ping opacity-25"></div>
          <div className="bg-green-50 border border-green-200 text-green-500 rounded-full w-20 h-20 flex items-center justify-center relative shadow-sm shadow-green-100">
            <FiCheckCircle className="w-10 h-10" />
          </div>
        </div>

        {/* Text Details */}
        <div className="space-y-2.5">
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Payment Successful!</h1>
          <p className="text-sm text-gray-500 leading-relaxed font-medium">
            Your transaction has been securely authorized and funds are held in escrow. The freelancer will begin working on your project.
          </p>
        </div>

        {/* Escrow badge */}
        <div className="bg-gray-50 border border-gray-150 py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-[11px] font-bold text-gray-500">
          <FiShield className="w-4.5 h-4.5 text-green-600 flex-shrink-0" />
          <span>InnerCloud Escrow Protection Active</span>
        </div>

        {/* Redirection timer and progress */}
        <div className="space-y-4">
          <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-[#F97316] h-full transition-all duration-1000 ease-linear"
              style={{ width: `${(countdown / 5) * 100}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-400 font-semibold">
            Redirecting you to your Orders Dashboard in <span className="text-gray-900 font-bold">{countdown}</span> seconds...
          </p>
        </div>

        {/* Manual Redirect Button */}
        <button
          onClick={handleManualRedirect}
          className="w-full group flex items-center justify-center gap-2 py-3 px-5 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-2xl shadow transition-all duration-200"
        >
          <span>Go to Orders Dashboard</span>
          <FiArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </button>

      </div>
    </div>
  );
}

export default Success;
