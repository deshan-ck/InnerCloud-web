import React, { useEffect, useState } from "react";
import {
  PaymentElement,
  LinkAuthenticationElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { FiAlertCircle, FiCheckCircle, FiLoader } from "react-icons/fi";

export default function CheckoutForm({ gigPrice }) {
  const stripe = useStripe();
  const elements = useElements();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!stripe) {
      return;
    }

    const clientSecret = new URLSearchParams(window.location.search).get(
      "payment_intent_client_secret"
    );

    if (!clientSecret) {
      return;
    }

    stripe.retrievePaymentIntent(clientSecret).then(({ paymentIntent }) => {
      switch (paymentIntent.status) {
        case "succeeded":
          setMessage("Payment succeeded!");
          break;
        case "processing":
          setMessage("Your payment is processing.");
          break;
        case "requires_payment_method":
          setMessage("Your payment was not successful, please try again.");
          break;
        default:
          setMessage("Something went wrong.");
          break;
      }
    });
  }, [stripe]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);
    setMessage(null);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: "http://localhost:3000/success",
      },
    });

    if (error.type === "card_error" || error.type === "validation_error") {
      setMessage(error.message);
    } else {
      setMessage("An unexpected error occurred.");
    }

    setIsLoading(false);
  };

  const paymentElementOptions = {
    layout: "tabs",
  };

  const totalVal = gigPrice ? gigPrice : 0;

  const getMessageAlert = () => {
    if (!message) return null;
    const lower = message.toLowerCase();
    if (lower.includes("succeeded") || lower.includes("success")) {
      return (
        <div id="payment-message" className="flex items-center gap-2 p-3.5 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs font-semibold">
          <FiCheckCircle className="w-4.5 h-4.5 flex-shrink-0 text-green-600" />
          <span>{message}</span>
        </div>
      );
    }
    if (lower.includes("processing") || lower.includes("waiting")) {
      return (
        <div id="payment-message" className="flex items-center gap-2 p-3.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-xl text-xs font-semibold">
          <FiLoader className="w-4.5 h-4.5 animate-spin flex-shrink-0 text-blue-600" />
          <span>{message}</span>
        </div>
      );
    }
    return (
      <div id="payment-message" className="flex items-center gap-2 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
        <FiAlertCircle className="w-4.5 h-4.5 flex-shrink-0 text-red-600" />
        <span>{message}</span>
      </div>
    );
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit} className="w-full space-y-4">
      <div className="space-y-3">
        <LinkAuthenticationElement
          id="link-authentication-element"
          onChange={(e) => setEmail(e.target.value)}
        />
        <PaymentElement id="payment-element" options={paymentElementOptions} />
      </div>

      <button
        disabled={isLoading || !stripe || !elements}
        id="submit"
        className="w-full py-2.5 px-4 bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm"
      >
        <span id="button-text">
          {isLoading ? (
            <span className="flex items-center gap-2">
              <FiLoader className="w-4 h-4 animate-spin" />
              <span>Processing...</span>
            </span>
          ) : (
            `Authorize & Pay (LKR ${totalVal.toLocaleString()})`
          )}
        </span>
      </button>

      {getMessageAlert()}
    </form>
  );
}
