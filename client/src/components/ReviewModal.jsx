import React, { useState } from "react";
import axios from "axios";
import { SUBMIT_REVIEW_ROUTE } from "../utils/constants";

function ReviewModal({ orderId, gigId, onClose, onSuccess }) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [privateFeedback, setPrivateFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await axios.post(
        SUBMIT_REVIEW_ROUTE,
        { gigId, orderId, rating, reviewText, privateFeedback },
        { withCredentials: true }
      );
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit review");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl border border-slate-100 transform transition-all duration-300">
        <div className="flex justify-between items-center mb-5 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Leave a Review</h2>
            <p className="text-xs text-slate-400 mt-0.5">Share your experience with the community.</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center transition"
          >
            ×
          </button>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-4 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Star Rating */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Overall Rating *</label>
            <div className="flex gap-2.5 items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="focus:outline-none transition-transform duration-150 hover:scale-125"
                >
                  {star <= (hoveredRating || rating) ? (
                    <span className="text-yellow-400 text-4xl leading-none">★</span>
                  ) : (
                    <span className="text-slate-200 text-4xl leading-none">★</span>
                  )}
                </button>
              ))}
              {rating > 0 && (
                <span className="text-xs font-extrabold text-slate-500 bg-slate-55 border border-slate-150 px-2.5 py-1 rounded-lg">
                  {rating === 1 && "Poor"}
                  {rating === 2 && "Fair"}
                  {rating === 3 && "Good"}
                  {rating === 4 && "Very Good"}
                  {rating === 5 && "Excellent"}
                </span>
              )}
            </div>
          </div>

          {/* Review Text */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Public Review (Optional)
            </label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={4}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none transition-all"
              placeholder="Tell others what it was like working with this freelancer..."
            />
            <p className="text-[10px] text-slate-400 mt-1 font-semibold">
              This review will be shown publicly on the freelancer's gig page.
            </p>
          </div>

          {/* Private Feedback */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Confidential Private Feedback (Optional)
            </label>
            <textarea
              value={privateFeedback}
              onChange={(e) => setPrivateFeedback(e.target.value)}
              rows={3}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none transition-all bg-slate-50/50"
              placeholder="Provide private feedback for platform administrators..."
            />
            <p className="text-[10px] text-slate-400 mt-1 font-semibold">
              This feedback is strictly confidential and only visible to administrators.
            </p>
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
              disabled={loading || rating === 0}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl text-xs font-bold transition disabled:bg-blue-200 shadow-sm"
            >
              {loading ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReviewModal;
