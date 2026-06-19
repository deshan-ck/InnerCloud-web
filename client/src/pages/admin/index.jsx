import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import { useCookies } from "react-cookie";
import { useStateProvider } from "../../context/StateContext";
import { reducerCases } from "../../context/constants";
import { HOST, LOGIN_ROUTE, GET_USER_INFO, IMAGES_URL } from "../../utils/constants";
import { FiSearch, FiX } from "react-icons/fi";

export default function AdminPortal() {
  const [cookies, setCookie, removeCookie] = useCookies(["jwt"]);
  const router = useRouter();
  const [{ userInfo }, dispatch] = useStateProvider();

  // Auth & General States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [authLoading, setAuthLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Tab State
  const [activeTab, setActiveTab] = useState("overview");

  // Dashboard Data States
  const [stats, setStats] = useState(null);
  
  // Users Tab States
  const [users, setUsers] = useState([]);
  const [usersSearch, setUsersSearch] = useState("");
  const [usersRoleFilter, setUsersRoleFilter] = useState("");
  const [usersStatusFilter, setUsersStatusFilter] = useState("");
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);

  // Portfolios Tab States
  const [pendingPortfolios, setPendingPortfolios] = useState([]);
  const [selectedPortfolio, setSelectedPortfolio] = useState(null);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [rejectionPortfolioId, setRejectionPortfolioId] = useState(null);
  const [rejectionReasonText, setRejectionReasonText] = useState("");

  // Verifications Tab States
  const [pendingVerifications, setPendingVerifications] = useState([]);
  const [selectedVerification, setSelectedVerification] = useState(null);
  const [showVerificationRejectModal, setShowVerificationRejectModal] = useState(false);
  const [rejectionVerificationId, setRejectionVerificationId] = useState(null);
  const [rejectionVerificationReason, setRejectionVerificationReason] = useState("");

  // Disputes Tab States
  const [disputes, setDisputes] = useState([]);
  const [disputesFilter, setDisputesFilter] = useState("");
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [disputeResponses, setDisputeResponses] = useState([]);
  const [disputeResolutionText, setDisputeResolutionText] = useState("");
  const [disputeMessages, setDisputeMessages] = useState([]);
  const [resolutionAction, setResolutionAction] = useState("NO_FINANCIAL_ACTION");
  const [penaltyType, setPenaltyType] = useState("NONE");
  const [penaltyTarget, setPenaltyTarget] = useState("SELLER");
  const [reductionPercentage, setReductionPercentage] = useState(20);
  const [suspensionReason, setSuspensionReason] = useState("");

  // Orders Tab States
  const [orders, setOrders] = useState([]);
  const [ordersSearch, setOrdersSearch] = useState("");
  const [ordersStatusFilter, setOrdersStatusFilter] = useState("");
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersTotalPages, setOrdersTotalPages] = useState(1);
  const [ordersStats, setOrdersStats] = useState(null);

  // Earnings Tab States
  const [earningsData, setEarningsData] = useState(null);

  // Check auth on mount or when userInfo changes
  useEffect(() => {
    const checkAuth = async () => {
      setAuthLoading(true);
      if (cookies.jwt) {
        // If cookies exist but context userInfo is missing, let _app.jsx fetch it,
        // or fetch it directly here to ensure page load works in isolation too.
        if (!userInfo) {
          try {
            const { data } = await axios.post(
              GET_USER_INFO,
              {},
              { withCredentials: true }
            );
            if (data.user) {
              dispatch({
                type: reducerCases.SET_USER,
                userInfo: data.user,
              });
            }
          } catch (error) {
            console.error("Auth check failed:", error);
          }
        }
      }
      setAuthLoading(false);
    };
    checkAuth();
  }, [cookies.jwt]);

  // Load Dashboard Data once authenticated as ADMIN
  useEffect(() => {
    if (userInfo && userInfo.role === "ADMIN") {
      fetchDashboardData();
    }
  }, [
    userInfo,
    activeTab,
    usersPage,
    usersSearch,
    usersRoleFilter,
    usersStatusFilter,
    disputesFilter,
    ordersPage,
    ordersSearch,
    ordersStatusFilter,
  ]);

  const fetchDashboardData = async () => {
    try {
      if (activeTab === "overview") {
        const statsRes = await axios.get(`${HOST}/api/admin/stats`, {
          withCredentials: true,
        });
        setStats(statsRes.data.stats);

        // Fetch counts for portfolios, disputes, and verifications to show detailed counts in overview
        const [portfoliosRes, disputesRes, verificationsRes] = await Promise.all([
          axios.get(`${HOST}/api/portfolio/admin/all?status=PENDING`, {
            withCredentials: true,
          }),
          axios.get(`${HOST}/api/disputes/all`, {
            withCredentials: true,
          }),
          axios.get(`${HOST}/api/admin/pending-verifications`, {
            withCredentials: true,
          }),
        ]);
        setStats((prev) => ({
          ...prev,
          pendingPortfolios: portfoliosRes.data.portfolioItems?.length || 0,
          openDisputes: disputesRes.data.disputes?.filter((d) => d.status === "OPEN" || d.status === "UNDER_REVIEW").length || 0,
          pendingVerifications: verificationsRes.data.pendingVerifications?.length || 0,
        }));
      }

      if (activeTab === "users") {
        const usersRes = await axios.get(
          `${HOST}/api/admin/users?page=${usersPage}&pageSize=10&search=${usersSearch}&role=${usersRoleFilter}&status=${usersStatusFilter}`,
          { withCredentials: true }
        );
        setUsers(usersRes.data.users);
        setUsersTotalPages(usersRes.data.pagination.totalPages);
      }

      if (activeTab === "portfolios") {
        const portfoliosRes = await axios.get(`${HOST}/api/portfolio/admin/all?status=PENDING`, {
          withCredentials: true,
        });
        setPendingPortfolios(portfoliosRes.data.portfolioItems || []);
      }

      if (activeTab === "verifications") {
        const verificationsRes = await axios.get(`${HOST}/api/admin/pending-verifications`, {
          withCredentials: true,
        });
        setPendingVerifications(verificationsRes.data.pendingVerifications || []);
      }

      if (activeTab === "disputes") {
        const disputesRes = await axios.get(
          `${HOST}/api/disputes/all${disputesFilter ? `?status=${disputesFilter}` : ""}`,
          { withCredentials: true }
        );
        setDisputes(disputesRes.data.disputes || []);
      }

      if (activeTab === "orders") {
        const ordersRes = await axios.get(
          `${HOST}/api/admin/orders?page=${ordersPage}&pageSize=10&search=${ordersSearch}&status=${ordersStatusFilter}`,
          { withCredentials: true }
        );
        setOrders(ordersRes.data.orders || []);
        setOrdersTotalPages(ordersRes.data.pagination.totalPages || 1);
        setOrdersStats(ordersRes.data.stats || null);
      }

      if (activeTab === "earnings") {
        const earningsRes = await axios.get(
          `${HOST}/api/admin/earnings`,
          { withCredentials: true }
        );
        setEarningsData(earningsRes.data || null);
      }
    } catch (error) {
      console.error("Error fetching admin data:", error);
    }
  };

  // Login handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    console.log("handleLoginSubmit called with email:", email);
    if (!email || !password) {
      setLoginError("Please enter both email and password.");
      return;
    }
    setLoginError("");
    setActionLoading(true);

    try {
      console.log("Sending POST request to:", LOGIN_ROUTE);
      const { data } = await axios.post(
        LOGIN_ROUTE,
        { email, password },
        { withCredentials: true }
      );
      console.log("POST response received:", data);

      if (data.user) {
        console.log("User data found, dispatching SET_USER");
        dispatch({
          type: reducerCases.SET_USER,
          userInfo: data.user,
        });

        if (data.user.role !== "ADMIN") {
          console.log("User is not an admin. Role:", data.user.role);
          setLoginError("Access denied. Admin credentials required.");
          // Clear credentials
          await axios.post(`${HOST}/api/auth/logout`, {}, { withCredentials: true });
          removeCookie("jwt");
          dispatch({ type: reducerCases.SET_USER, userInfo: undefined });
        } else {
          console.log("Admin login successful. Setting active tab to overview");
          setActiveTab("overview");
        }
      } else {
        console.warn("No user object returned in response data");
      }
    } catch (error) {
      console.error("Login failed with error:", error);
      setLoginError(error.response?.data?.error || "Invalid credentials. Please try again.");
    } finally {
      console.log("Login flow finished");
      setActionLoading(false);
    }
  };

  // Logout handler
  const handleLogout = () => {
    router.push("/logout");
  };

  // User Actions
  const handleSuspendUser = async (userId) => {
    const reason = prompt("Enter suspension reason:");
    if (!reason) return;

    try {
      setActionLoading(true);
      await axios.post(
        `${HOST}/api/admin/users/${userId}/suspend`,
        { reason },
        { withCredentials: true }
      );
      alert("User suspended successfully");
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to suspend user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReactivateUser = async (userId) => {
    try {
      setActionLoading(true);
      await axios.post(
        `${HOST}/api/admin/users/${userId}/reactivate`,
        {},
        { withCredentials: true }
      );
      alert("User reactivated successfully");
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to reactivate user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    if (!confirm(`Are you sure you want to change this user's role to ${newRole}?`)) {
      return;
    }

    try {
      setActionLoading(true);
      await axios.post(
        `${HOST}/api/admin/users/${userId}/change-role`,
        { newRole },
        { withCredentials: true }
      );
      alert("User role updated successfully");
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to update role");
    } finally {
      setActionLoading(false);
    }
  };

  // Portfolio Actions
  const handleApprovePortfolio = async (id) => {
    if (!confirm("Are you sure you want to approve this portfolio item?")) return;

    try {
      setActionLoading(true);
      await axios.put(
        `${HOST}/api/portfolio/${id}/verify`,
        { status: "VERIFIED" },
        { withCredentials: true }
      );
      alert("Portfolio item approved successfully!");
      setSelectedPortfolio(null);
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to approve portfolio");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectPortfolioSubmit = async (e) => {
    e.preventDefault();
    if (!rejectionReasonText.trim()) {
      alert("Rejection reason is required.");
      return;
    }

    try {
      setActionLoading(true);
      await axios.put(
        `${HOST}/api/portfolio/${rejectionPortfolioId}/verify`,
        { status: "REJECTED", rejectionReason: rejectionReasonText },
        { withCredentials: true }
      );
      alert("Portfolio item rejected successfully.");
      setShowRejectionModal(false);
      setRejectionReasonText("");
      setRejectionPortfolioId(null);
      setSelectedPortfolio(null);
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to reject portfolio");
    } finally {
      setActionLoading(false);
    }
  };

  // Seller Verification Actions
  const handleResolveVerification = async (userId, action, reason) => {
    if (action === "VERIFY" && !confirm("Are you sure you want to verify and approve this Sri Lankan freelancer account?")) return;

    try {
      setActionLoading(true);
      await axios.post(
        `${HOST}/api/admin/verifications/${userId}/resolve`,
        { action, reason },
        { withCredentials: true }
      );
      
      alert(`Seller verification resolved successfully.`);
      
      // Reset selected/modal states
      setShowVerificationRejectModal(false);
      setRejectionVerificationReason("");
      setRejectionVerificationId(null);
      setSelectedVerification(null);
      
      // Refresh data
      fetchDashboardData();
    } catch (err) {
      console.error("Resolve verification error:", err);
      alert(err.response?.data?.error || "Failed to resolve verification.");
    } finally {
      setActionLoading(false);
    }
  };

  // Dispute Actions
  const handleViewDispute = async (dispute) => {
    setDisputeResolutionText("");
    try {
      setActionLoading(true);
      // Fetch full dispute details including workspace messages
      const detailsRes = await axios.get(
        `${HOST}/api/disputes/${dispute.id}`,
        { withCredentials: true }
      );
      setSelectedDispute(detailsRes.data.dispute);
      setDisputeMessages(detailsRes.data.messages || []);

      // Fetch statement responses
      const response = await axios.get(
        `${HOST}/api/disputes/${dispute.id}/responses`,
        { withCredentials: true }
      );
      setDisputeResponses(response.data.responses || []);
    } catch (error) {
      console.error("Error fetching dispute details:", error);
      setSelectedDispute(dispute);
      setDisputeMessages([]);
      setDisputeResponses([]);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolveDispute = async (e) => {
    e.preventDefault();
    if (!disputeResolutionText.trim()) {
      alert("Resolution details are required.");
      return;
    }

    try {
      setActionLoading(true);
      await axios.post(
        `${HOST}/api/disputes/${selectedDispute.id}/resolve`,
        { 
          resolution: disputeResolutionText,
          resolutionAction,
          penaltyType,
          penaltyTarget,
          reductionPercentage: parseFloat(reductionPercentage),
          suspensionReason
        },
        { withCredentials: true }
      );
      alert("Dispute resolved successfully!");
      setDisputeResolutionText("");
      setResolutionAction("NO_FINANCIAL_ACTION");
      setPenaltyType("NONE");
      setPenaltyTarget("SELLER");
      setReductionPercentage(20);
      setSuspensionReason("");
      setSelectedDispute(null);
      setDisputeMessages([]);
      setDisputeResponses([]);
      fetchDashboardData();
    } catch (error) {
      alert(error.response?.data?.error || "Failed to resolve dispute");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateDisputeStatus = async (disputeId, newStatus) => {
    try {
      setActionLoading(true);
      await axios.patch(
        `${HOST}/api/disputes/${disputeId}/status`,
        { status: newStatus },
        { withCredentials: true }
      );
      alert(`Dispute status updated to ${newStatus}`);
      fetchDashboardData();
      if (selectedDispute && selectedDispute.id === disputeId) {
        setSelectedDispute((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      alert(error.response?.data?.error || "Failed to update dispute status");
    } finally {
      setActionLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          <p className="text-gray-400 text-sm font-medium">Verifying Session...</p>
        </div>
      </div>
    );
  }

  // LOGIN SCREEN (if not authenticated or not ADMIN)
  if (!userInfo || userInfo.role !== "ADMIN") {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-black px-4 relative overflow-hidden">
        {/* Abstract shapes for background visual premium look */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"></div>

        <div className="relative z-10 w-full max-w-md">
          {/* Brand header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="text-3xl font-black tracking-tight text-white">
                Inner<span className="text-orange-500">Cloud</span>
              </span>
              <span className="px-2 py-0.5 text-xs font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded">
                ADMIN
              </span>
            </div>
            <p className="text-gray-400 text-sm">Secure administrative gate access</p>
          </div>

          {/* Login Card */}
          <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl shadow-2xl p-8">
            <h2 className="text-xl font-bold text-white mb-6">Sign In to Dashboard</h2>

            {loginError && (
              <div className="mb-4 p-3 bg-red-950/50 border border-red-500/30 rounded-lg text-red-300 text-xs">
                {loginError}
              </div>
            )}

            {userInfo && userInfo.role !== "ADMIN" && (
              <div className="mb-4 p-3 bg-yellow-950/40 border border-yellow-500/30 rounded-lg text-yellow-300 text-xs">
                Logged in as <span className="font-semibold">{userInfo.email}</span> (Non-Admin). Please authenticate with an administrator credentials.
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Admin Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@innercloud.com"
                  className="w-full bg-white/5 border border-white/10 focus:border-orange-500/80 rounded-lg py-2.5 px-3.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Secret Credentials Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-white/5 border border-white/10 focus:border-orange-500/80 rounded-lg py-2.5 px-3.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full mt-6 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-2.5 px-4 rounded-lg shadow-lg hover:shadow-orange-500/10 transition-all duration-200 text-sm flex items-center justify-center gap-2"
              >
                {actionLoading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white border-t-transparent animate-spin rounded-full"></div>
                    Authenticating...
                  </>
                ) : (
                  "Access Secure Console"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ADMIN DASHBOARD VIEW
  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans">
      
      {/* HEADER SECTION */}
      <header className="bg-[#0e1422] border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <span className="text-2xl font-black tracking-tight">
            Inner<span className="text-orange-500">Cloud</span>
          </span>
          <span className="px-2 py-0.5 text-2xs font-extrabold bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded">
            ADMIN CONSOLE
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-200">{userInfo.fullName}</p>
            <p className="text-3xs text-orange-400 font-bold uppercase tracking-wider">Super Administrator</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold rounded-lg text-slate-300 transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </header>

      {/* DASHBOARD CORE LAYOUT */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        
        {/* TAB NAVIGATION */}
        <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-1.5 flex flex-wrap gap-1 shadow-md">
          <button
            onClick={() => { setActiveTab("overview"); setSelectedDispute(null); setSelectedPortfolio(null); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "overview"
                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10"
                : "text-slate-400 hover:text-white hover:bg-slate-800/50"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
            </svg>
            Overview
          </button>
          
          <button
            onClick={() => { setActiveTab("users"); setUsersPage(1); setSelectedDispute(null); setSelectedPortfolio(null); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "users"
                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10"
                : "text-slate-400 hover:text-white hover:bg-slate-800/50"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            Users Moderation
          </button>
          
          <button
            onClick={() => { setActiveTab("portfolios"); setSelectedDispute(null); setSelectedPortfolio(null); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "portfolios"
                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10"
                : "text-slate-400 hover:text-white hover:bg-slate-800/50"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Portfolios
            {pendingPortfolios.length > 0 && (
              <span className="bg-red-500 text-white text-3xs font-extrabold px-1.5 py-0.5 rounded-full animate-pulse ml-1">
                {pendingPortfolios.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab("verifications"); setSelectedDispute(null); setSelectedPortfolio(null); setSelectedVerification(null); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "verifications"
                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10"
                : "text-slate-400 hover:text-white hover:bg-slate-800/50"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            Seller Verifications
            {pendingVerifications.length > 0 && (
              <span className="bg-red-500 text-white text-3xs font-extrabold px-1.5 py-0.5 rounded-full animate-pulse ml-1">
                {pendingVerifications.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab("disputes"); setSelectedDispute(null); setSelectedPortfolio(null); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "disputes"
                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10"
                : "text-slate-400 hover:text-white hover:bg-slate-800/50"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Disputes
            {disputes.filter((d) => d.status === "OPEN" || d.status === "UNDER_REVIEW").length > 0 && (
              <span className="bg-orange-600 text-white text-3xs font-extrabold px-1.5 py-0.5 rounded-full ml-1">
                {disputes.filter((d) => d.status === "OPEN" || d.status === "UNDER_REVIEW").length}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab("orders"); setOrdersPage(1); setSelectedDispute(null); setSelectedPortfolio(null); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "orders"
                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10"
                : "text-slate-400 hover:text-white hover:bg-slate-800/50"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            Order Management
          </button>

          <button
            onClick={() => { setActiveTab("earnings"); setSelectedDispute(null); setSelectedPortfolio(null); }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "earnings"
                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/10"
                : "text-slate-400 hover:text-white hover:bg-slate-800/50"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Earnings
          </button>
        </div>

        {/* ============================================================== */}
        {/* OVERVIEW TAB */}
        {/* ============================================================== */}
        {activeTab === "overview" && stats && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold tracking-tight">System Statistics</h2>
            
            {/* Stats grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 text-blue-400 rounded-lg">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Users</p>
                  <p className="text-2xl font-bold text-white mt-1">{stats.totalUsers}</p>
                </div>
              </div>

              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-green-500/10 text-green-400 rounded-lg">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Active Users</p>
                  <p className="text-2xl font-bold text-white mt-1">{stats.activeUsers}</p>
                </div>
              </div>

              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-red-500/10 text-red-400 rounded-lg">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                </div>
                <div>
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Suspended Users</p>
                  <p className="text-2xl font-bold text-white mt-1">{stats.suspendedUsers}</p>
                </div>
              </div>

              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-purple-500/10 text-purple-400 rounded-lg">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Recent (30d)</p>
                  <p className="text-2xl font-bold text-white mt-1">{stats.recentRegistrations}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 shadow-sm">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Role Breakdown</p>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Buyers</span>
                    <span className="font-bold text-white">{stats.totalBuyers}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Freelancers</span>
                    <span className="font-bold text-white">{stats.totalFreelancers}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Admins</span>
                    <span className="font-bold text-white">{stats.totalAdmins}</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Pending Portfolios</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.pendingPortfolios}</p>
                </div>
                <button
                  onClick={() => setActiveTab("portfolios")}
                  className="mt-4 w-full bg-slate-800 hover:bg-slate-700 text-xs py-2 rounded text-slate-300 font-semibold"
                >
                  Manage Portfolio Queue →
                </button>
              </div>

              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Active Disputes</p>
                  <p className="text-3xl font-bold text-white mt-2">{stats.openDisputes}</p>
                </div>
                <button
                  onClick={() => setActiveTab("disputes")}
                  className="mt-4 w-full bg-slate-800 hover:bg-slate-700 text-xs py-2 rounded text-slate-300 font-semibold"
                >
                  Resolve Order Disputes →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* USERS MODERATION TAB */}
        {/* ============================================================== */}
        {activeTab === "users" && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h2 className="text-xl font-bold tracking-tight">User Accounts Moderation</h2>
              {/* Optional: Add a results status text here if wanted */}
            </div>

            {/* Search & Filters Controls Container */}
            <div className="bg-[#0e1422]/60 border border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm backdrop-blur-sm">
              <div className="relative w-full md:w-80">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <FiSearch className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Search by name, username, email..."
                  value={usersSearch}
                  onChange={(e) => { setUsersSearch(e.target.value); setUsersPage(1); }}
                  className="w-full bg-[#090d16] border border-slate-800 focus:border-orange-500/80 text-white rounded-xl pl-9 pr-8 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10 transition-all placeholder-slate-500 font-medium"
                />
                {usersSearch && (
                  <button
                    onClick={() => { setUsersSearch(""); setUsersPage(1); }}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto md:justify-end">
                <div className="flex items-center gap-2 bg-[#090d16] border border-slate-800 rounded-xl px-3 py-2 shrink-0">
                  <span className="text-3xs font-extrabold uppercase text-slate-500 tracking-wider">Role</span>
                  <select
                    value={usersRoleFilter}
                    onChange={(e) => { setUsersRoleFilter(e.target.value); setUsersPage(1); }}
                    className="bg-transparent text-slate-300 text-xs focus:outline-none cursor-pointer font-semibold pr-1"
                  >
                    <option value="" className="bg-[#0e1422]">All Roles</option>
                    <option value="BUYER" className="bg-[#0e1422]">Buyer</option>
                    <option value="FREELANCER" className="bg-[#0e1422]">Freelancer</option>
                    <option value="ADMIN" className="bg-[#0e1422]">Admin</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 bg-[#090d16] border border-slate-800 rounded-xl px-3 py-2 shrink-0">
                  <span className="text-3xs font-extrabold uppercase text-slate-500 tracking-wider">Status</span>
                  <select
                    value={usersStatusFilter}
                    onChange={(e) => { setUsersStatusFilter(e.target.value); setUsersPage(1); }}
                    className="bg-transparent text-slate-300 text-xs focus:outline-none cursor-pointer font-semibold pr-1"
                  >
                    <option value="" className="bg-[#0e1422]">All Statuses</option>
                    <option value="ACTIVE" className="bg-[#0e1422]">Active</option>
                    <option value="SUSPENDED" className="bg-[#0e1422]">Suspended</option>
                  </select>
                </div>

                {(usersSearch || usersRoleFilter || usersStatusFilter) && (
                  <button
                    onClick={() => {
                      setUsersSearch("");
                      setUsersRoleFilter("");
                      setUsersStatusFilter("");
                      setUsersPage(1);
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-orange-400 hover:text-orange-300 bg-orange-500/5 hover:bg-orange-500/10 border border-orange-500/10 hover:border-orange-500/30 rounded-xl transition-all active:scale-95 whitespace-nowrap"
                  >
                    <FiX className="w-3.5 h-3.5" /> Clear Filters
                  </button>
                )}
              </div>
            </div>

            {/* Users Table */}
            <div className="bg-[#0e1422] border border-slate-800 rounded-xl overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 text-2xs uppercase tracking-wider font-semibold">
                      <th className="px-6 py-4">User Details</th>
                      <th className="px-6 py-4">Current Role</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Date Joined</th>
                      <th className="px-6 py-4 text-right">Moderation Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-xs">
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-8 text-center text-slate-500 font-medium">
                          No users matching search filters found.
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr key={user.id} className="hover:bg-slate-800/20 transition-all">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-full bg-slate-700 overflow-hidden flex items-center justify-center text-slate-300 font-bold border border-slate-600">
                                {user.profileImage ? (
                                  <img
                                    src={user.profileImage.startsWith("http") ? user.profileImage : `${HOST}/${user.profileImage}`}
                                    alt={user.fullName}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  (user.fullName || user.email).charAt(0).toUpperCase()
                                )}
                              </div>
                              <div>
                                <p className="font-semibold text-white">{user.fullName || "Unnamed User"}</p>
                                <p className="text-3xs text-slate-400 font-mono mt-0.5">{user.email}</p>
                                {user.isOrganization && (
                                  <span className="inline-block mt-1 text-3xs font-semibold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-1 py-0.5 rounded">
                                    Org: {user.organizationName}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {user.role === "ADMIN" ? (
                              <span className="px-2 py-0.5 text-3xs font-semibold rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                                {user.role}
                              </span>
                            ) : (
                              <select
                                value={user.role}
                                onChange={(e) => handleChangeRole(user.id, e.target.value)}
                                className="bg-slate-800 border border-slate-700 text-slate-300 text-2xs px-2 py-1 rounded focus:outline-none"
                              >
                                <option value="BUYER">BUYER</option>
                                <option value="FREELANCER">FREELANCER</option>
                                <option value="ADMIN">ADMIN</option>
                              </select>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-2 py-0.5 text-3xs font-semibold rounded ${
                                user.accountStatus === "ACTIVE"
                                  ? "bg-green-500/10 text-green-400 border border-green-500/20"
                                  : "bg-red-500/10 text-red-400 border border-red-500/20"
                              }`}
                            >
                              {user.accountStatus}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-400 text-2xs">
                            {new Date(user.createdAt).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {user.role !== "ADMIN" && (
                              <div className="flex justify-end gap-2">
                                {user.accountStatus === "ACTIVE" ? (
                                  <button
                                    onClick={() => handleSuspendUser(user.id)}
                                    className="bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all text-red-400 font-semibold px-2.5 py-1 text-2xs rounded-lg"
                                  >
                                    Suspend
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleReactivateUser(user.id)}
                                    className="bg-green-500/10 border border-green-500/20 hover:bg-green-500 hover:text-white transition-all text-green-400 font-semibold px-2.5 py-1 text-2xs rounded-lg"
                                  >
                                    Reactivate
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination controls */}
            {usersTotalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <span className="text-slate-400 text-2xs">
                  Page {usersPage} of {usersTotalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={usersPage <= 1}
                    onClick={() => setUsersPage((p) => p - 1)}
                    className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 font-bold px-3 py-1 text-2xs rounded"
                  >
                    Previous
                  </button>
                  <button
                    disabled={usersPage >= usersTotalPages}
                    onClick={() => setUsersPage((p) => p + 1)}
                    className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 font-bold px-3 py-1 text-2xs rounded"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* PORTFOLIOS QUEUE TAB */}
        {/* ============================================================== */}
        {activeTab === "portfolios" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* List column */}
            <div className="lg:col-span-1 space-y-4">
              <h2 className="text-xl font-bold tracking-tight">Portfolio Queue</h2>
              <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
                {pendingPortfolios.length === 0 ? (
                  <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-6 text-center text-slate-500 text-xs font-semibold">
                    No portfolios awaiting verification!
                  </div>
                ) : (
                  pendingPortfolios.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedPortfolio(item)}
                      className={`bg-[#0e1422] border rounded-xl p-4 cursor-pointer transition-all hover:bg-slate-800/40 text-left ${
                        selectedPortfolio && selectedPortfolio.id === item.id
                          ? "border-orange-500"
                          : "border-slate-800"
                      }`}
                    >
                      <h3 className="font-semibold text-white text-xs truncate">{item.title}</h3>
                      <p className="text-3xs text-slate-400 mt-1 truncate">{item.category}</p>
                      
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-800">
                        <div className="h-6 w-6 rounded-full bg-slate-700 overflow-hidden flex items-center justify-center text-3xs font-bold text-slate-300 border border-slate-600">
                          {item.freelancer?.profileImage ? (
                            <img
                              src={item.freelancer.profileImage.startsWith("http") ? item.freelancer.profileImage : `${HOST}/${item.freelancer.profileImage}`}
                              alt={item.freelancer.fullName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            (item.freelancer?.fullName || "").charAt(0).toUpperCase()
                          )}
                        </div>
                        <span className="text-2xs text-slate-300 truncate font-semibold">
                          {item.freelancer?.fullName}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Details panel */}
            <div className="lg:col-span-2 space-y-4 text-left">
              {selectedPortfolio ? (
                <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-6 space-y-6">
                  <div>
                    <span className="px-2.5 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/20 text-3xs font-extrabold rounded uppercase tracking-wider">
                      Verification Request ID #{selectedPortfolio.id}
                    </span>
                    <h2 className="text-2xl font-bold text-white mt-3">{selectedPortfolio.title}</h2>
                    <p className="text-slate-400 text-xs mt-1 font-semibold">{selectedPortfolio.category}</p>
                  </div>

                  <div>
                    <h3 className="text-2xs uppercase tracking-wider font-bold text-slate-400 mb-2">Description</h3>
                    <p className="text-slate-300 text-xs leading-relaxed whitespace-pre-wrap">{selectedPortfolio.description}</p>
                  </div>

                  {/* Project metadata */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-400 text-2xs block">Client Name</span>
                      <span className="font-semibold text-white mt-1 block">{selectedPortfolio.clientName || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-2xs block">Project URL</span>
                      {selectedPortfolio.projectUrl ? (
                        <a
                          href={selectedPortfolio.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-orange-400 hover:text-orange-300 font-semibold mt-1 block hover:underline"
                        >
                          {selectedPortfolio.projectUrl}
                        </a>
                      ) : (
                        <span className="text-slate-500 mt-1 block">N/A</span>
                      )}
                    </div>
                  </div>

                  {/* Skills/Tags */}
                  {selectedPortfolio.tags && selectedPortfolio.tags.length > 0 && (
                    <div>
                      <h3 className="text-2xs uppercase tracking-wider font-bold text-slate-400 mb-2">Skills & Tools Used</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedPortfolio.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="bg-slate-800 text-slate-300 text-3xs font-medium px-2 py-0.5 rounded border border-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Media attachments */}
                  {((selectedPortfolio.images && selectedPortfolio.images.length > 0) ||
                    (selectedPortfolio.files && selectedPortfolio.files.length > 0) ||
                    (selectedPortfolio.videos && selectedPortfolio.videos.length > 0)) && (
                    <div className="space-y-4 pt-4 border-t border-slate-800">
                      <h3 className="text-2xs uppercase tracking-wider font-bold text-slate-400">Attached Media & Files</h3>
                      
                      {/* Image attachments preview */}
                      {selectedPortfolio.images && selectedPortfolio.images.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {selectedPortfolio.images.map((imagePath, idx) => (
                            <div key={idx} className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-900 group">
                              <img
                                src={imagePath.startsWith("http") ? imagePath : `${HOST}/${imagePath}`}
                                alt="Portfolio Item Screenshot"
                                className="h-32 w-full object-cover group-hover:scale-105 transition-all duration-200"
                              />
                              <a
                                href={imagePath.startsWith("http") ? imagePath : `${HOST}/${imagePath}`}
                                target="_blank"
                                rel="noreferrer"
                                className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all text-3xs font-bold text-white uppercase"
                              >
                                View Full Image
                              </a>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* File attachments */}
                      {selectedPortfolio.files && selectedPortfolio.files.length > 0 && (
                        <div className="space-y-2">
                          {selectedPortfolio.files.map((filePath, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-850 border border-slate-800 rounded-lg text-xs">
                              <span className="truncate text-slate-300 max-w-[80%] font-mono">{filePath.split("/").pop()}</span>
                              <a
                                href={filePath.startsWith("http") ? filePath : `${HOST}/${filePath}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-orange-400 hover:text-orange-300 font-semibold hover:underline"
                              >
                                Download File
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Submission verification buttons */}
                  <div className="flex gap-3 pt-6 border-t border-slate-800">
                    <button
                      onClick={() => handleApprovePortfolio(selectedPortfolio.id)}
                      disabled={actionLoading}
                      className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold py-2.5 px-4 rounded-lg shadow-lg hover:shadow-green-500/10 text-xs transition-all text-center"
                    >
                      Approve & Verify
                    </button>
                    <button
                      onClick={() => {
                        setRejectionPortfolioId(selectedPortfolio.id);
                        setShowRejectionModal(true);
                      }}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-4 rounded-lg shadow-lg hover:shadow-red-500/10 text-xs transition-all text-center"
                    >
                      Reject Submission
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center bg-[#0e1422] border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-xs font-semibold">
                  Select a portfolio request from the queue to view full submission and moderate.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* SELLER VERIFICATIONS TAB */}
        {/* ============================================================== */}
        {activeTab === "verifications" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* List column */}
            <div className="lg:col-span-1 space-y-4">
              <h2 className="text-xl font-bold tracking-tight text-left">Verification Queue</h2>
              <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
                {pendingVerifications.length === 0 ? (
                  <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-6 text-center text-slate-500 text-xs font-semibold">
                    No pending verifications!
                  </div>
                ) : (
                  pendingVerifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedVerification(item)}
                      className={`bg-[#0e1422] border rounded-xl p-4 cursor-pointer transition-all hover:bg-slate-800/40 text-left ${
                        selectedVerification && selectedVerification.id === item.id
                          ? "border-orange-500"
                          : "border-slate-800"
                      }`}
                    >
                      <h3 className="font-semibold text-white text-xs truncate">
                        {item.user?.fullName || item.user?.username}
                      </h3>
                      <p className="text-3xs text-slate-400 mt-1 truncate">{item.title || "No Title Set"}</p>
                      
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800">
                        <span className="text-3xs font-black uppercase text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                          {item.idDocumentType || "DOC"}
                        </span>
                        <span className="text-3xs text-slate-500 font-semibold">
                          {new Date(item.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Details panel */}
            <div className="lg:col-span-2 space-y-4 text-left">
              {selectedVerification ? (
                <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-6 space-y-6">
                  <div>
                    <span className="px-2.5 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/20 text-3xs font-extrabold rounded uppercase tracking-wider">
                      Verification Request ID #{selectedVerification.id}
                    </span>
                    <h2 className="text-2xl font-bold text-white mt-3">
                      {selectedVerification.user?.fullName || selectedVerification.user?.username}
                    </h2>
                    <p className="text-slate-400 text-xs mt-1 font-semibold">@{selectedVerification.user?.username}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-800">
                    <div>
                      <span className="text-3xs uppercase tracking-wider font-bold text-slate-500 block">Title</span>
                      <span className="text-xs font-semibold text-white mt-1 block">
                        {selectedVerification.title || "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-3xs uppercase tracking-wider font-bold text-slate-500 block">Hourly Rate</span>
                      <span className="text-xs font-semibold text-white mt-1 block">
                        LKR {selectedVerification.hourlyRate?.toLocaleString() || "N/A"} / hr
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-2xs uppercase tracking-wider font-bold text-slate-400 mb-2">Bio</h3>
                    <p className="text-slate-300 text-xs leading-relaxed whitespace-pre-wrap">
                      {selectedVerification.bio || "No biography provided."}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-2xs uppercase tracking-wider font-bold text-slate-400 mb-2">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedVerification.skills?.map((skill, index) => (
                        <span key={index} className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-3xs font-medium border border-slate-700">
                          {skill}
                        </span>
                      )) || <span className="text-slate-500 text-xs">No skills set.</span>}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-2xs uppercase tracking-wider font-bold text-slate-400 mb-2">Identity Document ({selectedVerification.idDocumentType})</h3>
                    {selectedVerification.idDocument ? (
                      <div className="mt-2 space-y-3">
                        <a
                          href={`${HOST}/${selectedVerification.idDocument}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg text-xs font-bold text-white transition-all shadow-sm"
                        >
                          <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          Open Document in New Tab
                        </a>
                        
                        {/* Display preview if it's an image */}
                        {/\.(jpg|jpeg|png|gif|webp)$/i.test(selectedVerification.idDocument) && (
                          <div className="border border-slate-850 rounded-xl overflow-hidden max-w-md bg-slate-900 shadow-inner p-2">
                            <img
                              src={`${HOST}/${selectedVerification.idDocument}`}
                              alt="ID Document"
                              className="max-h-[300px] w-auto object-contain mx-auto rounded-lg"
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-xs font-medium">No document uploaded.</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                    <button
                      onClick={() => handleResolveVerification(selectedVerification.userId, "VERIFY")}
                      disabled={actionLoading}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-6 py-3 rounded-lg text-xs transition-all shadow-md flex-1 disabled:opacity-50"
                    >
                      {actionLoading ? "Resolving..." : "Approve & Verify"}
                    </button>
                    <button
                      onClick={() => {
                        setRejectionVerificationId(selectedVerification.userId);
                        setShowVerificationRejectModal(true);
                      }}
                      disabled={actionLoading}
                      className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold px-6 py-3 rounded-lg text-xs transition-all shadow-md flex-1 disabled:opacity-50"
                    >
                      Reject Application
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-full bg-[#0e1422] border border-slate-800 rounded-xl p-12 flex flex-col items-center justify-center text-center text-slate-500">
                  <svg className="w-12 h-12 text-slate-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-sm font-semibold">Select a verification request from the queue to review details</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* DISPUTES MODERATION TAB */}
        {/* ============================================================== */}
        {activeTab === "disputes" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* List column */}
            <div className="lg:col-span-1 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0e1422]/65 border border-slate-800 rounded-2xl p-3 shadow-sm backdrop-blur-sm">
                <h2 className="text-sm font-bold tracking-tight text-white uppercase tracking-wider">Disputes Queue</h2>
                <div className="flex items-center gap-2 bg-[#090d16] border border-slate-800 rounded-xl px-2.5 py-1.5 shrink-0">
                  <span className="text-3xs font-extrabold uppercase text-slate-500 tracking-wider">Status</span>
                  <select
                    value={disputesFilter}
                    onChange={(e) => setDisputesFilter(e.target.value)}
                    className="bg-transparent text-slate-300 text-2xs focus:outline-none cursor-pointer font-bold pr-1"
                  >
                    <option value="" className="bg-[#0e1422]">All Statuses</option>
                    <option value="OPEN" className="bg-[#0e1422]">Open</option>
                    <option value="UNDER_REVIEW" className="bg-[#0e1422]">Under Review</option>
                    <option value="RESOLVED" className="bg-[#0e1422]">Resolved</option>
                    <option value="CLOSED" className="bg-[#0e1422]">Closed</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2">
                {disputes.length === 0 ? (
                  <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-6 text-center text-slate-500 text-xs font-semibold">
                    No disputes filed under selected status!
                  </div>
                ) : (
                  disputes.map((dispute) => (
                    <div
                      key={dispute.id}
                      onClick={() => handleViewDispute(dispute)}
                      className={`bg-[#0e1422] border rounded-xl p-4 cursor-pointer transition-all hover:bg-slate-800/40 text-left ${
                        selectedDispute && selectedDispute.id === dispute.id
                          ? "border-orange-500"
                          : "border-slate-800"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 text-4xs font-bold rounded ${
                            dispute.status === "OPEN"
                              ? "bg-red-500/10 text-red-400 border border-red-500/20"
                              : dispute.status === "UNDER_REVIEW"
                              ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                              : "bg-green-500/10 text-green-400 border border-green-500/20"
                          }`}
                        >
                          {dispute.status}
                        </span>
                        <span className="text-4xs text-slate-400 font-mono">
                          {new Date(dispute.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <h3 className="font-semibold text-white text-xs mt-2.5 truncate">{dispute.category}</h3>
                      <p className="text-3xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">{dispute.description}</p>
                      
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-800">
                        <span className="text-3xs text-slate-400">Order ID:</span>
                        <span className="text-3xs text-slate-200 font-semibold font-mono">#{dispute.orderId}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Details and Resolution panel */}
            <div className="lg:col-span-2 space-y-4 text-left">
              {selectedDispute ? (() => {
                const buyerId = selectedDispute.order?.buyerId;
                const sellerId = selectedDispute.order?.gig?.userId;
                return (
                  <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-6 space-y-6">
                    
                    {/* Status header */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
                      <div>
                        <span className="px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 text-3xs font-extrabold rounded uppercase tracking-wider">
                          Dispute Ticket #{selectedDispute.id}
                        </span>
                        <h2 className="text-xl font-bold text-white mt-3">Category: {selectedDispute.category}</h2>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-2xs text-slate-400 font-semibold">Change Status:</span>
                        <select
                          value={selectedDispute.status}
                          onChange={(e) => handleUpdateDisputeStatus(selectedDispute.id, e.target.value)}
                          className="bg-slate-800 border border-slate-700 text-slate-200 text-2xs px-2 py-1 rounded focus:outline-none"
                        >
                          <option value="OPEN">OPEN</option>
                          <option value="UNDER_REVIEW">UNDER REVIEW</option>
                          <option value="RESOLVED">RESOLVED</option>
                          <option value="CLOSED">CLOSED</option>
                        </select>
                      </div>
                    </div>

                    {/* 1. PARTICIPANT PROFILES & GIG INFO */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {/* Buyer card */}
                      <div className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl space-y-3">
                        <span className="text-slate-400 text-3xs uppercase font-extrabold tracking-wider block">Buyer Profile</span>
                        <div className="flex items-center gap-2">
                          {selectedDispute.order?.buyer?.profileImage ? (
                            <img
                              src={`${HOST}/${selectedDispute.order.buyer.profileImage}`}
                              alt="avatar"
                              className="w-8 h-8 rounded-full object-cover border border-slate-800"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-slate-850 flex items-center justify-center font-bold text-white text-xs border border-slate-800">
                              {selectedDispute.order?.buyer?.fullName?.charAt(0) || "B"}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-white truncate max-w-[120px]">{selectedDispute.order?.buyer?.fullName || "N/A"}</p>
                            <p className="text-4xs text-slate-500">@{selectedDispute.order?.buyer?.username || "buyer"}</p>
                          </div>
                        </div>
                        <div className="text-4xs text-slate-400 space-y-1 pt-2 border-t border-slate-800/60">
                          <p><span className="text-slate-500">Email:</span> {selectedDispute.order?.buyer?.email || "N/A"}</p>
                          <p><span className="text-slate-500">Role:</span> BUYER</p>
                          <p><span className="text-slate-500">Joined:</span> {selectedDispute.order?.buyer?.createdAt ? new Date(selectedDispute.order.buyer.createdAt).toLocaleDateString() : "N/A"}</p>
                        </div>
                      </div>

                      {/* Seller card */}
                      <div className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl space-y-3">
                        <span className="text-slate-400 text-3xs uppercase font-extrabold tracking-wider block">Freelancer Profile</span>
                        <div className="flex items-center gap-2">
                          {selectedDispute.order?.gig?.createdBy?.profileImage ? (
                            <img
                              src={`${HOST}/${selectedDispute.order.gig.createdBy.profileImage}`}
                              alt="avatar"
                              className="w-8 h-8 rounded-full object-cover border border-slate-800"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-slate-850 flex items-center justify-center font-bold text-white text-xs border border-slate-800">
                              {selectedDispute.order?.gig?.createdBy?.fullName?.charAt(0) || "F"}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-white truncate max-w-[120px]">{selectedDispute.order?.gig?.createdBy?.fullName || "N/A"}</p>
                            <p className="text-4xs text-slate-500">@{selectedDispute.order?.gig?.createdBy?.username || "freelancer"}</p>
                          </div>
                        </div>
                        <div className="text-4xs text-slate-400 space-y-1 pt-2 border-t border-slate-800/60">
                          <p><span className="text-slate-500">Title:</span> {selectedDispute.order?.gig?.createdBy?.freelancerProfile?.title || "Expert Creator"}</p>
                          <p><span className="text-slate-500">Rating:</span> ⭐ {selectedDispute.order?.gig?.createdBy?.freelancerProfile?.averageRating || "0.0"}</p>
                          <p><span className="text-slate-500">Joined:</span> {selectedDispute.order?.gig?.createdBy?.createdAt ? new Date(selectedDispute.order.gig.createdBy.createdAt).toLocaleDateString() : "N/A"}</p>
                        </div>
                      </div>

                      {/* Gig details card */}
                      <div className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl space-y-3">
                        <span className="text-slate-400 text-3xs uppercase font-extrabold tracking-wider block">Contracted Gig</span>
                        <div className="truncate font-semibold text-white leading-snug">
                          {selectedDispute.order?.gig?.title || "N/A"}
                        </div>
                        <div className="text-4xs text-slate-400 space-y-1 pt-2 border-t border-slate-800/60">
                          <p><span className="text-slate-500">Price:</span> <span className="text-orange-400 font-bold">${selectedDispute.order?.price || 0}</span></p>
                          <p><span className="text-slate-500">Category:</span> {selectedDispute.order?.gig?.category || "N/A"}</p>
                          <p><span className="text-slate-500">Revisions Allowed:</span> {selectedDispute.order?.gig?.revisions || 0}</p>
                        </div>
                      </div>
                    </div>

                    {/* 2. WORKSPACE CHAT LOGS */}
                    <div className="space-y-2.5">
                      <h3 className="text-2xs uppercase tracking-wider font-extrabold text-slate-400 flex items-center gap-1.5">
                        <span>💬</span> Workspace Conversation Logs
                      </h3>
                      <div className="border border-slate-800 rounded-xl bg-slate-950 p-4 max-h-60 overflow-y-auto space-y-3 scrollbar-thin">
                        {disputeMessages.length === 0 ? (
                          <p className="text-2xs text-slate-500 text-center py-6 italic">No workspace chat logs between participants found.</p>
                        ) : (
                          disputeMessages.map((msg) => {
                            const isSenderBuyer = msg.senderId === buyerId;
                            const roleName = isSenderBuyer ? "Buyer" : "Freelancer";
                            const roleBadgeStyle = isSenderBuyer 
                              ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
                            return (
                              <div key={msg.id} className="text-xs pb-2.5 border-b border-slate-900/80 last:border-b-0 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-semibold text-white text-3xs">{msg.sender?.fullName}</span>
                                    <span className={`px-1 py-0.5 rounded text-[8px] font-bold ${roleBadgeStyle}`}>
                                      {roleName}
                                    </span>
                                  </div>
                                  <span className="text-[9px] text-slate-500 font-mono">
                                    {new Date(msg.createdAt).toLocaleString()}
                                  </span>
                                </div>
                                <p className="text-slate-300 text-2xs leading-relaxed break-words whitespace-pre-wrap">{msg.text}</p>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* 3. CASE STATEMENT & EVIDENCE DETAILS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
                      {/* Buyer original dispute statement */}
                      <div className="space-y-3">
                        <h3 className="text-2xs uppercase tracking-wider font-extrabold text-slate-400">Buyer's Claim & Evidence</h3>
                        <div className="bg-slate-900/25 border border-slate-800 p-4 rounded-xl space-y-3">
                          <p className="text-slate-300 text-2xs leading-relaxed whitespace-pre-wrap">{selectedDispute.description}</p>
                          
                          {selectedDispute.evidenceFiles && selectedDispute.evidenceFiles.length > 0 && (
                            <div className="pt-2 border-t border-slate-800/40">
                              <span className="text-[10px] text-slate-500 font-bold block mb-1.5 uppercase">Evidence Attachments</span>
                              <div className="space-y-1">
                                {selectedDispute.evidenceFiles.map((filePath, idx) => (
                                  <div key={idx} className="flex items-center justify-between p-1.5 bg-slate-850 border border-slate-800 rounded text-3xs">
                                    <span className="truncate text-slate-300 font-mono max-w-[150px]">{filePath.split("/").pop()}</span>
                                    <a
                                      href={filePath.startsWith("http") ? filePath : `${HOST}/${filePath}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-orange-400 hover:text-orange-300 font-semibold hover:underline"
                                    >
                                      Download
                                    </a>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Freelancer defense statement responses */}
                      <div className="space-y-3">
                        <h3 className="text-2xs uppercase tracking-wider font-extrabold text-slate-400">Freelancer's Statement Response</h3>
                        {disputeResponses.length === 0 ? (
                          <div className="bg-slate-900/10 border border-dashed border-slate-800 p-6 rounded-xl text-center text-slate-500 italic text-2xs">
                            No response statement filed by the freelancer yet.
                          </div>
                        ) : (
                          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                            {disputeResponses.map((resp) => (
                              <div key={resp.id} className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-2xs text-slate-200 font-semibold">{resp.respondent?.fullName}</span>
                                  <span className="text-4xs text-slate-500 font-mono">{new Date(resp.createdAt).toLocaleString()}</span>
                                </div>
                                <p className="text-slate-300 text-2xs leading-relaxed whitespace-pre-wrap">{resp.response}</p>
                                
                                {resp.evidenceFiles && resp.evidenceFiles.length > 0 && (
                                  <div className="pt-2 border-t border-slate-800/40">
                                    <span className="text-[9px] text-slate-500 font-bold block mb-1">Defense Evidence:</span>
                                    <div className="space-y-1">
                                      {resp.evidenceFiles.map((file, fIdx) => (
                                        <div key={fIdx} className="flex items-center justify-between text-3xs bg-slate-850 p-1.5 rounded border border-slate-800">
                                          <span className="truncate text-slate-400 font-mono max-w-[150px]">{file.split("/").pop()}</span>
                                          <a
                                            href={file.startsWith("http") ? file : `${HOST}/${file}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-orange-400 hover:underline font-bold"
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
                    </div>

                    {/* 4. ADMIN FINAL ACTION & RESOLUTION SYSTEM */}
                    <div className="pt-6 border-t border-slate-800 space-y-4">
                      <h3 className="text-2xs uppercase tracking-wider font-extrabold text-slate-400 flex items-center gap-1.5">
                        <span>⚖️</span> Dispute Payout Decision & Punitive Actions
                      </h3>
                      
                      {selectedDispute.status === "RESOLVED" || selectedDispute.status === "CLOSED" ? (
                        <div className="bg-green-950/20 border border-green-500/20 p-4 rounded-xl">
                          <span className="text-3xs text-green-400 uppercase font-extrabold tracking-wider block">Decision Resolution Completed</span>
                          <p className="text-slate-300 text-xs mt-2 italic leading-relaxed">"{selectedDispute.resolution}"</p>
                          <p className="text-4xs text-slate-500 font-mono mt-3">Closed at {new Date(selectedDispute.resolvedAt).toLocaleString()}</p>
                        </div>
                      ) : (
                        <form onSubmit={handleResolveDispute} className="space-y-4">
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Financial Payout action choice */}
                            <div className="space-y-2">
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Financial Escrow Payout Action *
                              </label>
                              <select
                                value={resolutionAction}
                                onChange={(e) => setResolutionAction(e.target.value)}
                                className="w-full bg-slate-850 border border-slate-800 focus:border-orange-500 rounded-lg p-2.5 text-slate-200 text-xs focus:outline-none"
                                required
                              >
                                <option value="NO_FINANCIAL_ACTION">No financial changes (Keep payment on hold)</option>
                                <option value="REFUND_BUYER">Refund Escrow to Buyer (Full stripe refund)</option>
                                <option value="RELEASE_SELLER">Release Payment to Freelancer (Pay out escrow hold)</option>
                              </select>
                            </div>

                            {/* Punitive penalty type selection */}
                            <div className="space-y-2">
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Punitive Action / Penalty type
                              </label>
                              <select
                                value={penaltyType}
                                onChange={(e) => setPenaltyType(e.target.value)}
                                className="w-full bg-slate-850 border border-slate-800 focus:border-orange-500 rounded-lg p-2.5 text-slate-200 text-xs focus:outline-none"
                              >
                                <option value="NONE">No penalty (Pardon parties)</option>
                                <option value="TEMP_SUSPEND">Temporary Suspension (1 week block)</option>
                                <option value="PERM_SUSPEND">Permanent Suspension (Infinite block)</option>
                                <option value="REDUCE_RATING">Rating Penalty (Reduce freelancer rating %)</option>
                              </select>
                            </div>
                          </div>

                          {/* Conditional inputs */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {penaltyType !== "NONE" && (
                              <div className="space-y-2">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Penalty Guilty Target *
                                </label>
                                <select
                                  value={penaltyTarget}
                                  onChange={(e) => setPenaltyTarget(e.target.value)}
                                  className="w-full bg-slate-850 border border-slate-800 focus:border-orange-500 rounded-lg p-2.5 text-slate-200 text-xs focus:outline-none"
                                  required
                                >
                                  <option value="SELLER">Freelancer (Defendant)</option>
                                  <option value="BUYER">Buyer (Plaintiff)</option>
                                </select>
                              </div>
                            )}

                            {penaltyType === "REDUCE_RATING" && (
                              <div className="space-y-2">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Rating Reduction Percentage *
                                </label>
                                <select
                                  value={reductionPercentage}
                                  onChange={(e) => setReductionPercentage(e.target.value)}
                                  className="w-full bg-slate-850 border border-slate-800 focus:border-orange-500 rounded-lg p-2.5 text-slate-200 text-xs focus:outline-none"
                                  required
                                >
                                  <option value="10">10% Rating Deduction</option>
                                  <option value="20">20% Rating Deduction</option>
                                  <option value="30">30% Rating Deduction</option>
                                  <option value="50">50% Rating Deduction</option>
                                </select>
                              </div>
                            )}

                            {(penaltyType === "TEMP_SUSPEND" || penaltyType === "PERM_SUSPEND") && (
                              <div className="space-y-2 md:col-span-2">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  User Account Suspension Reason *
                                </label>
                                <input
                                  type="text"
                                  value={suspensionReason}
                                  onChange={(e) => setSuspensionReason(e.target.value)}
                                  placeholder="Explain why the user account is being suspended. This will be logged and emailed to them..."
                                  className="w-full bg-slate-850 border border-slate-800 focus:border-orange-500 rounded-lg p-2.5 text-slate-200 placeholder-gray-500 text-xs focus:outline-none"
                                  required
                                />
                              </div>
                            )}
                          </div>

                          {/* Resolution Summary Description */}
                          <div className="space-y-2">
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Detailed Decision & Resolution Case Summary *
                            </label>
                            <textarea
                              rows={4}
                              value={disputeResolutionText}
                              onChange={(e) => setDisputeResolutionText(e.target.value)}
                              placeholder="Enter the official final resolution statement. This description will be logged on the order contract and shared with both participants..."
                              className="w-full bg-slate-850 border border-slate-800 focus:border-orange-500 rounded-lg p-3 text-slate-200 placeholder-gray-500 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500/20 transition-all"
                              required
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={actionLoading}
                            className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-orange-500/15 text-xs transition-all w-full text-center tracking-wider uppercase"
                          >
                            {actionLoading ? "Processing Dispute Resolution..." : "Finalize & Execute Dispute Resolution"}
                          </button>
                        </form>
                      )}
                    </div>

                  </div>
                );
              })() : (
                <div className="h-full flex items-center justify-center bg-[#0e1422] border border-slate-800 rounded-xl p-8 text-center text-slate-500 text-xs font-semibold">
                  Select a dispute from the queue to view statements, evidence, and issue final resolutions.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* ORDER MANAGEMENT TAB */}
        {/* ============================================================== */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h2 className="text-xl font-bold tracking-tight font-sans text-white">Order Management</h2>
              {/* Optional results metadata */}
            </div>

            {/* Search & Filters Controls Container */}
            <div className="bg-[#0e1422]/60 border border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm backdrop-blur-sm">
              <div className="relative w-full md:w-96">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <FiSearch className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Search by order ID, gig title, buyer, seller..."
                  value={ordersSearch}
                  onChange={(e) => { setOrdersSearch(e.target.value); setOrdersPage(1); }}
                  className="w-full bg-[#090d16] border border-slate-800 focus:border-orange-500/80 text-white rounded-xl pl-9 pr-8 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/10 transition-all placeholder-slate-500 font-medium"
                />
                {ordersSearch && (
                  <button
                    onClick={() => { setOrdersSearch(""); setOrdersPage(1); }}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto md:justify-end">
                <div className="flex items-center gap-2 bg-[#090d16] border border-slate-800 rounded-xl px-3 py-2 shrink-0">
                  <span className="text-3xs font-extrabold uppercase text-slate-500 tracking-wider">Status</span>
                  <select
                    value={ordersStatusFilter}
                    onChange={(e) => { setOrdersStatusFilter(e.target.value); setOrdersPage(1); }}
                    className="bg-transparent text-slate-300 text-xs focus:outline-none cursor-pointer font-semibold pr-1"
                  >
                    <option value="" className="bg-[#0e1422]">All Statuses</option>
                    <option value="PENDING" className="bg-[#0e1422]">Pending</option>
                    <option value="IN_PROGRESS" className="bg-[#0e1422]">In Progress</option>
                    <option value="DELIVERED" className="bg-[#0e1422]">Delivered</option>
                    <option value="REVISION_REQUESTED" className="bg-[#0e1422]">Revision Requested</option>
                    <option value="ACCEPTED" className="bg-[#0e1422]">Accepted/Done</option>
                    <option value="DISPUTED" className="bg-[#0e1422]">Disputed</option>
                    <option value="CANCELLED" className="bg-[#0e1422]">Cancelled</option>
                  </select>
                </div>

                {(ordersSearch || ordersStatusFilter) && (
                  <button
                    onClick={() => {
                      setOrdersSearch("");
                      setOrdersStatusFilter("");
                      setOrdersPage(1);
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-orange-400 hover:text-orange-300 bg-orange-500/5 hover:bg-orange-500/10 border border-orange-500/10 hover:border-orange-500/30 rounded-xl transition-all active:scale-95 whitespace-nowrap"
                  >
                    <FiX className="w-3.5 h-3.5" /> Clear Filters
                  </button>
                )}
              </div>
            </div>

            {/* Stats Summary Cards */}
            {ordersStats && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-lg">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-slate-400 text-4xs uppercase font-extrabold tracking-wider">Total Orders</span>
                    <p className="text-lg font-bold text-white mt-0.5">{ordersStats.totalOrders}</p>
                  </div>
                </div>

                <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <div className="p-2.5 bg-yellow-500/10 text-yellow-400 rounded-lg">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-slate-400 text-4xs uppercase font-extrabold tracking-wider">Active/Escrow</span>
                    <p className="text-lg font-bold text-white mt-0.5">{ordersStats.activeOrders}</p>
                  </div>
                </div>

                <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <div className="p-2.5 bg-green-500/10 text-green-400 rounded-lg">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-slate-400 text-4xs uppercase font-extrabold tracking-wider">Successful</span>
                    <p className="text-lg font-bold text-white mt-0.5">{ordersStats.successfulOrders}</p>
                  </div>
                </div>

                <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <div className="p-2.5 bg-red-500/10 text-red-400 rounded-lg">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-slate-400 text-4xs uppercase font-extrabold tracking-wider">Cancelled</span>
                    <p className="text-lg font-bold text-white mt-0.5">{ordersStats.unsuccessfulOrders}</p>
                  </div>
                </div>

                <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-4 flex items-center gap-3">
                  <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-lg">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-slate-400 text-4xs uppercase font-extrabold tracking-wider">Total Volume</span>
                    <p className="text-lg font-bold text-white mt-0.5">LKR {ordersStats.totalVolume.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Orders Table */}
            <div className="bg-[#0e1422] border border-slate-800 rounded-xl overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 text-3xs uppercase tracking-wider font-semibold">
                      <th className="px-6 py-4">Order ID</th>
                      <th className="px-6 py-4">Project / Gig</th>
                      <th className="px-6 py-4">Buyer (Client)</th>
                      <th className="px-6 py-4">Freelancer (Seller)</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Created Date</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-xs">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-8 text-center text-slate-500 font-semibold">
                          No orders currently matching query.
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => (
                        <tr key={order.id} className="hover:bg-slate-800/10 transition-all">
                          <td className="px-6 py-4 font-mono font-bold text-slate-350">
                            #{order.id}
                          </td>
                          <td className="px-6 py-4 max-w-[200px]">
                            <p className="font-semibold text-white truncate">{order.gig?.title}</p>
                            <p className="text-3xs text-slate-400 truncate mt-0.5">ID: {order.gig?.id}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-semibold text-slate-205">{order.buyer?.fullName}</p>
                              <p className="text-3xs text-slate-450 mt-0.5">@{order.buyer?.username}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-semibold text-slate-205">{order.gig?.createdBy?.fullName}</p>
                              <p className="text-3xs text-slate-450 mt-0.5">@{order.gig?.createdBy?.username}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-bold text-white font-sans">
                            LKR {order.price?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${
                              order.status === "ACCEPTED" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25" :
                              order.status === "CANCELLED" ? "bg-rose-500/10 text-red-400 border-red-500/25" :
                              order.status === "DISPUTED" ? "bg-amber-500/10 text-amber-500 border-amber-500/25" :
                              "bg-blue-500/10 text-blue-400 border-blue-500/25"
                            }`}>
                              {order.status?.split("_").join(" ")}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-400 text-2xs">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => router.push(`/buyer/orders/${order.id}`)}
                              className="bg-slate-800 hover:bg-slate-700 text-white text-3xs font-bold px-3 py-1.5 rounded-lg border border-slate-700 transition"
                            >
                              View Workspace
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination Controls */}
            {ordersTotalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <span className="text-slate-400 text-2xs">
                  Page {ordersPage} of {ordersTotalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={ordersPage <= 1}
                    onClick={() => setOrdersPage((p) => p - 1)}
                    className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 font-bold px-3 py-1.5 text-2xs rounded-lg transition"
                  >
                    Previous
                  </button>
                  <button
                    disabled={ordersPage >= ordersTotalPages}
                    onClick={() => setOrdersPage((p) => p + 1)}
                    className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 font-bold px-3 py-1.5 text-2xs rounded-lg transition"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* PLATFORM EARNINGS STATS TAB */}
        {/* ============================================================== */}
        {activeTab === "earnings" && earningsData && (
          <div className="space-y-6 text-left">
            <h2 className="text-xl font-bold tracking-tight">Platform Earnings Overview</h2>

            {/* Earnings stats widgets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 shadow-sm">
                <span className="text-slate-400 text-3xs font-extrabold uppercase tracking-wider block">Net Completed Income (20% Fee)</span>
                <p className="text-2xl font-black text-emerald-400 mt-2 font-sans">
                  LKR {earningsData.stats.totalEarnings?.toLocaleString()}
                </p>
                <p className="text-4xs text-slate-500 mt-1 font-semibold">Collected from completed transactions (LKR {earningsData.stats.totalVolume?.toLocaleString()})</p>
              </div>

              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 shadow-sm">
                <span className="text-slate-400 text-3xs font-extrabold uppercase tracking-wider block">Active Escrow Holdings (20% Pending)</span>
                <p className="text-2xl font-black text-amber-500 mt-2 font-sans">
                  LKR {earningsData.stats.pendingEarnings?.toLocaleString()}
                </p>
                <p className="text-4xs text-slate-500 mt-1 font-semibold">Held securely in Stripe escrow accounts (LKR {earningsData.stats.pendingVolume?.toLocaleString()})</p>
              </div>

              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 shadow-sm">
                <span className="text-slate-400 text-3xs font-extrabold uppercase tracking-wider block">Lost Commissions (Refunded Orders)</span>
                <p className="text-2xl font-black text-red-500 mt-2 font-sans">
                  LKR {earningsData.stats.lostEarnings?.toLocaleString()}
                </p>
                <p className="text-4xs text-slate-500 mt-1 font-semibold">Commissions refunded due to cancellations or resolutions</p>
              </div>
            </div>

            {/* Sub-Layout: Monthly Breakdown & Recent list */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              
              {/* Monthly breakdown card */}
              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 space-y-4 lg:col-span-1">
                <h3 className="text-xs font-bold text-white border-b border-slate-800 pb-3">Monthly Platform Revenue</h3>
                
                {earningsData.monthlyBreakdown?.length === 0 ? (
                  <p className="text-2xs text-slate-500 italic py-4 text-center">No transactions completed yet.</p>
                ) : (
                  <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                    {earningsData.monthlyBreakdown.map((row, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-slate-900/50 border border-slate-800 rounded-lg text-xs">
                        <div>
                          <p className="font-bold text-white">{row.month}</p>
                          <p className="text-3xs text-slate-500 mt-0.5">{row.ordersCount} Completed Orders</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-emerald-400 font-sans">LKR {row.earnings?.toLocaleString()}</p>
                          <p className="text-[10px] text-slate-400 font-medium font-sans mt-0.5">Vol: LKR {row.volume?.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Successful Commission Transactions List */}
              <div className="bg-[#0e1422] border border-slate-800 rounded-xl p-5 space-y-4 lg:col-span-2">
                <h3 className="text-xs font-bold text-white border-b border-slate-800 pb-3">Recent Revenue Generating Orders</h3>
                
                {earningsData.recentCompletedOrders?.length === 0 ? (
                  <p className="text-2xs text-slate-500 italic py-6 text-center">No completed orders found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-550 text-3xs font-extrabold uppercase tracking-wider">
                          <th className="py-2.5">Order Info</th>
                          <th className="py-2.5">Buyer</th>
                          <th className="py-2.5">Freelancer</th>
                          <th className="py-2.5">Order Price</th>
                          <th className="py-2.5 text-right font-sans">Fee Collected (20%)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850">
                        {earningsData.recentCompletedOrders.map((ord) => (
                          <tr key={ord.id} className="hover:bg-slate-800/10">
                            <td className="py-3 max-w-[150px] pr-2">
                              <p className="font-semibold text-slate-205 truncate">{ord.gig?.title}</p>
                              <span className="text-3xs font-bold font-mono text-slate-500">#{ord.id}</span>
                            </td>
                            <td className="py-3 text-slate-400">
                              <p className="font-semibold">{ord.buyer?.fullName}</p>
                              <p className="text-3xs">@{ord.buyer?.username}</p>
                            </td>
                            <td className="py-3 text-slate-400">
                              <p className="font-semibold">{ord.gig?.createdBy?.fullName}</p>
                              <p className="text-3xs">@{ord.gig?.createdBy?.username}</p>
                            </td>
                            <td className="py-3 font-semibold text-white font-sans">
                              LKR {ord.price?.toLocaleString()}
                            </td>
                            <td className="py-3 text-right font-bold text-emerald-400 font-sans">
                              +LKR {(ord.price * 0.20)?.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

      </div>

      {/* PORTFOLIO REJECTION REASON DIALOG MODAL */}
      {showRejectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 text-left">
            <div>
              <h2 className="text-lg font-bold text-white">Reject Portfolio Submission</h2>
              <p className="text-slate-400 text-xs mt-1">Please enter a reason for rejecting this portfolio item. This explanation will be mailed to the freelancer.</p>
            </div>
            
            <form onSubmit={handleRejectPortfolioSubmit} className="space-y-4">
              <textarea
                rows={4}
                value={rejectionReasonText}
                onChange={(e) => setRejectionReasonText(e.target.value)}
                placeholder="rejectionReason e.g. Image resolution too low, missing project proof, links invalid, etc."
                className="w-full bg-slate-850 border border-slate-800 focus:border-red-500 rounded-lg p-3 text-slate-200 placeholder-gray-500 text-xs focus:outline-none focus:ring-1 focus:ring-red-500/25 transition-all"
                required
              />
              
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-2 px-3 rounded-lg text-xs transition-all text-center"
                >
                  Confirm Rejection
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRejectionModal(false);
                    setRejectionReasonText("");
                    setRejectionPortfolioId(null);
                  }}
                  className="flex-1 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold py-2 px-3 rounded-lg text-xs transition-all text-center"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SELLER VERIFICATION REJECTION REASON DIALOG MODAL */}
      {showVerificationRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#0e1422] border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 text-left">
            <div>
              <h2 className="text-lg font-bold text-white">Reject Seller Verification</h2>
              <p className="text-slate-400 text-xs mt-1">Please enter a reason for rejecting this verification request. This reason will be visible to the freelancer.</p>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              handleResolveVerification(rejectionVerificationId, "REJECT", rejectionVerificationReason);
            }} className="space-y-4">
              <textarea
                rows={4}
                value={rejectionVerificationReason}
                onChange={(e) => setRejectionVerificationReason(e.target.value)}
                placeholder="rejectionReason e.g. Identity document details do not match, image is blurry, etc."
                className="w-full bg-slate-850 border border-slate-800 focus:border-red-500 rounded-lg p-3 text-slate-200 placeholder-gray-500 text-xs focus:outline-none focus:ring-1 focus:ring-red-500/25 transition-all"
                required
              />
              
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={actionLoading || !rejectionVerificationReason.trim()}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold py-2 px-3 rounded-lg text-xs transition-all text-center"
                >
                  Confirm Rejection
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowVerificationRejectModal(false);
                    setRejectionVerificationReason("");
                    setRejectionVerificationId(null);
                  }}
                  className="flex-1 bg-slate-850 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold py-2 px-3 rounded-lg text-xs transition-all text-center"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
