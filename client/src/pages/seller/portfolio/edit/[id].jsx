import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import {
  GET_PORTFOLIO_ITEM_ROUTE,
  UPDATE_PORTFOLIO_ITEM_ROUTE,
  HOST,
} from "../../../../utils/constants";
import { FiUpload, FiX, FiImage, FiVideo, FiFile, FiExternalLink } from "react-icons/fi";

const categories = [
  "Web Development",
  "Mobile Development",
  "UI/UX Design",
  "Graphic Design",
  "Content Writing",
  "Digital Marketing",
  "Video Editing",
  "3D Modeling",
  "Animation",
  "Photography",
  "Other",
];

const statusConfig = {
  PENDING: { label: "Pending Review", color: "yellow" },
  APPROVED: { label: "Approved", color: "green" },
  REJECTED: { label: "Rejected", color: "red" },
};

function EditPortfolio() {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    projectUrl: "",
    clientName: "",
    completionDate: "",
  });

  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState("");
  
  const [existingImages, setExistingImages] = useState([]);
  const [existingVideos, setExistingVideos] = useState([]);
  const [existingFiles, setExistingFiles] = useState([]);
  
  const [newImages, setNewImages] = useState([]);
  const [newVideos, setNewVideos] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  
  const [imagePreviews, setImagePreviews] = useState([]);
  const [verificationStatus, setVerificationStatus] = useState("");

  useEffect(() => {
    if (id) {
      fetchPortfolioItem();
    }
  }, [id]);

  const fetchPortfolioItem = async () => {
    try {
      setLoading(true);
      const response = await axios.get(GET_PORTFOLIO_ITEM_ROUTE(id), {
        withCredentials: true,
      });

      const item = response.data.portfolioItem;
      setFormData({
        title: item.title || "",
        description: item.description || "",
        category: item.category || "",
        projectUrl: item.projectUrl || "",
        clientName: item.clientName || "",
        completionDate: item.completionDate ? item.completionDate.split("T")[0] : "",
      });
      
      setTags(item.tags || []);
      setExistingImages(item.images || []);
      setExistingVideos(item.videos || []);
      setExistingFiles(item.files || []);
      setVerificationStatus(item.verificationStatus || "PENDING");
    } catch (err) {
      console.error("Error fetching portfolio item:", err);
      setError("Failed to load portfolio item");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags(prev => [...prev, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(prev => prev.filter(tag => tag !== tagToRemove));
  };

  const removeExistingImage = (imageToRemove) => {
    setExistingImages(prev => prev.filter(img => img !== imageToRemove));
  };

  const removeExistingVideo = (videoToRemove) => {
    setExistingVideos(prev => prev.filter(vid => vid !== videoToRemove));
  };

  const removeExistingFile = (fileToRemove) => {
    setExistingFiles(prev => prev.filter(file => file !== fileToRemove));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => {
      const isValid = file.type.startsWith("image/");
      const isUnder15MB = file.size <= 15 * 1024 * 1024;
      return isValid && isUnder15MB;
    });

    setNewImages(prev => [...prev, ...validFiles]);

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeNewImage = (index) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleVideoChange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => {
      const isValid = file.type.startsWith("video/");
      const isUnder15MB = file.size <= 15 * 1024 * 1024;
      return isValid && isUnder15MB;
    });
    setNewVideos(prev => [...prev, ...validFiles]);
  };

  const removeNewVideo = (index) => {
    setNewVideos(prev => prev.filter((_, i) => i !== index));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => {
      const validTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "text/plain"];
      const isValid = validTypes.includes(file.type);
      const isUnder15MB = file.size <= 15 * 1024 * 1024;
      return isValid && isUnder15MB;
    });
    setNewFiles(prev => [...prev, ...validFiles]);
  };

  const removeNewFile = (index) => {
    setNewFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!formData.title.trim()) {
      setError("Title is required");
      return;
    }
    if (!formData.description.trim() || formData.description.length < 100) {
      setError("Description must be at least 100 characters");
      return;
    }
    if (!formData.category) {
      setError("Category is required");
      return;
    }
    if (tags.length === 0) {
      setError("Add at least one skill/tool tag");
      return;
    }
    if (existingImages.length === 0 && newImages.length === 0) {
      setError("At least one image is required");
      return;
    }

    try {
      setSaving(true);

      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("category", formData.category);
      data.append("tags", JSON.stringify(tags));
      data.append("existingImages", JSON.stringify(existingImages));
      data.append("existingVideos", JSON.stringify(existingVideos));
      data.append("existingFiles", JSON.stringify(existingFiles));
      
      if (formData.projectUrl) data.append("projectUrl", formData.projectUrl);
      if (formData.clientName) data.append("clientName", formData.clientName);
      if (formData.completionDate) data.append("completionDate", formData.completionDate);

      newImages.forEach(image => {
        data.append("images", image);
      });

      newVideos.forEach(video => {
        data.append("videos", video);
      });

      newFiles.forEach(file => {
        data.append("files", file);
      });

      await axios.put(UPDATE_PORTFOLIO_ITEM_ROUTE(id), data, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      router.push("/seller/portfolio");
    } catch (err) {
      console.error("Error updating portfolio item:", err);
      setError(err.response?.data?.error || "Failed to update portfolio item");
    } finally {
      setSaving(false);
    }
  };

  const inputClassName = "w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent";
  const labelClassName = "block text-sm font-semibold text-gray-700 mb-2";

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#F97316]"></div>
          </div>
        </div>
      </div>
    );
  }

  const statusInfo = statusConfig[verificationStatus] || statusConfig.PENDING;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Portfolio Item</h1>
              <p className="text-gray-600 mt-2">Update your portfolio item details</p>
            </div>
            <span className={`px-4 py-2 bg-${statusInfo.color}-100 text-${statusInfo.color}-800 rounded-full text-sm font-semibold`}>
              {statusInfo.label}
            </span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Basic Information</h2>
            
            <div className="space-y-6">
              <div>
                <label className={labelClassName}>
                  Project Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g., E-commerce Website for Fashion Brand"
                  className={inputClassName}
                  required
                />
              </div>

              <div>
                <label className={labelClassName}>
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={inputClassName}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClassName}>
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="6"
                  placeholder="Describe the project, your role, challenges faced, and results achieved..."
                  className={inputClassName}
                  required
                ></textarea>
                <p className="text-xs text-gray-500 mt-1">
                  {formData.description.length} characters (minimum 100 required)
                </p>
              </div>
            </div>
          </div>

          {/* Project Details */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Project Details</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClassName}>Project URL</label>
                <input
                  type="url"
                  name="projectUrl"
                  value={formData.projectUrl}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  className={inputClassName}
                />
              </div>

              <div>
                <label className={labelClassName}>Client Name</label>
                <input
                  type="text"
                  name="clientName"
                  value={formData.clientName}
                  onChange={handleChange}
                  placeholder="Company or client name"
                  className={inputClassName}
                />
              </div>

              <div>
                <label className={labelClassName}>Completion Date</label>
                <input
                  type="date"
                  name="completionDate"
                  value={formData.completionDate}
                  onChange={handleChange}
                  className={inputClassName}
                />
              </div>
            </div>
          </div>

          {/* Skills & Tools */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Skills & Tools <span className="text-red-500">*</span>
            </h2>
            
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                placeholder="Add skill or tool"
                className={inputClassName}
              />
              <button
                type="button"
                onClick={addTag}
                className="px-6 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg font-semibold whitespace-nowrap"
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-800 rounded-full font-medium"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-orange-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Existing Images */}
          {existingImages.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Current Images</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {existingImages.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={`${HOST}/${image}`}
                      alt={`Image ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(image)}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <FiX size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add New Images */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Add New Images</h2>
            
            <div className="mb-4">
              <label className="flex items-center justify-center w-full h-32 px-4 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <div className="flex flex-col items-center">
                  <FiImage size={32} className="text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">
                    Click to upload images (max 15MB each)
                  </span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>

            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`New ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewImage(index)}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <FiX size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Videos */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Videos</h2>
            
            {existingVideos.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Current Videos</h3>
                <div className="space-y-2">
                  {existingVideos.map((video, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FiVideo className="text-gray-500" />
                        <a
                          href={`${HOST}/${video}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline"
                        >
                          {video.split("/").pop()}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeExistingVideo(video)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                      >
                        <FiX size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-4">
              <label className="flex items-center justify-center w-full h-24 px-4 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <div className="flex flex-col items-center">
                  <FiVideo size={24} className="text-gray-400 mb-1" />
                  <span className="text-xs text-gray-600">Add new videos (max 15MB)</span>
                </div>
                <input
                  type="file"
                  accept="video/*"
                  multiple
                  onChange={handleVideoChange}
                  className="hidden"
                />
              </label>
            </div>

            {newVideos.length > 0 && (
              <div className="space-y-2">
                {newVideos.map((video, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <span className="text-sm text-gray-700">{video.name}</span>
                    <button
                      type="button"
                      onClick={() => removeNewVideo(index)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <FiX size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Files */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Documents</h2>
            
            {existingFiles.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Current Documents</h3>
                <div className="space-y-2">
                  {existingFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FiFile className="text-gray-500" />
                        <a
                          href={`${HOST}/${file}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline"
                        >
                          {file.split("/").pop()}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeExistingFile(file)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                      >
                        <FiX size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-4">
              <label className="flex items-center justify-center w-full h-24 px-4 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <div className="flex flex-col items-center">
                  <FiFile size={24} className="text-gray-400 mb-1" />
                  <span className="text-xs text-gray-600">Add new documents (max 15MB)</span>
                </div>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {newFiles.length > 0 && (
              <div className="space-y-2">
                {newFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <span className="text-sm text-gray-700">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeNewFile(index)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <FiX size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => router.push("/seller/portfolio")}
              disabled={saving}
              className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-8 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditPortfolio;
