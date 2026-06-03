import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import {
  GET_MY_FREELANCER_PROFILE_ROUTE,
  UPDATE_FREELANCER_PROFILE_ROUTE,
} from "../../utils/constants";

const availabilityOptions = [
  { value: "AVAILABLE", label: "Available", color: "green" },
  { value: "BUSY", label: "Busy", color: "yellow" },
  { value: "NOT_AVAILABLE", label: "Not Available", color: "red" },
];

function FreelancerProfile() {
  const router = useRouter();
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
          
          {/* Completion Progress */}
          <div className="mt-6 bg-white rounded-lg p-6 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-semibold text-gray-700">Profile Completion</span>
              <span className="text-sm font-bold text-[#F97316]">{completionPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-[#F97316] h-3 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {completionPercentage >= 80 ? "✓ Profile is complete! You're visible to clients." : "Complete your profile to become visible to potential clients."}
            </p>
          </div>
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
