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
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl p-6 max-w-xl w-full mx-4 my-8 shadow-xl border border-slate-100 transform transition-all duration-300">
        <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Create Dispute</h2>
            <p className="text-xs text-slate-400 mt-0.5">Submit a formal request for platform review.</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center transition"
          >
            ×
          </button>
        </div>

        <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 mb-4">
          <p className="text-xs text-amber-800 font-semibold leading-relaxed">
            ⚠️ Disputes should only be created when you cannot resolve the issue directly with the freelancer. Our team will review your case, communications, and files to work towards a fair resolution.
          </p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-4 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Category */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Dispute Category *
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none transition-all bg-white"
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
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Detailed Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={6}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none transition-all"
              placeholder="Please describe the issue in detail. Include relevant dates, communications, and what you expected vs what was delivered..."
              required
            />
          </div>

          {/* Evidence Files */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Evidence Files (Max 5 files, 10MB each)
            </label>
            <div className="relative border border-dashed border-slate-200 rounded-xl p-4 bg-slate-50/30 hover:bg-slate-50 transition flex flex-col items-center justify-center text-center cursor-pointer">
              <span className="text-xl mb-1">📎</span>
              <span className="text-xs font-bold text-slate-600">Click to upload files</span>
              <span className="text-[9px] text-slate-400 mt-0.5">Supported formats: PDF, DOC, ZIP, PNG, JPG</span>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip"
              />
            </div>
            
            {evidenceFiles.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {evidenceFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-slate-50 border border-slate-100 px-3 py-2 rounded-lg text-xs font-medium text-slate-650">
                    <span className="truncate max-w-xs">📄 {file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="text-rose-600 hover:text-rose-800 font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-xs font-bold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-rose-600 hover:bg-rose-700 text-white py-3 rounded-xl text-xs font-bold transition disabled:bg-rose-350 shadow-sm"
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
