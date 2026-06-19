import React from "react";
import { useRouter } from "next/router";
import { useStateProvider } from "../../context/StateContext";
import {
    FiPenTool, FiTrendingUp, FiEdit3, FiVideo, FiMusic,
    FiCode, FiBriefcase, FiHeart, FiDatabase, FiCamera
} from "react-icons/fi";

function Categories() {
    const router = useRouter();
    const [{ userInfo }] = useStateProvider();

    const categoriesData = [
        { name: "Graphic Design", icon: <FiPenTool className="text-4xl text-[#F97316]" /> },
        { name: "Digital Marketing", icon: <FiTrendingUp className="text-4xl text-[#F97316]" /> },
        { name: "Writing & Translation", icon: <FiEdit3 className="text-4xl text-[#F97316]" /> },
        { name: "Video & Animation", icon: <FiVideo className="text-4xl text-[#F97316]" /> },
        { name: "Music & Audio", icon: <FiMusic className="text-4xl text-[#F97316]" /> },
        { name: "Programming & Tech", icon: <FiCode className="text-4xl text-[#F97316]" /> },
        { name: "Business", icon: <FiBriefcase className="text-4xl text-[#F97316]" /> },
        { name: "Lifestyle", icon: <FiHeart className="text-4xl text-[#F97316]" /> },
        { name: "Data", icon: <FiDatabase className="text-4xl text-[#F97316]" /> },
        { name: "Photography", icon: <FiCamera className="text-4xl text-[#F97316]" /> },
    ];

    return (
        <div id="categories" className="max-w-7xl mx-auto py-20 px-20">
            <div className="text-center mb-16">
                <h2 className="text-5xl font-bold text-[#1F2937] mb-4">
                    Categories
                </h2>
                <p className="text-xl text-gray-600">
                    Discover professional talent across a wide range of specialized services
                </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {categoriesData.map((category) => (
                    <div
                        key={category.name}
                        onClick={() => userInfo && router.push(`/search?category=${encodeURIComponent(category.name)}`)}
                        className={`flex flex-col gap-6 p-8 bg-white rounded-xl shadow-md border border-gray-200 transition-all duration-300 group ${
                            userInfo 
                                ? "cursor-pointer hover:shadow-2xl hover:border-[#F97316]/30 hover:-translate-y-2" 
                                : ""
                        }`}
                    >
                        <div className={`transition-transform duration-300 origin-left ${userInfo ? "group-hover:scale-110" : ""}`}>
                            {category.icon}
                        </div>
                        <h4 className={`text-lg font-bold text-[#1F2937] transition-colors duration-300 ${userInfo ? "group-hover:text-[#F97316]" : ""}`}>
                            {category.name}
                        </h4>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Categories;
