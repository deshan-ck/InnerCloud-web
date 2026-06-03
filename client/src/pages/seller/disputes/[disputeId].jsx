import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import Link from "next/link";
import { useStateProvider } from "../../../context/StateContext";
import {
  GET_DISPUTE_DETAILS_ROUTE,
  GET_DISPUTE_RESPONSES_ROUTE,
  RESPOND_TO_DISPUTE_ROUTE,
  HOST,
} from "../../../utils/constants";

function SellerDisputeDetail() {
  const router = useRouter();
  const { disputeId } = router.query;
  const [{ userInfo }] = useStateProvider();
  
  const [dispute, setDispute] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Response form states
  const [responseText, setResponseText] = useState("");
  const [evidenceFiles, setEvidenceFiles] = useState([]);

  useEffect(() => {
    if (disputeId && userInfo) {
      fetchDisputeDetails();
      fetchDisputeResponses();
    }
  }, [disputeId, userInfo]);

  const fetchDisputeDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(GET_DISPUTE_DETAILS_ROUTE(disputeId), {
        withCredentials: true,
      });
      setDispute(response.data.dispute);
    } catch (err) {
      console.error("Failed to load dispute details:", err);
      setError("Failed to fetch dispute details.");
    } finally {
      setLoading(false);
    }
  };

  const fetchDisputeResponses = async () => {
    try {
      const response = await axios.get(GET_DISPUTE_RESPONSES_ROUTE(disputeId), {
        withCredentials: true,
      });
      setResponses(response.data.responses || []);
    } catch (err) {
      console.error("Failed to load dispute responses:", err);
    }
  };

  const handleSubmitResponse = async (e) => {
    e.preventDefault();
    if (!responseText.trim()) {
      setError("Response message is required.");
      return;
    }
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("response", responseText);
      if (evidenceFiles && evidenceFiles.length > 0) {
        Array.from(evidenceFiles).forEach((file) => {
          formData.append("evidenceFiles", file);
        });
      }

      await axios.post(RESPOND_TO_DISPUTE_ROUTE(disputeId), formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Response submitted successfully!");
      setResponseText("");
      setEvidenceFiles([]);
      fetchDisputeDetails();
      fetchDisputeResponses();
    } catch (err) {
      console.error("Failed to submit response:", err);
      setError(err.response?.data?.error || "Failed to submit response.");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      OPEN: "bg-yellow-50 text-yellow-700 border-yellow-200",
      UNDER_REVIEW: "bg-blue-50 text-blue-700 border-blue-200",
      RESOLVED: "bg-purple-50 text-purple-700 border-purple-200",
      CLOSED: "bg-green-50 text-green-700 border-green-200",
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${colors[status] || "bg-gray-50 text-gray-700 border-gray-200"}`}>
        {status?.replace(/_/g, " ")}
      </span>
    );
  };

  const getFileUrl = (path) => {
    if (!path) return "#";
    const cleaned = path.replace(/\\/g, "/");
    return `${HOST}/${cleaned}`;
  };

  const getFileName = (path) => {
    if (!path) return "Evidence File";
    return path.split("/").pop().replace(/^[0-9]+-evidence-/, "");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!dispute) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-3xl mx-auto text-center bg-white p-8 rounded-2xl border border-slate-150 shadow-sm">
          <p className="text-slate-500 text-lg">Dispute details could not be found.</p>
          <Link href="/seller/disputes" className="text-orange-500 hover:underline mt-4 inline-block font-semibold">
            ← Back to Disputes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Link href="/seller/disputes">
          <button className="text-slate-500 hover:text-orange-500 text-sm font-semibold mb-6 flex items-center gap-1.5 transition-colors">
            ← Back to Disputes List
          </button>
        </Link>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl mb-6">
            {success}
          </div>
        )}

        {/* Header Block */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-150 p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 border-b border-slate-100 pb-5">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Dispute Summary
              </span>
              <h1 className="text-2xl font-bold text-slate-800">
                Dispute #{dispute.id}
              </h1>
            </div>
            <div>{getStatusBadge(dispute.status)}</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Order Details</h4>
              <Link href={`/buyer/orders/${dispute.orderId}`} className="text-orange-500 hover:underline font-bold text-sm">
                Order #{dispute.orderId}
              </Link>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Dispute Category</h4>
              <p className="font-bold text-slate-800 text-sm">{dispute.category?.replace(/_/g, " ")}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Client (Buyer)</h4>
              <p className="font-bold text-slate-800 text-sm">
                {dispute.raisedBy?.fullName || "Buyer Client"}
              </p>
            </div>
          </div>
        </div>

        {/* Buyer Claim Block */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-150 p-6 mb-6">
          <h2 className="text-lg font-bold text-slate-800 mb-3">Buyer's Claim Description</h2>
          <p className="text-slate-650 text-sm leading-relaxed mb-6 whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-100">
            {dispute.description}
          </p>

          <h3 className="text-sm font-semibold text-slate-700 mb-3">Evidence Provided by Buyer</h3>
          {!dispute.evidenceFiles || dispute.evidenceFiles.length === 0 ? (
            <p className="text-xs text-slate-450 italic">No evidence files provided with this dispute claim.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {dispute.evidenceFiles.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl border border-slate-150 bg-white shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl">📄</span>
                    <span className="text-xs font-semibold text-slate-700 truncate max-w-[200px]" title={getFileName(file)}>
                      {getFileName(file)}
                    </span>
                  </div>
                  <a
                    href={getFileUrl(file)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-orange-500 hover:text-orange-650 transition-colors"
                  >
                    View File
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Responses History */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-150 p-6 mb-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Responses Timeline</h2>
          {responses.length === 0 ? (
            <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <p className="text-xs font-semibold text-slate-500">
                You haven't responded to this dispute yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {responses.map((res) => (
                <div key={res.id} className="p-4 rounded-xl border border-slate-150 bg-slate-50/50">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold text-slate-700">
                      {res.respondent?.fullName || "Freelancer (You)"}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {new Date(res.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-650 text-sm leading-relaxed mb-4 whitespace-pre-line bg-white p-3 rounded-lg border border-slate-100">
                    {res.response}
                  </p>
                  
                  {res.evidenceFiles && res.evidenceFiles.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 mb-2">Attached Evidence:</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {res.evidenceFiles.map((file, idx) => (
                          <div key={idx} className="flex items-center justify-between p-2 rounded-lg border border-slate-100 bg-white shadow-sm">
                            <span className="text-xs text-slate-600 truncate max-w-[180px]" title={getFileName(file)}>
                              {getFileName(file)}
                            </span>
                            <a
                              href={getFileUrl(file)}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-bold text-orange-500 hover:text-orange-655"
                            >
                              Download
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Response Form (Only if dispute is OPEN) */}
        {dispute.status === "OPEN" && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-150 p-6 mb-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Submit Your Response</h2>
            <form onSubmit={handleSubmitResponse} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-750 mb-2">
                  Your Explanation / Response *
                </label>
                <textarea
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  rows={5}
                  required
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all text-sm outline-none"
                  placeholder="State your side of the case, explain why you dispute the buyer's claims, and list any context..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-750 mb-2">
                  Supporting Evidence Files (Optional)
                </label>
                <input
                  type="file"
                  multiple
                  onChange={(e) => setEvidenceFiles(e.target.files)}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-sm outline-none cursor-pointer"
                  accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip"
                />
                <p className="text-xs text-slate-450 mt-1.5">
                  Supported formats: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG, ZIP (Max 5 files, up to 10MB per file)
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-md transition-all disabled:bg-orange-300 active:scale-95"
                >
                  {submitting ? "Submitting Response..." : "Submit Response"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Final Admin Resolution Notes */}
        {(dispute.status === "RESOLVED" || dispute.status === "CLOSED") && (
          <div className="bg-purple-50 border border-purple-200 rounded-2xl p-6 mb-6">
            <h2 className="text-lg font-bold text-purple-900 mb-2">Admin Resolution Decision</h2>
            <p className="text-purple-950 text-sm leading-relaxed mb-3 whitespace-pre-line bg-white/80 p-4 rounded-xl border border-purple-100">
              {dispute.resolution || "An administrator has resolved the dispute."}
            </p>
            <span className="text-[10px] font-semibold text-purple-500 uppercase tracking-wider block">
              Status: {dispute.status}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default SellerDisputeDetail;
