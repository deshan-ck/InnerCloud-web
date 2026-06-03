import { useRouter } from "next/router";
import React, { useState } from "react";
import { categories } from "../../utils/categories";
import { FiUpload, FiX } from "react-icons/fi";
import axios from "axios";
import { CREATE_JOB_REQUEST_ROUTE } from "../../utils/constants";

function CreateRequest() {
  const router = useRouter();
  const { category } = router.query;

  const [formData, setFormData] = useState({
    category: category || "",
    title: "",
    description: "",
    subcategory: "",
    skills: [],
    deliverables: "",
    timeline: "",
    budgetMin: "",
    budgetMax: "",
    attachments: [],
  });

  const [currentSkill, setCurrentSkill] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const addSkill = () => {
    if (currentSkill.trim() && !formData.skills.includes(currentSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, currentSkill.trim()],
      }));
      setCurrentSkill("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    setFormData((prev) => ({
      ...prev,
      attachments: [...prev.attachments, ...files],
    }));
  };

  const removeAttachment = (index) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.category) newErrors.category = "Category is required";
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.description.trim()) newErrors.description = "Description is required";
    if (formData.skills.length === 0) newErrors.skills = "At least one skill is required";
    if (!formData.deliverables.trim()) newErrors.deliverables = "Deliverables description is required";
    if (!formData.timeline) newErrors.timeline = "Timeline is required";
    if (!formData.budgetMin || !formData.budgetMax) {
      newErrors.budget = "Budget range is required";
    } else if (parseFloat(formData.budgetMin) >= parseFloat(formData.budgetMax)) {
      newErrors.budget = "Maximum budget must be greater than minimum";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("category", formData.category);
      data.append("subcategory", formData.subcategory || "");
      data.append("requiredSkills", JSON.stringify(formData.skills));
      data.append("deliverables", formData.deliverables);
      data.append("timeline", formData.timeline);
      data.append("budgetMin", formData.budgetMin);
      data.append("budgetMax", formData.budgetMax);
      data.append("status", "OPEN");

      formData.attachments.forEach(file => {
        data.append("attachments", file);
      });

      await axios.post(CREATE_JOB_REQUEST_ROUTE, data, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      router.push("/buyer/requests");
    } catch (err) {
      console.error("Error creating job request:", err);
      setErrors({ submit: err.response?.data?.error || "Failed to create job request" });
    } finally {
      setLoading(false);
    }
  };

  const inputClassName = "w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent";
  const labelClassName = "block text-sm font-semibold text-gray-700 mb-2";
  const errorClassName = "text-red-500 text-sm mt-1";

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-6">
          <h1 className="text-4xl font-bold text-[#1F2937] mb-2">
            Create a Request
          </h1>
          <p className="text-gray-600">
            Tell us what you need, and we&apos;ll match you with the Top-3 qualified freelancers
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-[#F97316] text-white flex items-center justify-center font-bold">
                1
              </div>
              <span className="ml-3 text-sm font-medium">Request Details</span>
            </div>
            <div className="flex-1 h-1 bg-gray-200 mx-4"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center font-bold">
                2
              </div>
              <span className="ml-3 text-sm font-medium text-gray-500">Review & Submit</span>
            </div>
            <div className="flex-1 h-1 bg-gray-200 mx-4"></div>
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center font-bold">
                3
              </div>
              <span className="ml-3 text-sm font-medium text-gray-500">Get Shortlist</span>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-8">
          {/* Category Selection */}
          <div className="mb-8">
            <label className={labelClassName}>
              Category <span className="text-red-500">*</span>
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={inputClassName}
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.category && <p className={errorClassName}>{errors.category}</p>}
          </div>

          {/* Title */}
          <div className="mb-8">
            <label className={labelClassName}>
              Request Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Build a responsive e-commerce website"
              className={inputClassName}
            />
            {errors.title && <p className={errorClassName}>{errors.title}</p>}
          </div>

          {/* Description */}
          <div className="mb-8">
            <label className={labelClassName}>
              Detailed Description <span className="text-red-500">*</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your project requirements in detail..."
              rows={6}
              className={inputClassName}
            />
            <p className="text-sm text-gray-500 mt-1">
              Be specific about what you need. This helps us match you with the right freelancers.
            </p>
            {errors.description && <p className={errorClassName}>{errors.description}</p>}
          </div>

          {/* Skills Required */}
          <div className="mb-8">
            <label className={labelClassName}>
              Required Skills <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={currentSkill}
                onChange={(e) => setCurrentSkill(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                placeholder="e.g., React, Node.js, UI/UX Design"
                className={inputClassName}
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-6 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold rounded-md transition-colors whitespace-nowrap"
              >
                Add Skill
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-[#F97316] bg-opacity-10 text-[#F97316] rounded-full text-sm font-medium"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="hover:text-[#EA580C]"
                  >
                    <FiX />
                  </button>
                </span>
              ))}
            </div>
            {errors.skills && <p className={errorClassName}>{errors.skills}</p>}
          </div>

          {/* Deliverables */}
          <div className="mb-8">
            <label className={labelClassName}>
              Expected Deliverables <span className="text-red-500">*</span>
            </label>
            <textarea
              name="deliverables"
              value={formData.deliverables}
              onChange={handleChange}
              placeholder="What should be delivered? e.g., Source code, documentation, design files..."
              rows={4}
              className={inputClassName}
            />
            {errors.deliverables && <p className={errorClassName}>{errors.deliverables}</p>}
          </div>

          {/* Timeline */}
          <div className="mb-8">
            <label className={labelClassName}>
              Project Timeline <span className="text-red-500">*</span>
            </label>
            <select
              name="timeline"
              value={formData.timeline}
              onChange={handleChange}
              className={inputClassName}
            >
              <option value="">Select timeline</option>
              <option value="1-3-days">1-3 days</option>
              <option value="1-week">1 week</option>
              <option value="2-weeks">2 weeks</option>
              <option value="1-month">1 month</option>
              <option value="2-3-months">2-3 months</option>
              <option value="3-months-plus">3+ months</option>
            </select>
            {errors.timeline && <p className={errorClassName}>{errors.timeline}</p>}
          </div>

          {/* Budget Range */}
          <div className="mb-8">
            <label className={labelClassName}>
              Budget Range (LKR) <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <input
                  type="number"
                  name="budgetMin"
                  value={formData.budgetMin}
                  onChange={handleChange}
                  placeholder="Minimum"
                  className={inputClassName}
                />
              </div>
              <div>
                <input
                  type="number"
                  name="budgetMax"
                  value={formData.budgetMax}
                  onChange={handleChange}
                  placeholder="Maximum"
                  className={inputClassName}
                />
              </div>
            </div>
            {errors.budget && <p className={errorClassName}>{errors.budget}</p>}
          </div>

          {/* Attachments */}
          <div className="mb-8">
            <label className={labelClassName}>
              Attachments (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#F97316] transition-colors">
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <FiUpload className="text-4xl text-gray-400 mb-2" />
                <span className="text-sm text-gray-600">
                  Click to upload or drag and drop
                </span>
                <span className="text-xs text-gray-500 mt-1">
                  PDF, DOC, PNG, JPG (MAX. 10MB each)
                </span>
              </label>
            </div>
            {formData.attachments.length > 0 && (
              <div className="mt-4 space-y-2">
                {formData.attachments.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                  >
                    <span className="text-sm text-gray-700">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Error Message */}
          {errors.submit && (
            <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded">
              {errors.submit}
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => router.back()}
              disabled={loading}
              className="px-8 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-8 py-3 bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Submit Request & Get Top-3 Shortlist"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateRequest;
