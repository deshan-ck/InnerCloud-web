import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import Link from "next/link";
import { GET_SHORTLIST_ROUTE, GENERATE_SHORTLIST_ROUTE, SELECT_FREELANCER_ROUTE } from "../../../../utils/constants";

function Shortlist() {
  const router = useRouter();
  const { jobId } = router.query;
  const [shortlist, setShortlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (jobId) {
      fetchShortlist();
    }
  }, [jobId]);

  const fetchShortlist = async () => {
    try {
      const response = await axios.get(GET_SHORTLIST_ROUTE(jobId), { 
        withCredentials: true 
      });
      setShortlist(response.data.shortlist || []);
    } catch (error) {
      console.error("Failed to fetch shortlist:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateShortlist = async () => {
    setGenerating(true);
    setError("");
    try {
      await axios.post(GENERATE_SHORTLIST_ROUTE(jobId), {}, { 
        withCredentials: true 
      });
      fetchShortlist();
    } catch (error) {
      setError(error.response?.data?.error || "Failed to generate shortlist");
    } finally {
      setGenerating(false);
    }
  };

  const selectFreelancer = async (freelancerId) => {
    if (!confirm("Are you sure you want to select this freelancer?")) return;
    
    try {
      await axios.post(
        SELECT_FREELANCER_ROUTE(jobId), 
        { freelancerId }, 
        { withCredentials: true }
      );
      router.push(`/buyer/jobs/${jobId}`);
    } catch (error) {
      setError(error.response?.data?.error || "Failed to select freelancer");
    }
  };

  const getRankBadge = (rank) => {
    const colors = {
      1: "bg-yellow-400 text-yellow-900",
      2: "bg-gray-300 text-gray-900",
      3: "bg-orange-400 text-orange-900",
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-bold ${colors[rank]}`}>
        #{rank} Match
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <Link href={`/buyer/jobs/${jobId}`}>
              <button className="text-blue-600 hover:underline mb-2">← Back to Job</button>
            </Link>
            <h1 className="text-3xl font-bold">AI-Powered Shortlist</h1>
            <p className="text-gray-600 mt-1">Top 3 freelancers matched for your job</p>
          </div>
          
          {shortlist.length === 0 && !loading && (
            <button
              onClick={generateShortlist}
              disabled={generating}
              className="bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700 disabled:opacity-50"
            >
              {generating ? "Generating..." : "🤖 Generate AI Shortlist"}
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : shortlist.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 text-lg mb-4">No shortlist generated yet</p>
            <button
              onClick={generateShortlist}
              disabled={generating}
              className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {generating ? "Generating..." : "🤖 Generate AI Shortlist"}
            </button>
          </div>
        ) : (
          <>
            {/* Comparison Link */}
            <div className="mb-6">
              <Link href={`/buyer/jobs/${jobId}/compare`}>
                <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                  📊 Compare Side-by-Side
                </button>
              </Link>
            </div>

            {/* Shortlist Cards */}
            <div className="space-y-6">
              {shortlist.map((item) => (
                <div key={item.id} className="bg-white rounded-lg shadow-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={item.freelancer?.profileImage || "/api/placeholder/80/80"}
                        alt={item.freelancer?.fullName}
                        className="w-20 h-20 rounded-full object-cover"
                      />
                      <div>
                        <h3 className="text-2xl font-bold">{item.freelancer?.fullName}</h3>
                        <p className="text-gray-600">@{item.freelancer?.username}</p>
                        <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-600">
                          <span>⭐ {item.ratingScore?.toFixed(1)}/5.0</span>
                          <span>📁 {item.freelancer?._count?.gigs || 0} projects</span>
                          <span>💬 {item.freelancer?._count?.reviews || 0} reviews</span>
                          <span>⏱️ Response: {item.responseTime || "N/A"}</span>
                        </div>
                      </div>
                    </div>
                    {getRankBadge(item.rank)}
                  </div>

                  {/* Match Score */}
                  <div className="mb-4">
                    <div className="flex justify-between mb-2">
                      <span className="font-semibold">Match Score</span>
                      <span className="font-bold text-green-600">{Math.round(item.matchScore)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-green-600 h-3 rounded-full"
                        style={{ width: `${item.matchScore}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* AI Explanation */}
                  <div className="bg-blue-50 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold mb-2">🤖 AI Analysis</h4>
                    <p className="text-gray-700">{item.overallExplanation}</p>
                  </div>

                  {/* Detailed Breakdown */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-50 rounded p-3">
                      <h5 className="font-semibold text-sm mb-2">Skills Match</h5>
                      <div className="flex flex-wrap gap-1">
                        {item.skillsMatch?.map(skill => (
                          <span key={skill} className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                            ✓ {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded p-3">
                      <h5 className="font-semibold text-sm mb-2">Experience</h5>
                      <p className="text-sm text-gray-700">{item.experienceMatch}</p>
                    </div>

                    <div className="bg-gray-50 rounded p-3">
                      <h5 className="font-semibold text-sm mb-2">Completion Rate</h5>
                      <p className="text-lg font-bold text-green-600">{Math.round(item.completionRate)}%</p>
                    </div>

                    <div className="bg-gray-50 rounded p-3">
                      <h5 className="font-semibold text-sm mb-2">Pricing</h5>
                      <p className="text-sm text-gray-700">{item.priceCompetitiveness}</p>
                    </div>
                  </div>

                  {/* Portfolio Quality */}
                  <div className="mb-4">
                    <h5 className="font-semibold text-sm mb-2">Portfolio Quality</h5>
                    <p className="text-sm text-gray-700">{item.portfolioQuality}</p>
                  </div>

                  {/* Recent Work */}
                  {item.freelancer?.gigs?.length > 0 && (
                    <div className="mb-4">
                      <h5 className="font-semibold mb-2">Recent Work</h5>
                      <div className="grid grid-cols-3 gap-2">
                        {item.freelancer.gigs.map(gig => (
                          <Link key={gig.id} href={`/gig/${gig.id}`}>
                            <div className="border rounded overflow-hidden hover:shadow-lg transition cursor-pointer">
                              <img
                                src={gig.images?.[0] || "/api/placeholder/200/150"}
                                alt={gig.title}
                                className="w-full h-24 object-cover"
                              />
                              <p className="p-2 text-xs truncate">{gig.title}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => selectFreelancer(item.freelancerId)}
                      className="flex-1 bg-green-600 text-white py-3 rounded hover:bg-green-700 font-semibold"
                    >
                      ✓ Select This Freelancer
                    </button>
                    <Link href={`/profile/${item.freelancer?.username}`}>
                      <button className="bg-gray-100 text-gray-700 px-6 py-3 rounded hover:bg-gray-200">
                        View Full Profile
                      </button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Shortlist;
