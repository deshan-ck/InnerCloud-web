import React, { useState } from "react";
import axios from "axios";
import { CREATE_DISPUTE_ROUTE } from "../utils/constants";

function DisputeModal({ orderId, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    category: "",
    description: "",
  });
  const [evidenceFiles, setEvidenceFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const categories = [
    { value: "QUALITY_ISSUE", label: "Quality Issue" },
    { value: "DELIVERY_DELAY", label: "Delivery Delay" },
    { value: "SCOPE_DISAGREEMENT", label: "Scope Disagreement" },
    { value: "PAYMENT_ISSUE", label: "Payment Issue" },
    { value: "COMMUNICATION_PROBLEM", label: "Communication Problem" },
    { value: "OTHER", label: "Other" },
  ];

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + evidenceFiles.length > 5) {
      setError("Maximum 5 evidence files allowed");
      return;
    }
    setEvidenceFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index) => {
    setEvidenceFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category || !formData.description) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = new FormData();
      data.append("orderId", orderId);
      data.append("category", formData.category);
      data.append("description", formData.description);

      evidenceFiles.forEach(file => {
        data.append("evidenceFiles", file);
      });

      await axios.post(CREATE_DISPUTE_ROUTE, data, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create dispute");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 my-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Create Dispute</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded p-4 mb-4">
          <p className="text-sm text-yellow-800">
            ⚠️ Disputes should only be created when you cannot resolve the issue directly with the freelancer.
            Our team will review your case and work towards a fair resolution.
          </p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Dispute Category *
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full border rounded px-3 py-2"
              required
            >
              <option value="">Select a category</option>
              {categories.map(cat => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Detailed Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={6}
              className="w-full border rounded px-3 py-2"
              placeholder="Please describe the issue in detail. Include relevant dates, communications, and what you expected vs what was delivered..."
              required
            />
          </div>

          {/* Evidence Files */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Evidence Files (Max 5 files, 10MB each)
            </label>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="w-full border rounded px-3 py-2"
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip"
            />
            <p className="text-xs text-gray-500 mt-1">
              Upload screenshots, documents, or any evidence supporting your claim
            </p>
            {evidenceFiles.length > 0 && (
              <div className="mt-2 space-y-1">
                {evidenceFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                    <span className="text-sm">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-red-600 text-white py-3 rounded hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Dispute"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DisputeModal;
