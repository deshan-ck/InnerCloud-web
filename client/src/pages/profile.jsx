import { useStateProvider } from "../context/StateContext";
import { reducerCases } from "../context/constants";
import {
  HOST,
  IMAGES_URL,
  SET_USER_IMAGE,
  SET_USER_INFO,
} from "../utils/constants";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";

function Profile() {
  const router = useRouter();
  const [{ userInfo }, dispatch] = useStateProvider();
  const [isLoaded, setIsLoaded] = useState(false);
  const [imageHover, setImageHover] = useState(false);
  const [image, setImage] = useState(undefined);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [data, setData] = useState({
    userName: "",
    firstName: "",
    lastName: "",
    description: "",
    phone: "",
    country: "",
    city: "",
    organizationWebsite: "",
    industry: "",
    companySize: "",
    timezone: "",
  });

  useEffect(() => {
    const handleData = { ...data };
    if (userInfo) {
      if (userInfo?.username) handleData.userName = userInfo?.username;
      if (userInfo?.description) handleData.description = userInfo?.description;
      if (userInfo?.firstName) handleData.firstName = userInfo?.firstName;
      if (userInfo?.lastName) handleData.lastName = userInfo?.lastName;
      if (userInfo?.phone) handleData.phone = userInfo?.phone;
      if (userInfo?.country) handleData.country = userInfo?.country;
      if (userInfo?.city) handleData.city = userInfo?.city;
      if (userInfo?.organizationWebsite) handleData.organizationWebsite = userInfo?.organizationWebsite;
      if (userInfo?.industry) handleData.industry = userInfo?.industry;
      if (userInfo?.companySize) handleData.companySize = userInfo?.companySize;
      if (userInfo?.timezone) handleData.timezone = userInfo?.timezone;
      if (userInfo?.email && !handleData.userName) {
        handleData.userName = userInfo.email.split('@')[0];
      }
      console.log({ userInfo });

      setData(handleData);
      setIsLoaded(true);
    }
  }, [userInfo]);

  const handleFile = (e) => {
    let file = e.target.files[0];
    if (!file) return;
    
    const fileType = file.type;
    const validImageTypes = ["image/gif", "image/jpeg", "image/jpg", "image/png", "image/webp"];
    
    if (validImageTypes.includes(fileType)) {
      console.log("Valid image selected:", file.name);
      setImage(file);
      setErrorMessage("");
    } else {
      console.log("Invalid image type:", fileType);
      setErrorMessage("Please select a valid image file (JPG, PNG, GIF, or WEBP)");
      setImage(undefined);
    }
  };
  
  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const setProfile = async () => {
    try {
      if (!data.userName || !data.firstName || !data.lastName) {
        setErrorMessage("Username, First Name, and Last Name are required");
        return;
      }

      const submissionData = {
        ...data,
        fullName: `${data.firstName} ${data.lastName}`,
      };

      console.log("Submitting profile data:", data);
      console.log("Image to upload:", image);

      setErrorMessage("");
      setSuccessMessage("");
      setUploading(true);
      
      // First, upload the image if there is one
      let imageName = "";
      if (image) {
        console.log("Uploading image...");
        const formData = new FormData();
        formData.append("images", image);
        
        try {
          const imageResponse = await axios.post(SET_USER_IMAGE, formData, {
            withCredentials: true,
            headers: {
              "Content-Type": "multipart/form-data",
            },
          });
          imageName = imageResponse.data.img;
          console.log("Image uploaded successfully:", imageName);
        } catch (imgErr) {
          console.error("Image upload error:", imgErr);
          console.error("Image upload error response:", imgErr.response?.data);
          setUploading(false);
          setErrorMessage("Image upload failed: " + (imgErr.response?.data?.error || "Unknown error"));
          return;
        }
      }
      
      // Then update the profile info
      const response = await axios.post(
        SET_USER_INFO,
        submissionData,
        { withCredentials: true }
      );
      
      if (response.data.userNameError) {
        setUploading(false);
        setErrorMessage("Enter a Unique Username");
      } else {
        dispatch({
          type: reducerCases.SET_USER,
          userInfo: {
            ...userInfo,
            ...data,
            image: imageName.length ? imageName : userInfo.image,
            isProfileSet: true,
          },
        });

        setUploading(false);
        setSuccessMessage("Profile updated successfully!");
        setTimeout(() => {
          router.push("/");
        }, 1500);
      }
    } catch (err) {
      console.error("Profile update error:", err);
      console.error("Error response:", err.response?.data);
      setUploading(false);
      setErrorMessage(err.response?.data?.error || "Failed to update profile");
    }
  };

  const inputClassName =
    "block p-4 w-full text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-2 focus:ring-[#F97316] focus:border-[#F97316] transition-all";
  const labelClassName =
    "mb-2 text-sm font-semibold text-gray-700";
  return (
    <>
      {isLoaded && (
        <div className="flex flex-col items-center justify-start min-h-[80vh] gap-5 py-10 px-4 bg-gradient-to-br from-orange-50 to-white">
          <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl p-8 md:p-12">
            {/* Header */}
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-gray-800 mb-2">Complete Your Profile</h2>
              <p className="text-gray-600">Welcome to InnerCloud! Let's set up your profile to get started.</p>
            </div>

            {/* Messages */}
            {errorMessage && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg">
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="font-semibold">{errorMessage}</span>
                </div>
              </div>
            )}
            
            {successMessage && (
              <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded-lg">
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="font-semibold">{successMessage}</span>
                </div>
              </div>
            )}

            <div className="flex flex-col items-center gap-8">
              {/* Profile Picture */}
              <div className="flex flex-col items-center">
                <label className="text-sm font-semibold text-gray-700 mb-3">
                  Profile Picture
                </label>
                <div
                  className="relative cursor-pointer group"
                  onMouseEnter={() => setImageHover(true)}
                  onMouseLeave={() => setImageHover(false)}
                >
                  <div className={`bg-gradient-to-br from-[#F97316] to-[#EA580C] h-40 w-40 rounded-full relative overflow-hidden border-4 border-white shadow-xl ${
                    !image && !userInfo?.image ? "flex items-center justify-center" : ""
                  }`}>
                    {image ? (
                      <Image
                        src={URL.createObjectURL(image)}
                        alt="profile"
                        fill
                        className="rounded-full object-cover"
                      />
                    ) : userInfo?.image ? (
                      <Image
                        src={userInfo.image.startsWith('http') ? userInfo.image : `${HOST}/${userInfo.image}`}
                        alt="profile"
                        fill
                        className="rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-6xl font-bold text-white">
                        {userInfo?.email?.[0]?.toUpperCase() || "U"}
                      </span>
                    )}
                    <div
                      className={`absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center transition-opacity duration-200 ${
                        imageHover ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <div className="text-center text-white">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-10 h-10 mx-auto mb-1"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                        <span className="text-xs font-medium">Change Photo</span>
                      </div>
                      <input
                        type="file"
                        onChange={handleFile}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        accept="image/*"
                        name="profileImage"
                      />
                    </div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">Click to upload a profile picture</p>
              </div>

              {/* Form Fields */}
              <div className="w-full space-y-6">
                {/* Email (Read-only) */}
                <div>
                  <label className={labelClassName} htmlFor="email">
                    Email Address
                  </label>
                  <input
                    className={inputClassName + " bg-gray-100 cursor-not-allowed"}
                    type="email"
                    id="email"
                    value={userInfo?.email || ""}
                    disabled
                    readOnly
                  />
                  <p className="text-xs text-gray-500 mt-1">Your email address cannot be changed</p>
                </div>

                {/* Section 1: Basic Information */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Basic Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className={labelClassName} htmlFor="userName">
                        Username <span className="text-red-500">*</span>
                      </label>
                      <input
                        className={inputClassName}
                        type="text"
                        name="userName"
                        id="userName"
                        placeholder="Choose a unique username"
                        value={data.userName}
                        onChange={handleChange}
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">This will be your public display name</p>
                    </div>

                    <div>
                      <label className={labelClassName} htmlFor="firstName">
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        className={inputClassName}
                        type="text"
                        name="firstName"
                        id="firstName"
                        placeholder="First Name"
                        value={data.firstName}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div>
                      <label className={labelClassName} htmlFor="lastName">
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        className={inputClassName}
                        type="text"
                        name="lastName"
                        id="lastName"
                        placeholder="Last Name"
                        value={data.lastName}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Contact Information */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Contact Information
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className={labelClassName} htmlFor="phone">
                        Phone Number
                      </label>
                      <input
                        className={inputClassName}
                        type="tel"
                        name="phone"
                        id="phone"
                        placeholder="+1 (555) 000-0000"
                        value={data.phone}
                        onChange={handleChange}
                      />
                      <p className="text-xs text-gray-500 mt-1">Your contact number</p>
                    </div>

                    <div>
                      <label className={labelClassName} htmlFor="country">
                        Country
                      </label>
                      <input
                        className={inputClassName}
                        type="text"
                        name="country"
                        id="country"
                        placeholder="United States"
                        value={data.country}
                        onChange={handleChange}
                      />
                      <p className="text-xs text-gray-500 mt-1">Where you're located</p>
                    </div>

                    <div>
                      <label className={labelClassName} htmlFor="city">
                        City
                      </label>
                      <input
                        className={inputClassName}
                        type="text"
                        name="city"
                        id="city"
                        placeholder="New York"
                        value={data.city}
                        onChange={handleChange}
                      />
                      <p className="text-xs text-gray-500 mt-1">Your city</p>
                    </div>

                    <div>
                      <label className={labelClassName} htmlFor="timezone">
                        Timezone
                      </label>
                      <select
                        className={inputClassName}
                        name="timezone"
                        id="timezone"
                        value={data.timezone}
                        onChange={handleChange}
                      >
                        <option value="">Select timezone</option>
                        <option value="UTC-12:00">UTC-12:00 (Baker Island)</option>
                        <option value="UTC-11:00">UTC-11:00 (American Samoa)</option>
                        <option value="UTC-10:00">UTC-10:00 (Hawaii)</option>
                        <option value="UTC-09:00">UTC-09:00 (Alaska)</option>
                        <option value="UTC-08:00">UTC-08:00 (Pacific Time)</option>
                        <option value="UTC-07:00">UTC-07:00 (Mountain Time)</option>
                        <option value="UTC-06:00">UTC-06:00 (Central Time)</option>
                        <option value="UTC-05:00">UTC-05:00 (Eastern Time)</option>
                        <option value="UTC-04:00">UTC-04:00 (Atlantic Time)</option>
                        <option value="UTC-03:00">UTC-03:00 (Brazil, Argentina)</option>
                        <option value="UTC-02:00">UTC-02:00 (South Georgia)</option>
                        <option value="UTC-01:00">UTC-01:00 (Azores)</option>
                        <option value="UTC+00:00">UTC+00:00 (London, Dublin)</option>
                        <option value="UTC+01:00">UTC+01:00 (Paris, Berlin)</option>
                        <option value="UTC+02:00">UTC+02:00 (Cairo, Athens)</option>
                        <option value="UTC+03:00">UTC+03:00 (Moscow, Istanbul)</option>
                        <option value="UTC+04:00">UTC+04:00 (Dubai, Baku)</option>
                        <option value="UTC+05:00">UTC+05:00 (Pakistan)</option>
                        <option value="UTC+05:30">UTC+05:30 (India, Sri Lanka)</option>
                        <option value="UTC+06:00">UTC+06:00 (Bangladesh)</option>
                        <option value="UTC+07:00">UTC+07:00 (Bangkok, Jakarta)</option>
                        <option value="UTC+08:00">UTC+08:00 (Singapore, Hong Kong)</option>
                        <option value="UTC+09:00">UTC+09:00 (Tokyo, Seoul)</option>
                        <option value="UTC+10:00">UTC+10:00 (Sydney, Melbourne)</option>
                        <option value="UTC+11:00">UTC+11:00 (Solomon Islands)</option>
                        <option value="UTC+12:00">UTC+12:00 (New Zealand)</option>
                      </select>
                      <p className="text-xs text-gray-500 mt-1">Helps with scheduling</p>
                    </div>
                  </div>
                </div>

                {/* Section 3: Organization Details (if organization) */}
                {userInfo?.isOrganization && (
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <svg className="w-5 h-5 text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                      Organization Details
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className={labelClassName} htmlFor="organizationWebsite">
                          Company Website
                        </label>
                        <input
                          className={inputClassName}
                          type="url"
                          name="organizationWebsite"
                          id="organizationWebsite"
                          placeholder="https://www.company.com"
                          value={data.organizationWebsite}
                          onChange={handleChange}
                        />
                        <p className="text-xs text-gray-500 mt-1">Your organization's website</p>
                      </div>

                      <div>
                        <label className={labelClassName} htmlFor="industry">
                          Industry
                        </label>
                        <select
                          className={inputClassName}
                          name="industry"
                          id="industry"
                          value={data.industry}
                          onChange={handleChange}
                        >
                          <option value="">Select industry</option>
                          <option value="Technology">Technology</option>
                          <option value="Finance">Finance & Banking</option>
                          <option value="Healthcare">Healthcare</option>
                          <option value="Education">Education</option>
                          <option value="E-commerce">E-commerce</option>
                          <option value="Marketing">Marketing & Advertising</option>
                          <option value="Real Estate">Real Estate</option>
                          <option value="Manufacturing">Manufacturing</option>
                          <option value="Retail">Retail</option>
                          <option value="Hospitality">Hospitality</option>
                          <option value="Media">Media & Entertainment</option>
                          <option value="Nonprofit">Non-profit</option>
                          <option value="Other">Other</option>
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Your business sector</p>
                      </div>

                      <div>
                        <label className={labelClassName} htmlFor="companySize">
                          Company Size
                        </label>
                        <select
                          className={inputClassName}
                          name="companySize"
                          id="companySize"
                          value={data.companySize}
                          onChange={handleChange}
                        >
                          <option value="">Select company size</option>
                          <option value="1-10">1-10 employees</option>
                          <option value="11-50">11-50 employees</option>
                          <option value="51-200">51-200 employees</option>
                          <option value="201-500">201-500 employees</option>
                          <option value="501-1000">501-1000 employees</option>
                          <option value="1000+">1000+ employees</option>
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Number of employees</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Section 4: About You */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5 text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    About You
                  </h3>

                  <div>
                    <label className={labelClassName} htmlFor="description">
                      Bio / Description
                    </label>
                    <textarea
                      name="description"
                      id="description"
                      value={data.description}
                      onChange={handleChange}
                      className={inputClassName + " min-h-[120px] resize-y"}
                      placeholder="Tell us about yourself, your business needs, and what kind of services you're looking for..."
                      rows={4}
                    ></textarea>
                    <p className="text-xs text-gray-500 mt-1">
                      A brief description about yourself and your project requirements (optional)
                    </p>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="w-full flex justify-center pt-4">
                <button
                  className="px-8 py-4 bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#F97316] text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  type="button"
                  onClick={setProfile}
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    "Save Profile"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Profile;
