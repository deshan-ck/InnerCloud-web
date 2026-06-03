import React, { useState } from "react";
import {
  FiEdit, FiUsers, FiPackage, FiCheckCircle,
  FiPlusCircle, FiTarget, FiLayers, FiCreditCard
} from "react-icons/fi";
import { useRouter } from "next/router";
import { useStateProvider } from "../../context/StateContext";
import { reducerCases } from "../../context/constants";

function HowItWorks() {
  const router = useRouter();
  const [{ userInfo }, dispatch] = useStateProvider();
  const [isBuyer, setIsBuyer] = useState(true);

  const handleGetStarted = () => {
    if (userInfo) {
      router.push("/buyer/create-request");
    } else {
      dispatch({
        type: reducerCases.TOGGLE_SIGNUP_MODAL,
        showSignupModal: true,
      });
    }
  };

  const buyerSteps = [
    {
      id: 1,
      icon: <FiEdit className="text-5xl text-[#F97316]" />,
      title: "Submit a Request",
      description: "Guided form with skills, scope, timeline",
      details: "Describe what you need with our structured request form. No need to browse endless profiles.",
    },
    {
      id: 2,
      icon: <FiUsers className="text-5xl text-[#F97316]" />,
      title: "Top-3 Shortlist",
      description: "Explainable recommendations, no overload",
      details: "Get exactly 3 qualified freelancers. See why each was matched based on skills, portfolio, and reliability.",
    },
    {
      id: 3,
      icon: <FiPackage className="text-5xl text-[#F97316]" />,
      title: "Structured Delivery",
      description: "Versioned submissions, revisions, timeline",
      details: "Track deliverables with version control. Request revisions. Monitor progress through clear milestones.",
    },
    {
      id: 4,
      icon: <FiCheckCircle className="text-5xl text-[#F97316]" />,
      title: "Review or Dispute",
      description: "Transparent outcomes, full audit trail",
      details: "Complete the order or raise a dispute with evidence. Every action is logged for accountability.",
    },
  ];

  const freelancerSteps = [
    {
      id: 1,
      icon: <FiPlusCircle className="text-5xl text-[#F97316]" />,
      title: "List Your Services",
      description: "Create profiles and showcase expertise",
      details: "Set up your professional portfolio, define your skills, and let our AI know what you excel at.",
    },
    {
      id: 2,
      icon: <FiTarget className="text-5xl text-[#F97316]" />,
      title: "Best Matching Projects",
      description: "Get matched with ideal projects",
      details: "Our system analyzes buyer requests and skill requirements to bring the best projects directly to you.",
    },
    {
      id: 3,
      icon: <FiLayers className="text-5xl text-[#F97316]" />,
      title: "Structured Collaboration",
      description: "Milestone-based delivery process",
      details: "Work with clarity through defined milestones, versioned submissions, and built-in revision management.",
    },
    {
      id: 4,
      icon: <FiCreditCard className="text-5xl text-[#F97316]" />,
      title: "Guaranteed Payments",
      description: "Secure payouts on milestone approval",
      details: "Focus on your craft while our platform ensures secure and timely payments for every successfully completed task.",
    },
  ];

  const currentSteps = isBuyer ? buyerSteps : freelancerSteps;

  return (
    <div id="how-it-works" className="bg-[#F9FAFB] py-20 px-20">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-5xl font-bold text-[#1F2937] mb-4">
            How InnerCloud Works
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            A transparent, structured approach for both clients and talent
          </p>
        </div>

        {/* Toggle Switcher */}
        <div className="flex justify-center mb-16">
          <div className="bg-gray-200 p-1 rounded-2xl flex relative w-80">
            <button
              onClick={() => setIsBuyer(true)}
              className={`flex-1 py-3 rounded-xl font-bold transition-all duration-300 z-10 ${isBuyer ? "text-white" : "text-gray-600"}`}
            >
              For Buyers
            </button>
            <button
              onClick={() => setIsBuyer(false)}
              className={`flex-1 py-3 rounded-xl font-bold transition-all duration-300 z-10 ${!isBuyer ? "text-white" : "text-gray-600"}`}
            >
              For Freelancers
            </button>
            <div
              className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-[#F97316] rounded-xl transition-all duration-300 shadow-lg ${isBuyer ? "left-1" : "left-[calc(50%+1px)]"}`}
            ></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {currentSteps.map((step, index) => (
            <div key={step.id} className="relative group">
              {/* Step Card */}
              <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-2xl transition-all duration-500 h-full flex flex-col border border-gray-100 hover:border-orange-200">
                {/* Step Number */}
                <div className="absolute -top-4 -left-4 bg-[#F97316] text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-lg group-hover:scale-110 transition-transform duration-300">
                  {step.id}
                </div>

                {/* Icon */}
                <div className="mb-6 mt-2 group-hover:scale-110 transition-transform duration-300 origin-left">
                  {step.icon}
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-[#1F2937] mb-3">
                  {step.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-[#F97316] font-extrabold mb-3 uppercase tracking-wider">
                  {step.description}
                </p>

                {/* Details */}
                <p className="text-gray-600 text-sm leading-relaxed">
                  {step.details}
                </p>
              </div>

              {/* Connecting Arrow */}
              {index < currentSteps.length - 1 && (
                <div className="hidden lg:block absolute top-[40%] -right-8 transform -translate-y-1/2 z-10 text-orange-300">
                  <svg
                    width="40"
                    height="40"
                    viewBox="0 0 30 30"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M5 15H25M25 15L18 8M25 15L18 22"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-20">
          <p className="text-gray-600 mb-8 text-xl font-medium">
            {isBuyer ? "Ready to experience a better way to hire?" : "Ready to grow your freelance career with AI?"}
          </p>
          <button
            className="bg-[#F97316] hover:bg-[#EA580C] text-white px-12 py-5 text-xl font-bold rounded-2xl transition-all duration-300 shadow-xl hover:shadow-orange-200 hover:-translate-y-1 active:scale-95"
            onClick={handleGetStarted}
          >
            {isBuyer ? "Start Hiring Now" : "Become a Seller"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default HowItWorks;
