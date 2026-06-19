import React, { useState } from "react";
import { FaTimes, FaMinus } from "react-icons/fa";
import { FiInfo } from "react-icons/fi";

function RevisionPopup({ orderId, onClose, onSubmit, currentCount, maxCount, positionClass = "right-6" }) {
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isMinimized, setIsMinimized] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim() || !description.trim()) {
      setError("Please fill in all fields");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await onSubmit({ reason: reason.trim(), description: description.trim() });
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit revision request");
    } finally {
      setSubmitting(false);
    }
  };

  if (isMinimized) {
    return (
      <div 
        onClick={() => setIsMinimized(false)}
        className={`fixed bottom-6 ${positionClass} z-[9999] bg-gradient-to-r from-orange-500 to-[#F97316] text-white px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-3 cursor-pointer hover:scale-105 transition-all duration-300 font-bold text-sm animate-slide-up`}
      >
        <span className="text-white text-base">✏️</span>
        <span>Revision Form ({currentCount}/{maxCount})</span>
        <span className="bg-white/20 text-[10px] px-2 py-0.5 rounded-full">Open</span>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-6 ${positionClass} z-[9999] w-[370px] h-[500px] bg-white border border-gray-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-up select-none`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-[#F97316] text-white p-4 px-5 flex items-center justify-between shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
            <span className="text-white text-base">✏️</span>
          </div>
          <div>
            <h4 className="font-extrabold text-sm leading-tight tracking-wide">
              Request Revision
            </h4>
            <p className="text-[10px] text-orange-100 font-medium">Order #{orderId}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsMinimized(true)}
            className="text-white/80 hover:text-white transition-colors p-1"
            title="Minimize"
          >
            <FaMinus className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors p-1"
            title="Close"
          >
            <FaTimes className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Safety / Instructions Warning Banner */}
      <div className="bg-amber-50/80 border-b border-amber-100/50 p-3 px-4 flex items-start gap-2.5 shrink-0">
        <FiInfo className="text-orange-500 w-4 h-4 mt-0.5 shrink-0" />
        <p className="text-[9px] text-amber-900 leading-relaxed font-semibold">
          Describe what needs to be changed. Specific instructions help the freelancer complete the revision faster.
        </p>
      </div>

      {/* Form Content Body */}
      <div className="flex-grow p-5 overflow-y-auto bg-gray-50/50 space-y-4">
        {error && (
          <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-700 text-[10px] font-semibold rounded-xl flex items-center justify-between shadow-sm shrink-0">
            <span className="leading-relaxed flex-1 pr-2">{error}</span>
            <button 
              onClick={() => setError("")} 
              className="text-rose-500 hover:text-rose-700 font-extrabold text-xs shrink-0 transition-colors"
            >
              ✕
            </button>
          </div>
        )}

        <div className="space-y-1">
          <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Revision Reason / Subject *
          </label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent transition"
            placeholder="E.g., Color changes, spelling fix, layout adjustment..."
            required
          />
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
            Detailed Changes Required *
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={7}
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent transition resize-none"
            placeholder="Please describe exactly what needs to be changed in the delivered files..."
            required
          />
        </div>
      </div>

      {/* Submit Footer */}
      <div className="p-4 border-t border-gray-100 bg-white shrink-0">
        <button
          onClick={handleSubmit}
          disabled={submitting || !reason.trim() || !description.trim()}
          className="w-full bg-[#F97316] hover:bg-[#EA580C] disabled:bg-gray-100 text-white disabled:text-gray-400 py-3 rounded-xl text-xs font-bold transition shadow-md active:scale-95 duration-200"
        >
          {submitting ? "Submitting Revision..." : "Submit Revision Request"}
        </button>
      </div>

      <style jsx global>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-slide-up {
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}

export default RevisionPopup;
