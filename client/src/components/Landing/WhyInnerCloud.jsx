import React from "react";
import { useRouter } from "next/router";
import { useStateProvider } from "../../context/StateContext";
import { reducerCases } from "../../context/constants";

function WhyInnerCloud() {
    const router = useRouter();
    const [{ userInfo }, dispatch] = useStateProvider();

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

    return (
        <div className="py-20 px-20">
            <div className="max-w-6xl mx-auto relative h-[550px] rounded-3xl overflow-hidden shadow-2xl group border border-gray-100">
                {/* Background Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    style={{ backgroundImage: "url('/why.jpeg')" }}
                >
                    <div className="absolute inset-0 bg-black bg-opacity-20 transition-opacity duration-500 group-hover:bg-opacity-10"></div>
                </div>

                {/* Content Card */}
                <div className="relative h-full flex items-center justify-end px-16">
                    <div className="bg-white p-12 rounded-2xl shadow-2xl max-w-lg flex flex-col gap-6 animate-fade-in-right">
                        <h2 className="text-4xl font-bold text-[#1F2937] leading-tight">
                            Why InnerCloud ?
                        </h2>

                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1">
                                <h3 className="text-xl font-bold text-[#1F2937]">Elite Shortlisting</h3>
                                <p className="text-gray-600 text-base leading-relaxed">
                                    Stop browsing thousands of profiles. Get a curated Top-3 freelancer shortlist in minutes.
                                </p>
                            </div>
                            <div className="flex flex-col gap-1">
                                <h3 className="text-xl font-bold text-[#1F2937]">Explainable AI</h3>
                                <p className="text-gray-600 text-base leading-relaxed">
                                    Our AI doesn't just match; it explains. Understand exactly why each professional is perfect for you.
                                </p>
                            </div>

                        </div>

                        <button
                            onClick={handleGetStarted}
                            className="bg-[#F97316] hover:bg-[#EA580C] text-white px-10 py-4 text-xl font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-orange-200 hover:-translate-y-1 active:scale-95 w-max"
                        >
                            Get Started Now
                        </button>
                    </div>
                </div>

                <style jsx>{`
        @keyframes fade-in-right {
          from {
            opacity: 0;
            transform: translateX(40px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-fade-in-right {
          animation: fade-in-right 0.8s ease-out forwards;
        }
      `}</style>
            </div>
        </div>
    );
}

export default WhyInnerCloud;
