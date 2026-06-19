import ImageUpload from "../../../components/ImageUpload";
import { categories } from "../../../utils/categories";
import { ADD_GIG_ROUTE } from "../../../utils/constants";
import axios from "axios";
import { useRouter } from "next/router";
import React, { useState } from "react";
import { useCookies } from "react-cookie";
import { useStateProvider } from "../../../context/StateContext";
import { 
  FiBriefcase, FiFolder, FiClock, FiRefreshCw, 
  FiPlus, FiTrash2, FiDollarSign, FiAlignLeft, 
  FiImage, FiAlertCircle, FiShield 
} from "react-icons/fi";

function CreateGigs() {
  const [cookies] = useCookies();
  const router = useRouter();
  const [{ userInfo }] = useStateProvider();
  
  const inputClassName =
    "block w-full px-4 py-3 text-sm text-gray-900 border border-gray-300 rounded-xl bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 focus:border-[#F97316] transition-all duration-200";
  const labelClassName = "block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5";

  const [files, setFile] = useState([]);
  const [features, setfeatures] = useState([]);
  const [data, setData] = useState({
    title: "",
    category: "",
    description: "",
    time: 0,
    revisions: 0,
    feature: "",
    price: 0,
    shortDesc: "",
  });

  const removeFeature = (index) => {
    const clonedFeatures = [...features];
    clonedFeatures.splice(index, 1);
    setfeatures(clonedFeatures);
  };

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const addFeature = () => {
    if (data.feature.trim()) {
      setfeatures([...features, data.feature.trim()]);
      setData({ ...data, feature: "" });
    }
  };

  const addGig = async () => {
    const { category, description, price, revisions, time, title, shortDesc } =
      data;
    if (
      category &&
      description &&
      title &&
      features.length &&
      files.length &&
      price > 0 &&
      shortDesc.length &&
      revisions > 0 &&
      time > 0
    ) {
      try {
        const formData = new FormData();
        files.forEach((file) => formData.append("images", file));
        const gigData = {
          title,
          description,
          category,
          features,
          price,
          revisions,
          time,
          shortDesc,
        };

        console.log("Creating gig with data:", gigData);
        const response = await axios.post(ADD_GIG_ROUTE, formData, {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
          params: gigData,
        });

        console.log("Gig created successfully:", response.data);
        if (response.status === 201) {
          router.push("/seller/gigs");
        }
      } catch (error) {
        console.error("Error creating gig:", error);
        alert(error.response?.data?.error || "Failed to create gig");
      }
    } else {
      alert("Please fill all required fields (Ensure files and features are added)");
    }
  };

  if (userInfo && userInfo.verificationStatus !== "VERIFIED") {
    return (
      <div className="min-h-screen bg-[#F9FAFB] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-gray-100 rounded-3xl p-8 shadow-md text-center space-y-6 animate-scale-up">
          <div className="bg-amber-100 text-amber-600 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto shadow-sm">
            <FiShield className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-gray-900">Verification Required</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Your freelancer profile must be verified by admins before you can create service listings (Gigs). Please complete your profile and upload your identity document.
            </p>
          </div>
          <button
            onClick={() => router.push("/seller/freelancer-profile")}
            className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white py-3.5 px-4 rounded-xl font-bold transition-all shadow-md hover:shadow-lg"
          >
            Verify Profile & Identity
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight sm:text-4xl">
            Create a New Gig
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Share your expertise. Set up your service details, features, and pricing.
          </p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); addGig(); }} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns (Form Fields) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Card 1: General Details */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow duration-300">
              <div className="flex items-center gap-2 pb-4 mb-6 border-b border-gray-100">
                <div className="bg-orange-50 p-2 rounded-lg">
                  <FiBriefcase className="w-5 h-5 text-[#F97316]" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">General Information</h2>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label htmlFor="title" className={labelClassName}>
                    Gig Title
                  </label>
                  <input
                    name="title"
                    value={data.title}
                    onChange={handleChange}
                    type="text"
                    id="title"
                    className={inputClassName}
                    placeholder="e.g. I will design a modern website for your brand"
                    required
                  />
                  <p className="mt-1.5 text-xs text-gray-400">
                    Make it catchy and descriptive. Start with "I will..."
                  </p>
                </div>

                <div>
                  <label htmlFor="categories" className={labelClassName}>
                    Category
                  </label>
                  <div className="relative">
                    <select
                      id="categories"
                      className={`${inputClassName} appearance-none bg-white`}
                      name="category"
                      onChange={handleChange}
                      defaultValue=""
                      required
                    >
                      <option value="" disabled>Choose a Category</option>
                      {categories.map(({ name }) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                      </svg>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="description" className={labelClassName}>
                    Gig Description
                  </label>
                  <textarea
                    id="description"
                    className={`${inputClassName} min-h-[150px] resize-y`}
                    placeholder="Provide a detailed explanation of your service, including your process, tools, and what makes you unique."
                    name="description"
                    value={data.description}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Card 2: Features */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow duration-300">
              <div className="flex items-center gap-2 pb-4 mb-6 border-b border-gray-100">
                <div className="bg-orange-50 p-2 rounded-lg">
                  <FiFolder className="w-5 h-5 text-[#F97316]" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Features & Deliverables</h2>
              </div>

              <div>
                <label htmlFor="features" className={labelClassName}>
                  Key Features
                </label>
                <div className="flex gap-3 items-center mb-4">
                  <input
                    type="text"
                    id="features"
                    className={inputClassName}
                    placeholder="e.g. Source file included"
                    name="feature"
                    value={data.feature}
                    onChange={handleChange}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addFeature();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="flex-shrink-0 bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all duration-200 flex items-center gap-2 shadow-sm hover:shadow"
                    onClick={addFeature}
                  >
                    <FiPlus className="w-4 h-4" /> Add
                  </button>
                </div>

                {features.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50/50">
                    <FiAlertCircle className="w-8 h-8 text-gray-300 mb-2" />
                    <p className="text-sm text-gray-500">No features added yet. Add at least one feature.</p>
                  </div>
                ) : (
                  <div className="flex gap-2 flex-wrap mt-3">
                    {features.map((feature, index) => (
                      <div
                        key={feature + index.toString()}
                        className="flex gap-2 items-center bg-orange-50 border border-orange-100 text-orange-700 px-4 py-2.5 rounded-xl text-sm font-medium hover:border-red-200 hover:bg-red-50 hover:text-red-700 group transition-all duration-150 cursor-pointer"
                        onClick={() => removeFeature(index)}
                        title="Click to remove feature"
                      >
                        <span>{feature}</span>
                        <FiTrash2 className="w-3.5 h-3.5 text-orange-400 group-hover:text-red-500 transition-colors" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Card 3: Scope & Pricing */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow duration-300">
              <div className="flex items-center gap-2 pb-4 mb-6 border-b border-gray-100">
                <div className="bg-orange-50 p-2 rounded-lg">
                  <FiDollarSign className="w-5 h-5 text-[#F97316]" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Pricing & Scope</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="delivery" className={labelClassName}>
                    <FiClock className="text-gray-400" /> Delivery Time (Days)
                  </label>
                  <input
                    type="number"
                    className={inputClassName}
                    id="delivery"
                    name="time"
                    min="1"
                    value={data.time || ""}
                    onChange={handleChange}
                    placeholder="e.g. 3"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="revision" className={labelClassName}>
                    <FiRefreshCw className="text-gray-400" /> Revisions
                  </label>
                  <input
                    type="number"
                    id="revision"
                    className={inputClassName}
                    placeholder="e.g. 5"
                    name="revisions"
                    min="1"
                    value={data.revisions || ""}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="shortDesc" className={labelClassName}>
                    <FiAlignLeft className="text-gray-400" /> Short Description
                  </label>
                  <input
                    type="text"
                    className={inputClassName}
                    id="shortDesc"
                    placeholder="Brief outline of the package details"
                    name="shortDesc"
                    value={data.shortDesc}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="price" className={labelClassName}>
                    Price ( LKR )
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 font-semibold text-sm">
                      LKR
                    </span>
                    <input
                      type="number"
                      className={`${inputClassName} pl-14`}
                      id="price"
                      placeholder="e.g. 5000"
                      name="price"
                      min="1"
                      value={data.price || ""}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column (Media Upload & Actions) */}
          <div className="space-y-8">
            
            {/* Card 4: Gig Images */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow duration-300">
              <div className="flex items-center gap-2 pb-4 mb-4 border-b border-gray-100">
                <div className="bg-orange-50 p-2 rounded-lg">
                  <FiImage className="w-5 h-5 text-[#F97316]" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Gig Images</h2>
              </div>
              
              <p className="text-sm text-gray-500 mb-4 leading-relaxed">
                Upload up to 3 high-quality images to showcase your work. Recommended size is 1280x769px.
              </p>
              
              <div className="border border-gray-150 rounded-xl bg-gray-50/30 p-2">
                <ImageUpload files={files} setFile={setFile} />
              </div>
            </div>

            {/* Action Cards */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
              <button
                type="button"
                className="w-full bg-[#F97316] hover:bg-[#EA580C] text-white py-4 rounded-xl font-bold text-base shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-2"
                onClick={addGig}
              >
                Create Gig
              </button>
              
              <button
                type="button"
                className="w-full bg-white hover:bg-gray-50 text-gray-700 py-3.5 rounded-xl font-semibold text-sm border border-gray-200 transition-colors"
                onClick={() => router.push("/seller/gigs")}
              >
                Cancel
              </button>
            </div>

          </div>

        </form>
      </div>
    </div>
  );
}

export default CreateGigs;
