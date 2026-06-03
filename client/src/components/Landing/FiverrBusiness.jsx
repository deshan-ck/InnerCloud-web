import Image from "next/image";
import { useRouter } from "next/router";
import React from "react";
import { BsCheckCircle } from "react-icons/bs";

function FiverrBusiness() {
  const router = useRouter();

  return (
    <div className="bg-[#1F2937] px-20 py-16 flex gap-10">
      <div className="text-white flex flex-col gap-6 justify-center items-start">
        <div className="flex gap-2 items-center">
          <span className="text-[#F97316] text-4xl font-bold">InnerCloud</span>
          <span className="text-white text-2xl font-semibold">Enterprise</span>
        </div>
        <h2 className="text-3xl font-bold">Built for teams and businesses</h2>
        <h4 className="text-xl">
          Enterprise-grade features for organizations that need reliability, accountability, and scale
        </h4>
        <ul className="flex flex-col gap-4">
          <li className="flex gap-2 items-center">
            <BsCheckCircle className="text-[#F97316] text-2xl" />
            <span>Explainable Top-3 matching for every request</span>
          </li>
          <li className="flex gap-2 items-center">
            <BsCheckCircle className="text-[#F97316] text-2xl" />
            <span>Dedicated account management and support</span>
          </li>
          <li className="flex gap-2 items-center">
            <BsCheckCircle className="text-[#F97316] text-2xl" />
            <span>Team collaboration and approval workflows</span>
          </li>
          <li className="flex gap-2 items-center">
            <BsCheckCircle className="text-[#F97316] text-2xl" />
            <span>Advanced dispute resolution with audit trails</span>
          </li>
        </ul>
        <button
          className="border text-base font-medium px-5 py-2   border-[#F97316] bg-[#F97316] hover:bg-[#EA580C] text-white rounded-md transition-colors"
          type="button"
          onClick={() => router.push("/enterprise")}
        >
          Explore InnerCloud Enterprise
        </button>
      </div>
      <div className="relative h-[512px] w-2/3">
        <Image src="/business.webp" alt="business" fill />
      </div>
    </div>
  );
}

export default FiverrBusiness;
