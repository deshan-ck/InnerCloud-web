import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import {
  GET_MY_FREELANCER_PROFILE_ROUTE,
  UPDATE_FREELANCER_PROFILE_ROUTE,
  GET_USER_INFO,
  HOST,
} from "../../utils/constants";
import { useStateProvider } from "../../context/StateContext";
import { reducerCases } from "../../context/constants";
import { FiUpload, FiShield, FiCheckCircle, FiAlertCircle } from "react-icons/fi";

const availabilityOptions = [
  { value: "AVAILABLE", label: "Available", color: "green" },
  { value: "BUSY", label: "Busy", color: "yellow" },
  { value: "NOT_AVAILABLE", label: "Not Available", color: "red" },
];

function FreelancerProfile() {
  const router = useRouter();
  const [{ userInfo }, dispatch] = useStateProvider();
  const [verificationStatus, setVerificationStatus] = useState("UNVERIFIED");
  const [rejectionReason, setRejectionReason] = useState("");
  const [documentFile, setDocumentFile] = useState(null);
  const [documentType, setDocumentType] = useState("NIC");
  const [isSubmittingVerification, setIsSubmittingVerification] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [formData, setFormData] = useState({
    title: "",
    bio: "",
    skills: [],
    languages: [],
    hourlyRate: "",
    availability: "AVAILABLE",
    notificationsEnabled: true,
    emailNotifications: true,
  });

  const [newSkill, setNewSkill] = useState("");
  const [newLanguage, setNewLanguage] = useState("");
  const [completionPercentage, setCompletionPercentage] = useState(0);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await axios.get(GET_MY_FREELANCER_PROFILE_ROUTE, {
        withCredentials: true,
      });
      
      if (response.data.profile) {
        const profile = response.data.profile;
        setFormData({
          title: profile.title || "",
          bio: profile.bio || "",
          skills: profile.skills || [],
          languages: profile.languages || [],
          hourlyRate: profile.hourlyRate || "",
          availability: profile.availability || "AVAILABLE",
          notificationsEnabled: profile.notificationsEnabled !== undefined ? profile.notificationsEnabled : true,
          emailNotifications: profile.emailNotifications !== undefined ? profile.emailNotifications : true,
        });
        setCompletionPercentage(profile.portfolioCompletionPercentage || 0);
        setVerificationStatus(profile.verificationStatus || "UNVERIFIED");
        setRejectionReason(profile.rejectionReason || "");
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      if (err.response?.status === 404) {
        // Profile doesn't exist yet, that's okay
        setError("");
      } else {
        setError("Failed to load profile");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()]
      }));
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const addLanguage = () => {
    if (newLanguage.trim() && !formData.languages.includes(newLanguage.trim())) {
      setFormData(prev => ({
        ...prev,
        languages: [...prev.languages, newLanguage.trim()]
      }));
      setNewLanguage("");
    }
  };

  const removeLanguage = (langToRemove) => {
    setFormData(prev => ({
      ...prev,
      languages: prev.languages.filter(lang => lang !== langToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const response = await axios.put(UPDATE_FREELANCER_PROFILE_ROUTE, formData, {
        withCredentials: true,
      });

      setSuccess("Profile updated successfully!");
      setCompletionPercentage(response.data.profile.portfolioCompletionPercentage || 0);
      
      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (err) {
      console.error("Error updating profile:", err);
      setError(err.response?.data?.error || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const renderVerificationBanner = () => {
    switch (verificationStatus) {
      case "VERIFIED":
        return (
          <div className="mb-8 p-6 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="bg-emerald-500 text-white p-3 rounded-xl shadow-md flex-shrink-0">
                <FiCheckCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-emerald-950 text-base">Verified Freelancer Profile</h3>
                <p className="text-emerald-700 text-sm mt-0.5">Congratulations! Your account is verified. Your gigs and proposals are visible to clients.</p>
              </div>
            </div>
            <span className="px-4 py-1.5 bg-emerald-500 text-white text-xs font-black rounded-full uppercase tracking-wider shadow-sm flex-shrink-0">
              Verified
            </span>
          </div>
        );
      case "PENDING":
        return (
          <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="bg-blue-600 text-white p-3 rounded-xl shadow-md flex-shrink-0">
                <FiShield className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h3 className="font-extrabold text-blue-950 text-base">Verification Request Pending</h3>
                <p className="text-blue-700 text-sm mt-0.5">We've received your identity documents. Admins are currently reviewing your profile details. This normally takes up to 24 hours.</p>
              </div>
            </div>
            <span className="px-4 py-1.5 bg-blue-600 text-white text-xs font-black rounded-full uppercase tracking-wider shadow-sm flex-shrink-0">
              Pending Review
            </span>
          </div>
        );
      case "REJECTED":
        return (
          <div className="mb-8 p-6 bg-gradient-to-r from-rose-50 to-red-50 border border-rose-200 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-start gap-4">
              <div className="bg-rose-500 text-white p-3 rounded-xl shadow-md flex-shrink-0">
                <FiAlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-rose-950 text-base">Verification Request Rejected</h3>
                <p className="text-rose-700 text-sm mt-0.5">Your verification request was rejected by our compliance team.</p>
                {rejectionReason && (
                  <div className="mt-3 p-4 bg-rose-100/50 border border-rose-200 rounded-xl text-rose-800 text-sm font-semibold whitespace-pre-wrap">
                    Reason: {rejectionReason}
                  </div>
                )}
              </div>
            </div>
            <p className="text-xs text-rose-600 font-medium">Please review the reason above, update your profile or document upload, and submit a new request below.</p>
          </div>
        );
      case "UNVERIFIED":
      default:
        return (
          <div className="mb-8 p-6 bg-gradient-to-r from-amber-50 to-orange-50/50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="bg-[#F97316] text-white p-3 rounded-xl shadow-md flex-shrink-0">
                <FiShield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-amber-950 text-base">Verification Required</h3>
                <p className="text-amber-700 text-sm mt-0.5">Please fill your profile details and upload your identity document to become a verified Sri Lankan freelancer.</p>
              </div>
            </div>
            <span className="px-4 py-1.5 bg-amber-500 text-white text-xs font-black rounded-full uppercase tracking-wider shadow-sm flex-shrink-0">
              Not Verified
            </span>
          </div>
        );
    }
  };

  const handleVerificationSubmit = async (e) => {
    e.preventDefault();
    if (!documentFile) {
      alert("Please select an identity document to upload.");
      return;
    }

    try {
      setIsSubmittingVerification(true);
      setError("");
      setSuccess("");

      const formDataPayload = new FormData();
      formDataPayload.append("document", documentFile);
      formDataPayload.append("documentType", documentType);

      const response = await axios.post(
        `${HOST}/api/freelancer/submit-verification`,
        formDataPayload,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess("Verification request submitted successfully!");
      setVerificationStatus("PENDING");
      setDocumentFile(null);

      if (dispatch) {
        const { data } = await axios.post(
          GET_USER_INFO,
          {},
          { withCredentials: true }
        );
        if (data.user) {
          dispatch({
            type: reducerCases.SET_USER,
            userInfo: data.user,
          });
        }
      }
    } catch (err) {
      console.error("Verification submit error:", err);
      setError(err.response?.data?.error || "Failed to submit verification.");
    } finally {
      setIsSubmittingVerification(false);
    }
  };

  const inputClassName = "w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent";
  const labelClassName = "block text-sm font-semibold text-gray-700 mb-2";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Freelancer Profile</h1>
          <p className="text-gray-600 mt-2">Complete your professional profile to attract more clients</p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700 rounded-lg">
            {success}
          </div>
        )}

        {/* Verification Status Banner */}
        {renderVerificationBanner()}

        {/* Verification Form */}
        {(verificationStatus === "UNVERIFIED" || verificationStatus === "REJECTED") && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <FiShield className="text-[#F97316]" /> Identity Verification
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              We require all Sri Lankan freelancers to upload a copy of their National Identity Card (NIC), Driving License, or Passport to verify their profile and identity.
            </p>

            <form onSubmit={handleVerificationSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClassName}>Document Type</label>
                  <select
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    className={inputClassName}
                  >
                    <option value="NIC">National Identity Card (NIC)</option>
                    <option value="DRIVING_LICENSE">Driving License</option>
                    <option value="PASSPORT">Passport</option>
                  </select>
                </div>

                <div>
                  <label className={labelClassName}>Upload File (Image/PDF up to 10MB)</label>
                  <div className="flex gap-4 items-center">
                    <input
                      type="file"
                      id="idDocumentFile"
                      accept=".jpg,.jpeg,.png,.pdf"
                      onChange={(e) => setDocumentFile(e.target.files[0])}
                      className="hidden"
                    />
                    <label
                      htmlFor="idDocumentFile"
                      className="px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-gray-300 rounded-lg cursor-pointer flex items-center gap-2 font-semibold text-gray-700 text-sm transition-all flex-1 text-center justify-center border-dashed"
                    >
                      <FiUpload /> {documentFile ? "Change Document" : "Select Document"}
                    </label>
                  </div>
                  {documentFile && (
                    <p className="text-xs text-slate-500 mt-2 font-medium">
                      Selected File: <span className="font-bold text-gray-800">{documentFile.name}</span> ({(documentFile.size / (1024 * 1024)).toFixed(2)} MB)
                    </p>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSubmittingVerification}
                  className="px-8 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg font-semibold transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm"
                >
                  {isSubmittingVerification ? "Uploading..." : "Submit for Verification"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Basic Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClassName}>
                  Professional Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., Full Stack Developer"
                  className={inputClassName}
                  required
                />
              </div>

              <div>
                <label className={labelClassName}>
                  Hourly Rate (LKR) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="hourlyRate"
                  value={formData.hourlyRate}
                  onChange={handleChange}
                  placeholder="e.g., 50"
                  min="5"
                  className={inputClassName}
                  required
                />
              </div>
            </div>

            <div className="mt-6">
              <label className={labelClassName}>
                Bio <span className="text-red-500">*</span>
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows="5"
                placeholder="Tell clients about your experience, expertise, and what makes you unique..."
                className={inputClassName}
                required
              ></textarea>
              <p className="text-xs text-gray-500 mt-1">
                {formData.bio.length} characters (minimum 50 recommended)
              </p>
            </div>

            <div className="mt-6">
              <label className={labelClassName}>
                Availability Status
              </label>
              <div className="grid grid-cols-3 gap-4">
                {availabilityOptions.map(option => (
                  <label
                    key={option.value}
                    className={`flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      formData.availability === option.value
                        ? "border-[#F97316] bg-orange-50"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="availability"
                      value={option.value}
                      checked={formData.availability === option.value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full bg-${option.color}-500`}></div>
                      <span className="font-medium">{option.label}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Skills</h2>
            
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                placeholder="Add a skill (e.g., React, Node.js)"
                className={inputClassName}
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-6 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg font-semibold whitespace-nowrap"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {formData.skills.map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-800 rounded-full font-medium"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="hover:text-orange-900"
                  >
                    ×
                  </button>
                </span>
              ))}
              {formData.skills.length === 0 && (
                <p className="text-gray-500 text-sm">No skills added yet. Add at least 3 skills.</p>
              )}
            </div>
          </div>

          {/* Languages */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Languages</h2>
            
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newLanguage}
                onChange={(e) => setNewLanguage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addLanguage())}
                placeholder="Add a language (e.g., English, Spanish)"
                className={inputClassName}
              />
              <button
                type="button"
                onClick={addLanguage}
                className="px-6 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg font-semibold whitespace-nowrap"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {formData.languages.map((language, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-medium"
                >
                  {language}
                  <button
                    type="button"
                    onClick={() => removeLanguage(language)}
                    className="hover:text-blue-900"
                  >
                    ×
                  </button>
                </span>
              ))}
              {formData.languages.length === 0 && (
                <p className="text-gray-500 text-sm">No languages added yet.</p>
              )}
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Notification Preferences</h2>
            
            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="notificationsEnabled"
                  checked={formData.notificationsEnabled}
                  onChange={handleChange}
                  className="w-5 h-5 text-[#F97316] rounded focus:ring-[#F97316]"
                />
                <div>
                  <div className="font-medium text-gray-900">Enable Notifications</div>
                  <div className="text-sm text-gray-500">Receive in-app notifications for orders and messages</div>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="emailNotifications"
                  checked={formData.emailNotifications}
                  onChange={handleChange}
                  className="w-5 h-5 text-[#F97316] rounded focus:ring-[#F97316]"
                />
                <div>
                  <div className="font-medium text-gray-900">Email Notifications</div>
                  <div className="text-sm text-gray-500">Receive email notifications for important updates</div>
                </div>
              </label>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => router.push("/seller/portfolio")}
              className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Go to Portfolio
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-8 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FreelancerProfile;
