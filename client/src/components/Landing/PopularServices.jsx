import Image from "next/image";
import { useRouter } from "next/router";
import React from "react";
import { useStateProvider } from "../../context/StateContext";

function PopularServices() {
  const router = useRouter();
  const [{ userInfo }] = useStateProvider();

  const popularServicesData = [
    { name: "Ai Artists", label: "Add talent to AI", image: "/service1.jpg" },
    { name: "Logo Design", label: "Build your brand", image: "/service2.jpg" },
    {
      name: "Wordpress",
      label: "Customize your site",
      image: "/service3.jpg",
    },
    {
      name: "Voice Over",
      label: "Share your message",
      image: "/service4.jpg",
    },
    {
      name: "Social Media",
      label: "Reach more customers",
      image: "/service5.jpg",
    },
    { name: "SEO", label: "Unlock growth online", image: "/service6.jpg" },
    {
      name: "Illustration",
      label: "Color your dreams",
      image: "/service7.jpg",
    },
    { name: "Translation", label: "Go global", image: "/service8.jpg" },
  ];
  return (
    <div id="popular-categories" className="py-20 px-20">
      <div className="text-center mb-16">
        <h2 className="text-5xl font-bold text-[#1F2937] mb-4">
          Popular Services
        </h2>
        <p className="text-xl text-gray-600">
          Explore the highest-rated and most requested expertise in our community
        </p>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {popularServicesData.map(({ name, label, image }) => {
          return (
            <li
              key={name}
              className={`relative h-80 w-full rounded-lg overflow-hidden ${userInfo ? "cursor-pointer" : ""}`}
              onClick={() => userInfo && router.push(`/search?q=${encodeURIComponent(name)}`)}
            >
              <div className="absolute z-10 text-white left-5 top-4 drop-shadow-md">
                <span>{label}</span>
                <h6 className="font-extrabold text-2xl">{name}</h6>
              </div>
              <div className="h-full w-full relative">
                <Image src={image} fill alt="service" className={`object-cover transition-transform duration-300 ${userInfo ? "hover:scale-105" : ""}`} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default PopularServices;
