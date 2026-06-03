import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useStateProvider } from "../../../context/StateContext";
import { GET_FREELANCER_DISPUTES_ROUTE } from "../../../utils/constants";

function SellerDisputes() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [{ userInfo }] = useStateProvider();

  useEffect(() => {
    const fetchDisputes = async () => {
      try {
        setLoading(true);
        const response = await axios.get(GET_FREELANCER_DISPUTES_ROUTE, {
          withCredentials: true,
        });
        setDisputes(response.data.disputes || []);
      } catch (err) {
        console.error("Error fetching freelancer disputes:", err);
        setError("Failed to load disputes.");
      } finally {
        setLoading(false);
      }
    };

    if (userInfo) {
      fetchDisputes();
    }
  }, [userInfo]);

  const getStatusBadge = (status) => {
    const colors = {
      OPEN: "bg-yellow-50 text-yellow-700 border-yellow-200",
      UNDER_REVIEW: "bg-blue-50 text-blue-700 border-blue-200",
      RESOLVED: "bg-purple-50 text-purple-700 border-purple-200",
      CLOSED: "bg-green-50 text-green-700 border-green-200",
    };
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${colors[status] || "bg-gray-50 text-gray-700 border-gray-200"}`}>
        {status?.replace(/_/g, " ")}
      </span>
    );
  };

  const getCategoryLabel = (category) => {
    return category?.replace(/_/g, " ");
  };

  return (
    <div className="min-h-[80vh] my-10 px-4 max-w-7xl mx-auto">
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Seller Dispute Center</h1>
        <p className="text-sm text-slate-500">Manage disputes raised by buyers against your services.</p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      ) : disputes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-150 p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-100">
            <span className="text-2xl">🛡️</span>
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">No Disputes Found</h3>
          <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
            Congratulations! You have no active disputes raised against your orders. Keep up the high quality work!
          </p>
          <Link href="/seller">
            <button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-md transition-all active:scale-95">
              Go to Dashboard
            </button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-150 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs uppercase bg-slate-50 text-slate-500 border-b border-slate-100">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold">Dispute ID</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Order ID</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Gig Details</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Raised By</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Category</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Status</th>
                  <th scope="col" className="px-6 py-4 font-semibold">Date Raised</th>
                  <th scope="col" className="px-6 py-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {disputes.map((dispute) => (
                  <tr key={dispute.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-800">#{dispute.id}</td>
                    <td className="px-6 py-4">
                      <Link href={`/buyer/orders/${dispute.orderId}`} className="text-orange-500 hover:underline font-medium">
                        Order #{dispute.orderId}
                      </Link>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800 truncate max-w-xs">
                      {dispute.order?.gig?.title || "My Gig Service"}
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-medium">
                      {dispute.raisedBy?.fullName || "Buyer Client"}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      {getCategoryLabel(dispute.category)}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(dispute.status)}</td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(dispute.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/seller/disputes/${dispute.id}`}>
                        <button className="bg-slate-100 hover:bg-orange-500 hover:text-white text-slate-700 text-xs font-bold px-4.5 py-2 rounded-xl transition-all shadow-sm">
                          View Details
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default SellerDisputes;
