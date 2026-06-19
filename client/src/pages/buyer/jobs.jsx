import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import Link from "next/link";
import { GET_BUYER_JOB_REQUESTS_ROUTE } from "../../utils/constants";

function MyJobs() {
  const router = useRouter();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    fetchJobs();
  }, [filter]);

  const fetchJobs = async () => {
    try {
      const url = filter === "ALL" 
        ? GET_BUYER_JOB_REQUESTS_ROUTE 
        : `${GET_BUYER_JOB_REQUESTS_ROUTE}?status=${filter}`;
      
      const response = await axios.get(url, { withCredentials: true });
      setJobs(response.data.jobRequests || []);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      DRAFT: "bg-gray-100 text-gray-800",
      OPEN: "bg-blue-100 text-blue-800",
      SHORTLISTING: "bg-yellow-100 text-yellow-800",
      FREELANCER_SELECTED: "bg-green-100 text-green-800",
      CLOSED: "bg-red-100 text-red-800",
      CANCELLED: "bg-red-100 text-red-800",
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status]}`}>
        {status.replace(/_/g, " ")}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">My Job Requests</h1>
          <Link href="/buyer/create-job">
            <button className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">
              + Post New Job
            </button>
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {["ALL", "DRAFT", "OPEN", "SHORTLISTING", "FREELANCER_SELECTED", "CLOSED"].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded whitespace-nowrap ${
                filter === status 
                  ? "bg-blue-600 text-white" 
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
            >
              {status.replace(/_/g, " ")}
            </button>
          ))}
        </div>

        {/* Jobs List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 text-lg">No job requests found</p>
            <Link href="/buyer/create-job">
              <button className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                Create Your First Job
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map(job => (
              <div key={job.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <Link href={`/buyer/jobs/${job.id}`}>
                      <h3 className="text-xl font-semibold hover:text-blue-600 cursor-pointer">
                        {job.title}
                      </h3>
                    </Link>
                    <p className="text-gray-600 mt-1 line-clamp-2">{job.description}</p>
                  </div>
                  <div className="ml-4">
                    {getStatusBadge(job.status)}
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                  <span>📂 {job.category}</span>
                  <span>⏱️ {job.timeline} days</span>
                  <span>💰 ${job.budgetMin} - ${job.budgetMax}</span>
                  {job._count?.shortlistedFreelancers > 0 && (
                    <span>👥 {job._count.shortlistedFreelancers} shortlisted</span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {job.requiredSkills?.slice(0, 5).map(skill => (
                    <span key={skill} className="bg-gray-100 px-2 py-1 rounded text-xs">
                      {skill}
                    </span>
                  ))}
                  {job.requiredSkills?.length > 5 && (
                    <span className="text-xs text-gray-500">+{job.requiredSkills.length - 5} more</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <Link href={`/buyer/jobs/${job.id}`}>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700">
                      View Details
                    </button>
                  </Link>
                  
                  {job.status === "DRAFT" && (
                    <Link href={`/buyer/jobs/${job.id}/edit`}>
                      <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-200">
                        Edit
                      </button>
                    </Link>
                  )}

                  {job.status === "SHORTLISTING" && (
                    <Link href={`/buyer/jobs/${job.id}/shortlist`}>
                      <button className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700">
                        View Shortlist
                      </button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyJobs;
