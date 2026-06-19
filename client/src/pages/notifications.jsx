import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import { useStateProvider } from "../context/StateContext";
import {
  GET_MY_NOTIFICATIONS_ROUTE,
  MARK_NOTIFICATION_AS_READ_ROUTE,
  MARK_ALL_AS_READ_ROUTE,
  DELETE_NOTIFICATION_ROUTE,
  DELETE_ALL_READ_ROUTE,
  HOST
} from "../utils/constants";
import {
  FiBell,
  FiBriefcase,
  FiShoppingBag,
  FiAlertCircle,
  FiCheckCircle,
  FiTrash2,
  FiCheck,
  FiArrowRight,
  FiSliders,
  FiGrid
} from "react-icons/fi";

function NotificationsDashboard() {
  const router = useRouter();
  const [{ userInfo, isSeller }] = useStateProvider();
  
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // 'all' | 'unread'
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!userInfo) {
      // Allow Next.js AuthWrapper to handle login modal, but redirect if guests try to access
      router.push("/");
    } else {
      fetchNotifications();
    }
  }, [userInfo]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${GET_MY_NOTIFICATIONS_ROUTE}?limit=50`, {
        withCredentials: true,
      });
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error("Error loading notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await axios.put(
        MARK_NOTIFICATION_AS_READ_ROUTE(id),
        {},
        { withCredentials: true }
      );
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (error) {
      console.error("Error marking notification read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setActionLoading(true);
      await axios.put(
        MARK_ALL_AS_READ_ROUTE,
        {},
        { withCredentials: true }
      );
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (error) {
      console.error("Error marking all read:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(
        DELETE_NOTIFICATION_ROUTE(id),
        { withCredentials: true }
      );
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const handleDeleteAllRead = async () => {
    try {
      setActionLoading(true);
      await axios.delete(
        DELETE_ALL_READ_ROUTE,
        { withCredentials: true }
      );
      setNotifications(prev => prev.filter(n => !n.isRead));
    } catch (error) {
      console.error("Error deleting read notifications:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification.id);
    }

    const refId = notification.referenceId;
    if (refId) {
      switch (notification.referenceType) {
        case "JOB_REQUEST":
          router.push(`/job-request/${refId}`);
          break;
        case "ORDER":
          router.push(`/buyer/orders/${refId}`);
          break;
        case "DISPUTE":
          router.push(isSeller ? `/seller/disputes/${refId}` : `/buyer/disputes/${refId}`);
          break;
        case "PORTFOLIO":
          router.push(`/seller/portfolio`);
          break;
        default:
          break;
      }
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "SHORTLIST_ADDED":
      case "JOB_REQUEST":
        return <FiBriefcase className="text-orange-500 w-5 h-5" />;
      case "ORDER_CREATED":
      case "ORDER_MILESTONE":
      case "ORDER_DELIVERED":
      case "ORDER_COMPLETED":
        return <FiShoppingBag className="text-emerald-500 w-5 h-5" />;
      case "DISPUTE_CREATED":
      case "DISPUTE_RESOLVED":
        return <FiAlertCircle className="text-rose-500 w-5 h-5" />;
      case "PORTFOLIO_APPROVED":
      case "PORTFOLIO_REJECTED":
        return <FiCheckCircle className="text-blue-500 w-5 h-5" />;
      default:
        return <FiBell className="text-gray-400 w-5 h-5" />;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === "unread") return !n.isRead;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-[#FCFCFC] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
              <FiBell className="text-[#F97316]" /> Inbox Notifications
            </h1>
            <p className="text-gray-500 mt-2 text-sm font-medium">
              You have <span className="text-[#F97316] font-bold">{unreadCount}</span> unread alert{unreadCount !== 1 && "s"}.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                disabled={actionLoading}
                className="bg-orange-50 hover:bg-orange-100 text-[#F97316] border border-orange-100 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
              >
                <FiCheckCircle /> Mark all read
              </button>
            )}
            {notifications.some(n => n.isRead) && (
              <button
                onClick={handleDeleteAllRead}
                disabled={actionLoading}
                className="bg-gray-50 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 border border-gray-200 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
              >
                <FiTrash2 /> Clear read alerts
              </button>
            )}
          </div>
        </div>

        {/* Dashboard Filters & Tabs */}
        <div className="flex items-center justify-between border-b border-gray-200 mb-6">
          <div className="flex gap-6">
            <button
              onClick={() => setFilter("all")}
              className={`pb-4 text-sm font-bold border-b-2 transition-all relative ${
                filter === "all"
                  ? "border-[#F97316] text-[#F97316]"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
            >
              All Activity
              <span className="ml-1.5 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full font-semibold">
                {notifications.length}
              </span>
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={`pb-4 text-sm font-bold border-b-2 transition-all relative ${
                filter === "unread"
                  ? "border-[#F97316] text-[#F97316]"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
            >
              Unread
              {unreadCount > 0 && (
                <span className="ml-1.5 bg-orange-100 text-[#F97316] text-xs px-2 py-0.5 rounded-full font-bold">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-gray-400 font-semibold uppercase tracking-wider">
            <FiSliders /> Refresh alerts at interval
          </span>
        </div>

        {/* Notification Lists */}
        {loading ? (
          <div className="flex justify-center items-center py-20 bg-white rounded-2xl border border-gray-150 shadow-sm">
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F97316]"></div>
              <p className="text-gray-400 text-xs font-semibold">Loading inbox...</p>
            </div>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
              <FiBell className="text-gray-300 w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Inbox completely clear!</h3>
            <p className="text-gray-500 text-sm max-w-sm mx-auto">
              There are no {filter === "unread" ? "unread" : ""} notifications matching your filter. You will be notified when something updates!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={`group border rounded-2xl p-5 shadow-sm hover:shadow transition-all duration-200 cursor-pointer flex items-start gap-4 relative overflow-hidden ${
                  !n.isRead 
                    ? "bg-gradient-to-r from-orange-50/40 via-orange-50/20 to-white hover:from-orange-50/60 hover:via-orange-50/30 hover:to-white border-orange-200 ring-1 ring-orange-100/30" 
                    : "bg-white hover:bg-gray-50/40 border-gray-100"
                }`}
              >
                {/* Unread Left Ribbon */}
                {!n.isRead && (
                  <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-b from-[#F97316] to-amber-500" />
                )}

                {/* Left: Dynamic Type Icon */}
                <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100 shadow-sm flex-shrink-0 group-hover:bg-white group-hover:border-[#F97316]/20 transition-colors">
                  {getNotificationIcon(n.type)}
                </div>

                {/* Center: Title & Description */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 mb-1">
                    <h3 className={`text-sm leading-snug flex items-center gap-2 ${
                      !n.isRead ? "font-bold text-gray-950" : "font-medium text-gray-500"
                    }`}>
                      {!n.isRead && (
                        <span className="flex-shrink-0 w-2 h-2 rounded-full bg-[#F97316] shadow-[0_0_6px_rgba(249,115,22,0.6)]" title="Unread" />
                      )}
                      {n.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      {!n.isRead && (
                        <span className="bg-orange-50 text-[#F97316] text-[10px] font-bold px-1.5 py-0.5 rounded border border-orange-100">
                          New
                        </span>
                      )}
                      <span className="text-[11px] text-gray-400 font-semibold">
                        {formatDate(n.createdAt)}
                      </span>
                    </div>
                  </div>
                  <p className={`text-xs sm:text-sm leading-relaxed pr-6 ${
                    !n.isRead ? "text-gray-800 font-medium" : "text-gray-400"
                  }`}>
                    {n.message}
                  </p>
                  
                  {/* Dynamic Action Trigger Details */}
                  {n.referenceId && (
                    <span className="inline-flex items-center gap-1 mt-3.5 text-xs text-[#F97316] font-bold group-hover:underline">
                      View associated board <FiArrowRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                {/* Right: Individual Action Buttons */}
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!n.isRead && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMarkAsRead(n.id);
                      }}
                      title="Mark as read"
                      className="p-2 bg-white hover:bg-emerald-50 text-gray-400 hover:text-emerald-600 border border-gray-200 hover:border-emerald-200 rounded-xl shadow-sm transition-all"
                    >
                      <FiCheck className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(n.id);
                    }}
                    title="Delete permanently"
                    className="p-2 bg-white hover:bg-rose-50 text-gray-400 hover:text-rose-600 border border-gray-200 hover:border-rose-200 rounded-xl shadow-sm transition-all"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default NotificationsDashboard;
