import Image from "next/image";
import { useRouter } from "next/router";
import React from "react";
import { useStateProvider } from "../../context/StateContext";
import { reducerCases } from "../../context/constants";

function JoinFiverr() {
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
    <div className="py-20 px-20 relative">
      <div className="absolute z-10 top-1/3 left-10">
        <h4 className="text-white text-5xl mb-10">
          Start hiring with <i>confidence.</i>
        </h4>
        <button
          className="border text-base font-medium px-5 py-2   border-[#F97316] bg-[#F97316] hover:bg-[#EA580C] text-white rounded-md transition-colors"
          type="button"
          onClick={handleCreateRequest}
        >
          Create Your First Request
        </button>
      </div>
      <div className=" w-full h-96">
        <Image src="/bg-signup.webp" fill alt="signup" className="rounded-sm" />
      </div>
    </div>
  );
}

export default JoinFiverr;
