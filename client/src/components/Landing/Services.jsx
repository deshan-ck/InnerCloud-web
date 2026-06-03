import { categories } from "../../utils/categories";
import Image from "next/image";
import { useRouter } from "next/router";
import React from "react";

function Services() {
  const router = useRouter();

  return (
    <div className="mx-20 my-16 ">
      <h2 className="text-4xl mb-10 text-[#404145] font-bold ">
        Common Request Categories
      </h2>
      <p className="text-lg text-gray-600 mb-8">
        Select a category to start your request. We&apos;ll match you with the right freelancers.
      </p>
      <ul className="grid grid-cols-5 gap-10">
        {categories.map(({ name, logo }) => {
          return (
            <li
              key={name}
              className="flex flex-col justify-center items-center cursor-pointer hover:shadow-2xl hover:border-[#F97316]  border-2 border-transparent p-5 transition-all duration-500 rounded-lg bg-white"
              onClick={() => router.push(`/buyer/create-request?category=${name}`)}
            >
              <Image src={logo} alt="category" height={50} width={50} />
              <span className="mt-3 text-center font-medium">{name}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default Services;
