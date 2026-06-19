import { useStateProvider } from "../../context/StateContext";
import { 
  GET_SELLER_DASHBOARD_DATA, 
  GET_SELLER_ORDERS_ROUTE, 
  GET_USER_GIGS_ROUTE, 
  HOST 
} from "../../utils/constants";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { 
  FiBriefcase, FiShoppingBag, FiMail, FiFolder, FiUser, 
  FiDollarSign, FiTrendingUp, FiCalendar, FiStar,
  FiArrowRight, FiEdit, FiEye, FiShield
} from "react-icons/fi";

function Index() {
  const [{ userInfo }] = useStateProvider();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(undefined);
  const [orders, setOrders] = useState([]);
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllDashboardData = async () => {
      try {
        setLoading(true);
        const [dashboardRes, ordersRes, gigsRes] = await Promise.allSettled([
          axios.get(GET_SELLER_DASHBOARD_DATA, { withCredentials: true }),
          axios.get(GET_SELLER_ORDERS_ROUTE, { withCredentials: true }),
          axios.get(GET_USER_GIGS_ROUTE, { withCredentials: true }),
        ]);

        if (dashboardRes.status === "fulfilled" && dashboardRes.value.status === 200) {
          setDashboardData(dashboardRes.value.data.dashboardData);
        }
        if (ordersRes.status === "fulfilled" && ordersRes.value.status === 200) {
          setOrders(ordersRes.value.data.orders || []);
        }
        if (gigsRes.status === "fulfilled" && gigsRes.value.status === 200) {
          setGigs(gigsRes.value.data.gigs || []);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    if (userInfo) {
      fetchAllDashboardData();
    }
  }, [userInfo]);

  if (loading) {
    return (
      <div className="min-h-[85vh] bg-slate-50/50 pt-8 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col justify-center items-center py-32 gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-slate-200 border-b-[#F97316]"></div>
          <span className="text-sm font-medium text-slate-500 animate-pulse">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {userInfo && (
        <div className="min-h-[85vh] bg-gradient-to-br from-slate-50 via-white to-orange-50/10 pt-8 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-8">
            
            {/* Header Title Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  Welcome back, {userInfo.fullName || userInfo.username}!
                </h1>
                <p className="mt-1 text-slate-500 text-sm font-medium">
                  Here's the summary of your freelancing services and orders today.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-100 shadow-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active Status
                </span>
              </div>
            </div>

            {/* Verification Status Warning/Notice Banner */}
            {userInfo && userInfo.verificationStatus !== "VERIFIED" && (
              <div className="relative overflow-hidden bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl text-white shadow-md flex-shrink-0 ${
                    userInfo.verificationStatus === "PENDING"
                      ? "bg-blue-600 animate-pulse"
                      : userInfo.verificationStatus === "REJECTED"
                      ? "bg-rose-500"
                      : "bg-amber-500"
                  }`}>
                    <FiShield className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-950 text-sm">
                      {userInfo.verificationStatus === "PENDING"
                        ? "Seller Account Verification Pending"
                        : userInfo.verificationStatus === "REJECTED"
                        ? "Verification Request Rejected"
                        : "Freelancer Account Verification Required"}
                    </h3>
                    <p className="text-slate-500 text-xs mt-1 max-w-2xl leading-relaxed">
                      {userInfo.verificationStatus === "PENDING"
                        ? "Your identity document verification request is currently under review by our compliance team. This process typically takes up to 24 hours. Once verified, you will be able to create Gigs and apply to buyer requests."
                        : userInfo.verificationStatus === "REJECTED"
                        ? `Your verification request was rejected. Reason: ${userInfo.rejectionReason || "Please review your documents."} Please click below to update your profile or documents and resubmit.`
                        : "To start listing your services (Gigs) or bidding on job requests, you must complete your freelancer profile details and submit a valid identity document (NIC/Passport/Driving License) for admin verification."}
                    </p>
                  </div>
                </div>
                {userInfo.verificationStatus !== "PENDING" && (
                  <button
                    onClick={() => router.push("/seller/freelancer-profile")}
                    className="bg-[#F97316] hover:bg-[#EA580C] text-white font-extrabold px-5 py-2.5 rounded-xl shadow-sm text-xs transition-all flex-shrink-0"
                  >
                    Verify Account
                  </button>
                )}
              </div>
            )}

            {/* Profile Banner */}
            <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-slate-950 rounded-2xl shadow-xl p-6 sm:p-8 text-white border border-slate-800">
              <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-orange-500/10 blur-3xl pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-64 h-64 rounded-full bg-violet-600/10 blur-3xl pointer-events-none"></div>
              
              <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
                <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
                  <div className="flex-shrink-0">
                    {userInfo?.image ? (
                      <div className="relative h-24 w-24 rounded-full overflow-hidden border-[3px] border-orange-500 shadow-lg flex-shrink-0 bg-slate-800">
                        <Image
                          src={userInfo.image.startsWith("http") ? userInfo.image : `${HOST}/${userInfo.image}`}
                          alt="Profile"
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="bg-gradient-to-br from-orange-400 to-amber-600 h-24 w-24 flex items-center justify-center rounded-full border-[3px] border-white shadow-lg flex-shrink-0">
                        <span className="text-4xl text-white font-extrabold">
                          {userInfo.email[0].toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                      <h2 className="text-2xl font-bold tracking-tight">{userInfo.fullName}</h2>
                      <span className="bg-orange-500/20 text-orange-300 border border-orange-500/30 text-xs px-2.5 py-0.5 rounded-full font-medium">
                        Pro Freelancer
                      </span>
                    </div>
                    <p className="text-slate-400 font-medium text-sm sm:text-base mt-1">@{userInfo.username}</p>
                    <p className="text-slate-300 mt-3 text-sm max-w-xl leading-relaxed">
                      {userInfo.description || "Describe your professional skills and services. Complete your profile details to stand out."}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-center lg:justify-end items-center gap-4 w-full lg:w-auto">
                  <div className="grid grid-cols-2 gap-4 text-center mr-0 lg:mr-4">
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3 min-w-[110px] backdrop-blur-md">
                      <span className="block text-2xl font-bold text-orange-400">
                        {dashboardData?.responseRate !== undefined ? `${dashboardData.responseRate}%` : "100%"}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Response Rate</span>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-xl p-3 min-w-[110px] backdrop-blur-md">
                      <span className="block text-2xl font-bold text-orange-400">
                        {dashboardData?.responseTime !== undefined
                          ? `${dashboardData.responseTime} ${dashboardData.responseTime === 1 ? "Hr" : "Hrs"}`
                          : "1 Hr"}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Response Time</span>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push("/profile")}
                    className="bg-white text-slate-900 font-bold px-5 py-3 rounded-xl shadow-md hover:bg-orange-50 hover:text-[#F97316] active:scale-[0.98] transition-all flex items-center gap-2 text-sm"
                  >
                    <FiEdit className="w-4 h-4" /> Edit Profile
                  </button>
                </div>
              </div>
            </div>

            {/* Analytics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Earnings Card */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-md p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <span className="p-2 bg-orange-50 text-[#F97316] rounded-lg"><FiTrendingUp className="w-4 h-4" /></span>
                      Financial Performance
                    </h2>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">LKR Currency</span>
                  </div>
                  
                  {/* Earnings Stats Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {/* Daily */}
                    <div className="bg-slate-50 hover:bg-slate-100/50 border border-slate-100 rounded-xl p-4 transition-colors">
                      <span className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Today's Revenue</span>
                      <span className="text-2xl font-bold text-slate-900">LKR {dashboardData?.dailyRevenue || 0}</span>
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Daily Income
                      </div>
                    </div>
                    {/* Monthly */}
                    <div className="bg-slate-50 hover:bg-slate-100/50 border border-slate-100 rounded-xl p-4 transition-colors">
                      <span className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Monthly Earnings</span>
                      <span className="text-2xl font-bold text-slate-900">LKR {dashboardData?.monthlyRevenue || 0}</span>
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-[#F97316] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]"></span>
                        This Month
                      </div>
                    </div>
                    {/* Yearly */}
                    <div className="bg-slate-50 hover:bg-slate-100/50 border border-slate-100 rounded-xl p-4 transition-colors">
                      <span className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Total Earnings</span>
                      <span className="text-2xl font-bold text-slate-900">LKR {dashboardData?.revenue || 0}</span>
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-indigo-600 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                        Lifetime Total
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Progress bar */}
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>Performance Target Achievement</span>
                    <span className="font-semibold text-[#F97316]">100% Completed</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-orange-400 to-[#F97316] h-full rounded-full transition-all duration-500" style={{ width: "100%" }}></div>
                  </div>
                </div>
              </div>

              {/* Right Column: Platform Metrics Cards */}
              <div className="grid grid-cols-2 gap-4">
                {/* Gigs */}
                <div 
                  onClick={() => router.push("/seller/gigs")}
                  className="bg-white rounded-2xl border border-slate-100 shadow-md p-5 hover:border-orange-200 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <div className="bg-orange-50 p-2.5 rounded-xl text-orange-600 group-hover:bg-orange-100 transition-colors">
                      <FiBriefcase className="w-5 h-5" />
                    </div>
                    <FiArrowRight className="text-slate-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all w-4 h-4" />
                  </div>
                  <div className="mt-4">
                    <span className="block text-sm font-semibold text-slate-400">Total Gigs</span>
                    <span className="text-3xl font-extrabold text-slate-800 mt-1 block">{dashboardData?.gigs || 0}</span>
                  </div>
                </div>

                {/* Orders */}
                <div 
                  onClick={() => router.push("/seller/orders")}
                  className="bg-white rounded-2xl border border-slate-100 shadow-md p-5 hover:border-orange-200 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <div className="bg-orange-50 p-2.5 rounded-xl text-orange-600 group-hover:bg-orange-100 transition-colors">
                      <FiShoppingBag className="w-5 h-5" />
                    </div>
                    <FiArrowRight className="text-slate-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all w-4 h-4" />
                  </div>
                  <div className="mt-4">
                    <span className="block text-sm font-semibold text-slate-400">Total Orders</span>
                    <span className="text-3xl font-extrabold text-slate-800 mt-1 block">{dashboardData?.orders || 0}</span>
                  </div>
                </div>

                {/* Messages */}
                <div 
                  onClick={() => router.push("/seller/unread-messages")}
                  className="bg-white rounded-2xl border border-slate-100 shadow-md p-5 hover:border-orange-200 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <div className="bg-orange-50 p-2.5 rounded-xl text-orange-600 group-hover:bg-orange-100 transition-colors relative">
                      <FiMail className="w-5 h-5" />
                      {dashboardData?.unreadMessages > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-extrabold rounded-full w-5 h-5 flex items-center justify-center border-2 border-white animate-bounce">
                          {dashboardData.unreadMessages}
                        </span>
                      )}
                    </div>
                    <FiArrowRight className="text-slate-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all w-4 h-4" />
                  </div>
                  <div className="mt-4">
                    <span className="block text-sm font-semibold text-slate-400">Unread Messages</span>
                    <span className="text-3xl font-extrabold text-slate-800 mt-1 block">{dashboardData?.unreadMessages || 0}</span>
                  </div>
                </div>

                {/* Views */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="bg-orange-50 p-2.5 rounded-xl text-orange-600">
                      <FiEye className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="block text-sm font-semibold text-slate-400">Profile Views</span>
                    <span className="text-3xl font-extrabold text-slate-800 mt-1 block">{dashboardData?.views || 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Split Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: Orders & Gigs lists */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* Recent Orders Card */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">Recent Orders</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Manage and track your active client jobs</p>
                    </div>
                    <button
                      onClick={() => router.push("/seller/orders")}
                      className="text-xs font-bold text-[#F97316] hover:text-[#EA580C] transition-colors flex items-center gap-1"
                    >
                      View All Orders <FiArrowRight />
                    </button>
                  </div>

                  {orders && orders.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                            <th className="pb-3 pl-2">Order Info</th>
                            <th className="pb-3">Buyer</th>
                            <th className="pb-3 text-right">Price</th>
                            <th className="pb-3 text-center">Status</th>
                            <th className="pb-3 pr-2 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {orders.slice(0, 4).map((order) => (
                            <tr key={order.id} className="hover:bg-slate-50/50 transition-colors group">
                              <td className="py-4 pl-2 font-medium text-slate-900 max-w-[200px] truncate">
                                <span className="block font-semibold text-slate-800 truncate">{order.gig.title}</span>
                                <span className="block text-[10px] text-slate-400 font-medium mt-0.5">ID: #{order.id} | {order.gig.category}</span>
                              </td>
                              <td className="py-4 text-slate-600">
                                <div className="flex items-center gap-2">
                                  <div className="bg-orange-100 text-orange-700 font-bold w-8 h-8 rounded-full flex items-center justify-center text-xs flex-shrink-0 border border-orange-200">
                                    {order.buyer.fullName[0].toUpperCase()}
                                  </div>
                                  <div className="truncate">
                                    <span className="block text-xs font-bold text-slate-700 leading-tight">{order.buyer.fullName}</span>
                                    <span className="block text-[10px] text-slate-400">@{order.buyer.username}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 text-right font-bold text-slate-800">
                                LKR {order.price}
                              </td>
                              <td className="py-4 text-center">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                                  Paid
                                </span>
                              </td>
                              <td className="py-4 pr-2 text-right">
                                <button
                                  onClick={() => router.push(`/seller/orders/messages/${order.id}`)}
                                  className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 hover:bg-[#F97316] hover:border-[#F97316] hover:text-white rounded-lg text-xs font-bold text-slate-600 transition-all active:scale-[0.97]"
                                >
                                  Message
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-12 px-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                      <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                        <FiShoppingBag className="w-6 h-6 text-slate-400" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-700">No Orders Placed Yet</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                        When buyers purchase your services, they will appear here. Try optimizing your gigs or applying to job requests to make sales!
                      </p>
                      <button
                        onClick={() => router.push("/")}
                        className="mt-4 px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg text-xs font-bold transition-colors shadow-sm active:scale-[0.97]"
                      >
                        Browse Job Requests
                      </button>
                    </div>
                  )}
                </div>

                {/* My Gigs Card */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">My Gigs</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Manage and update your service listings</p>
                    </div>
                    <button
                      onClick={() => router.push("/seller/gigs")}
                      className="text-xs font-bold text-[#F97316] hover:text-[#EA580C] transition-colors flex items-center gap-1"
                    >
                      Manage All Gigs <FiArrowRight />
                    </button>
                  </div>

                  {gigs && gigs.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {gigs.slice(0, 4).map((gig) => (
                        <div key={gig.id} className="border border-slate-100 hover:border-orange-100 hover:shadow-md transition-all rounded-xl p-4 flex flex-col justify-between bg-slate-50/20 group">
                          <div>
                            <div className="flex justify-between items-start gap-2 mb-2">
                              <span className="bg-slate-100 text-slate-650 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                {gig.category}
                              </span>
                              <span className="text-[10px] text-slate-400 font-medium">#{gig.id}</span>
                            </div>
                            <h4 className="font-bold text-slate-800 text-sm line-clamp-2 min-h-[40px] group-hover:text-[#F97316] transition-colors">
                              {gig.title}
                            </h4>
                          </div>
                          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                            <div>
                              <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">Starting At</span>
                              <span className="font-extrabold text-slate-800 text-sm">LKR {gig.price}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => router.push(`/gig/${gig.id}`)}
                                className="p-2 text-slate-500 hover:text-orange-500 bg-white border border-slate-200 rounded-lg transition-colors hover:border-orange-200 shadow-sm"
                                title="View Gig Page"
                              >
                                <FiEye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => router.push(`/seller/gigs/${gig.id}`)}
                                className="p-2 text-slate-500 hover:text-orange-500 bg-white border border-slate-200 rounded-lg transition-colors hover:border-orange-200 shadow-sm"
                                title="Edit Gig Details"
                              >
                                <FiEdit className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 px-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                      <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                        <FiBriefcase className="w-6 h-6 text-slate-400" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-700">No Gigs Listed</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
                        You have not listed any services yet. Create a new gig to showcase your skills and start receiving orders.
                      </p>
                      <button
                        onClick={() => router.push("/seller/gigs/create")}
                        className="mt-4 px-4 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg text-xs font-bold transition-colors shadow-sm active:scale-[0.97]"
                      >
                        Create Your First Gig
                      </button>
                    </div>
                  )}
                </div>

              </div>

              {/* Right Column: Gauges & Quick Actions */}
              <div className="space-y-8">
                
                {/* Performance Metrics Card */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6">
                  <h3 className="text-lg font-bold text-slate-800 mb-4">Performance Status</h3>
                  
                  <div className="grid grid-cols-3 gap-2 text-center mb-6 pt-2">
                    {/* Response Rate */}
                    <div className="flex flex-col items-center">
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-slate-100"
                            strokeWidth="3.5"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className="text-orange-500"
                            strokeWidth="3.5"
                            strokeDasharray={`${dashboardData?.responseRate !== undefined ? dashboardData.responseRate : 100}, 100`}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <span className="absolute text-xs font-bold text-slate-800">
                          {dashboardData?.responseRate !== undefined ? `${dashboardData.responseRate}%` : "100%"}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-2.5">Response</span>
                    </div>

                    {/* Order Completion */}
                    <div className="flex flex-col items-center">
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-slate-100"
                            strokeWidth="3.5"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className="text-emerald-500"
                            strokeWidth="3.5"
                            strokeDasharray={`${dashboardData?.completionRate !== undefined ? dashboardData.completionRate : 100}, 100`}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <span className="absolute text-xs font-bold text-slate-800">
                          {dashboardData?.completionRate !== undefined ? `${dashboardData.completionRate}%` : "100%"}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-2.5">Completion</span>
                    </div>

                    {/* On-Time Delivery */}
                    <div className="flex flex-col items-center">
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-slate-100"
                            strokeWidth="3.5"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className="text-indigo-500"
                            strokeWidth="3.5"
                            strokeDasharray={`${dashboardData?.onTimeRate !== undefined ? dashboardData.onTimeRate : 100}, 100`}
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <span className="absolute text-xs font-bold text-slate-800">
                          {dashboardData?.onTimeRate !== undefined ? `${dashboardData.onTimeRate}%` : "100%"}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-2.5">On-Time</span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Seller Rating</span>
                      <div className="flex items-center text-amber-400">
                        {[...Array(5)].map((_, i) => {
                          const ratingValue = i + 1;
                          const currentRating = dashboardData?.rating || 5.0;
                          return (
                            <FiStar
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                ratingValue <= currentRating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-200"
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                    <span className="font-extrabold text-slate-800 text-sm">
                      {dashboardData?.rating !== undefined ? dashboardData.rating.toFixed(1) : "5.0"} ★
                    </span>
                  </div>
                </div>

                {/* Quick Actions Sidebar */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6">
                  <h3 className="text-lg font-bold text-slate-800 mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    
                    <button
                      onClick={() => router.push("/seller/gigs/create")}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-orange-100 hover:bg-orange-50/10 transition-all text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-orange-400 to-amber-500 rounded-lg text-white group-hover:scale-105 transition-transform">
                          <FiBriefcase className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="block font-bold text-slate-700 text-sm leading-tight">Create a Gig</span>
                          <span className="block text-[10px] text-slate-400 mt-0.5">Offer a new service</span>
                        </div>
                      </div>
                      <FiArrowRight className="text-slate-300 group-hover:text-[#F97316] group-hover:translate-x-0.5 transition-all" />
                    </button>

                    <button
                      onClick={() => router.push("/seller/portfolio")}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-violet-100 hover:bg-violet-50/10 transition-all text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-violet-400 to-indigo-500 rounded-lg text-white group-hover:scale-105 transition-transform">
                          <FiFolder className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="block font-bold text-slate-700 text-sm leading-tight">Manage Portfolio</span>
                          <span className="block text-[10px] text-slate-400 mt-0.5">Add or update work samples</span>
                        </div>
                      </div>
                      <FiArrowRight className="text-slate-300 group-hover:text-violet-500 group-hover:translate-x-0.5 transition-all" />
                    </button>

                    <button
                      onClick={() => router.push("/seller/freelancer-profile")}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-pink-100 hover:bg-pink-50/10 transition-all text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-pink-400 to-rose-500 rounded-lg text-white group-hover:scale-105 transition-transform">
                          <FiUser className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="block font-bold text-slate-700 text-sm leading-tight">Edit Profile Info</span>
                          <span className="block text-[10px] text-slate-400 mt-0.5">Update professional details</span>
                        </div>
                      </div>
                      <FiArrowRight className="text-slate-300 group-hover:text-pink-500 group-hover:translate-x-0.5 transition-all" />
                    </button>

                    <button
                      onClick={() => router.push("/")}
                      className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-emerald-100 hover:bg-emerald-50/10 transition-all text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-lg text-white group-hover:scale-105 transition-transform">
                          <FiShoppingBag className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="block font-bold text-slate-700 text-sm leading-tight">Browse Requests</span>
                          <span className="block text-[10px] text-slate-400 mt-0.5">Apply to job requests</span>
                        </div>
                      </div>
                      <FiArrowRight className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" />
                    </button>
                    
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}
    </>
  );
}

export default Index;
