import React from "react";
import { FiClock, FiRefreshCcw, FiLock, FiMessageSquare } from "react-icons/fi";
import { BiRightArrowAlt } from "react-icons/bi";
import { BsCheckLg } from "react-icons/bs";
import { useStateProvider } from "../../context/StateContext";
import { useRouter } from "next/router";

function Pricing({ onContactClick }) {
  const [{ gigData, userInfo }] = useStateProvider();
  const router = useRouter();

  return (
    <>
      {gigData && (
        <div className="lg:sticky lg:top-36 mb-10 h-max w-full lg:w-96 shrink-0 bg-white border border-gray-200 rounded-2xl shadow-md overflow-hidden flex flex-col">
          {/* Package Header Banner */}
          <div className="bg-gray-50 border-b border-gray-100 p-6 flex justify-between items-center">
            <span className="text-xs font-extrabold text-[#F97316] uppercase tracking-widest bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100">
              Standard Plan
            </span>
            <div className="flex items-baseline gap-0.5">
              <span className="text-xs font-bold text-gray-400">LKR</span>
              <span className="text-2xl font-black text-gray-900">
                {gigData.price.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Pricing Info Card Content */}
          <div className="p-6 flex flex-col gap-5">
            {/* Description */}
            <div>
              <p className="text-sm font-semibold text-gray-700 leading-relaxed italic">
                "{gigData.shortDesc}"
              </p>
            </div>

            {/* Delivery & Revisions Panel */}
            <div className="bg-gray-50 border border-gray-100/50 rounded-xl p-3 flex justify-around items-center text-xs font-bold text-gray-600">
              <div className="flex items-center gap-1.5">
                <FiClock className="text-base text-gray-400" />
                <span>{gigData.deliveryTime} Days Delivery</span>
              </div>
              <div className="w-px h-4 bg-gray-200"></div>
              <div className="flex items-center gap-1.5">
                <FiRefreshCcw className="text-base text-gray-400" />
                <span>{gigData.revisions} Revisions</span>
              </div>
            </div>

            {/* Features List */}
            <div className="border-t border-gray-100 pt-4">
              <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">
                What's Included:
              </h5>
              <ul className="flex gap-2.5 flex-col">
                {gigData.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-xs">
                    <BsCheckLg className="text-[#F97316] text-sm shrink-0 mt-0.5" />
                    <span className="text-gray-500 font-semibold uppercase">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA Buttons */}
            <div className="mt-2 flex flex-col gap-3">
              {userInfo && gigData.userId === userInfo.id ? (
                <button
                  className="w-full flex items-center bg-[#F97316] hover:bg-[#EA580C] text-white py-3.5 justify-center font-bold text-sm relative rounded-xl transition-all shadow-sm hover:shadow active:scale-95 duration-200 group"
                  onClick={() => router.push(`/seller/gigs/${gigData.id}`)}
                >
                  <span>Edit Gig Details</span>
                  <BiRightArrowAlt className="text-xl absolute right-4 group-hover:translate-x-1 transition-transform" />
                </button>
              ) : (
                <button
                  className="w-full flex items-center bg-[#F97316] hover:bg-[#EA580C] text-white py-3.5 justify-center font-extrabold text-sm relative rounded-xl transition-all shadow-md hover:shadow-lg active:scale-98 duration-200 group"
                  onClick={() => router.push(`/checkout?gigId=${gigData.id}`)}
                >
                  <span>Purchase Service</span>
                  <BiRightArrowAlt className="text-xl absolute right-4 group-hover:translate-x-1 transition-transform" />
                </button>
              )}

              {(!userInfo || gigData.userId !== userInfo.id) && (
                <button
                  onClick={() => {
                    if (userInfo) {
                      if (onContactClick) {
                        onContactClick();
                      } else {
                        router.push(`/buyer/orders/messages/${gigData.id}`);
                      }
                    } else {
                      // Prompt user to sign in
                      router.push("/login");
                    }
                  }}
                  className="w-full hover:bg-gray-50 py-3 border border-gray-200 px-5 text-gray-600 font-bold transition-all text-sm rounded-xl flex items-center justify-center gap-2 active:scale-95 duration-200"
                >
                  <FiMessageSquare className="w-4 h-4 text-gray-400" />
                  Contact Seller
                </button>
              )}
            </div>

            {/* Trust Indicator Footnote */}
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-gray-400 mt-2">
              <FiLock className="w-3.5 h-3.5 text-gray-400" />
              <span>Secure Transactions • Satisfaction Guaranteed</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Pricing;
