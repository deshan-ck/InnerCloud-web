import { useRouter } from "next/router";
import React from "react";
import { useStateProvider } from "../../context/StateContext";
import { reducerCases } from "../../context/constants";

function HomeBanner() {
  const router = useRouter();
  const [{ userInfo }, dispatch] = useStateProvider();

  const handleCreateRequest = () => {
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
    <div className="h-[680px] relative bg-cover overflow-hidden">
      {/* Background Video */}
      <div className="absolute top-0 left-0 w-full h-full z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        >
          <source src="/banner-video.mp4" type="video/mp4" />
        </video>
        {/* Dark overlay for better text readability */}
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
      </div>

      {/* Content */}
      <div className="z-10 relative w-[700px] flex justify-center flex-col h-full gap-8 ml-20">
        <h1 className="text-white text-6xl leading-tight font-bold">
          Hire With Confidence,
          <br />
          <span className="text-[#F97316]">Not Guesswork.</span>
        </h1>
        <p className="text-white text-xl leading-relaxed">
          Submit your request. Get an explainable Top-3 freelancer shortlist.
          <br />
          No browsing. No overload. Just quality matches.
        </p>
        <div className="flex gap-4 mt-4">
          <button
            className="bg-[#F97316] hover:bg-[#EA580C] text-white px-8 py-4 text-lg font-semibold rounded-md transition-colors shadow-lg"
            onClick={handleCreateRequest}
          >
            Create a Request
          </button>
          <button
            className="bg-white hover:bg-gray-100 text-[#1F2937] px-8 py-4 text-lg font-semibold rounded-md transition-colors border-2 border-white"
            onClick={() => {
              document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            How InnerCloud Works
          </button>
        </div>
      </div>
    </div>
  );
}

export default HomeBanner;
