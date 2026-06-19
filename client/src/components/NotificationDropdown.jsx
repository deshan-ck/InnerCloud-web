import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import {
  GET_MY_NOTIFICATIONS_ROUTE,
  MARK_NOTIFICATION_AS_READ_ROUTE,
  MARK_ALL_AS_READ_ROUTE,
  HOST
} from "../utils/constants";
import { useStateProvider } from "../context/StateContext";
import {
  FiBell,
  FiBriefcase,
  FiShoppingBag,
  FiAlertCircle,
  FiCheckCircle,
  FiUser,
  FiTrash2,
  FiExternalLink
} from "react-icons/fi";

function NotificationDropdown({ onClose, refreshUnreadCount }) {
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [{ isSeller }] = useStateProvider();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${GET_MY_NOTIFICATIONS_ROUTE}?limit=5`, {
        withCredentials: true,
      });
      setNotifications(response.data.notifications || []);
    } catch (error) {
      console.error("Error fetching recent notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      await axios.put(
        MARK_NOTIFICATION_AS_READ_ROUTE(id),
        {},
        { withCredentials: true }
      );
      // Update local state
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
      );
      refreshUnreadCount();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await axios.put(
        MARK_ALL_AS_READ_ROUTE,
        {},
        { withCredentials: true }
      );
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      refreshUnreadCount();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification.id);
    }
    onClose();

    // Smart Dynamic Routing based on referenceType and notificationType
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
          router.push(`/notifications`);
          break;
      }
    } else {
      router.push(`/notifications`);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "SHORTLIST_ADDED":
      case "JOB_REQUEST":
        return <FiBriefcase className="text-orange-500 w-4 h-4" />;
      case "ORDER_CREATED":
      case "ORDER_MILESTONE":
      case "ORDER_DELIVERED":
      case "ORDER_COMPLETED":
        return <FiShoppingBag className="text-emerald-500 w-4 h-4" />;
      case "DISPUTE_CREATED":
      case "DISPUTE_RESOLVED":
        return <FiAlertCircle className="text-rose-500 w-4 h-4" />;
      case "PORTFOLIO_APPROVED":
      case "PORTFOLIO_REJECTED":
        return <FiCheckCircle className="text-blue-500 w-4 h-4" />;
      default:
        return <FiBell className="text-gray-400 w-4 h-4" />;
    }
  };

  const timeAgo = (dateString) => {
    const now = new Date();
    const past = new Date(dateString);
    const ms = now - past;
    const mins = Math.floor(ms / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="fixed right-4 top-[76px] sm:absolute sm:right-0 sm:top-full sm:mt-3 w-[calc(100vw-32px)] sm:w-96 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-150 z-50 overflow-hidden animate-fade-in flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
        <h3 className="font-bold text-gray-900 text-sm sm:text-base flex items-center gap-2">
          <FiBell className="text-[#F97316]" /> Notifications
        </h3>
        {notifications.some(n => !n.isRead) && (
          <button
            onClick={handleMarkAllAsRead}
            className="text-xs text-[#F97316] hover:text-[#EA580C] font-semibold transition-colors"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Content */}
      <div className="max-h-[360px] overflow-y-auto divide-y divide-gray-50">
        {loading ? (
          <div className="flex justify-center items-center py-10">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#F97316]"></div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-12 text-center">
            <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <FiBell className="text-gray-300 w-6 h-6" />
            </div>
            <p className="text-gray-500 font-medium text-xs">No notifications yet</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => handleNotificationClick(n)}
              className={`p-4 hover:bg-orange-50/50 transition-all cursor-pointer flex gap-3.5 relative group border-b border-gray-50/60 ${
                !n.isRead ? "bg-gradient-to-r from-orange-50/50 to-white" : "bg-white"
              }`}
            >
              {/* Unread Border Highlight */}
              {!n.isRead && (
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-[#F97316] to-amber-500" />
              )}

              {/* Icon Container */}
              <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center flex-shrink-0 border border-gray-100">
                {getNotificationIcon(n.type)}
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-1 mb-1">
                  <h4 className={`text-xs truncate leading-snug flex items-center gap-1.5 ${
                    !n.isRead ? "font-bold text-gray-950" : "font-medium text-gray-500"
                  }`}>
                    {!n.isRead && (
                      <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#F97316] shadow-[0_0_4px_rgba(249,115,22,0.8)]" title="Unread" />
                    )}
                    {n.title}
                  </h4>
                  <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">
                    {timeAgo(n.createdAt)}
                  </span>
                </div>
                <p className={`text-[11px] leading-relaxed line-clamp-2 ${
                  !n.isRead ? "text-gray-800 font-medium" : "text-gray-400"
                }`}>
                  {n.message}
                </p>
              </div>

              {/* Actions on hover */}
              {!n.isRead && (
                <button
                  onClick={(e) => handleMarkAsRead(n.id, e)}
                  title="Mark as read"
                  className="self-center p-1 bg-white hover:bg-orange-100 rounded-md shadow-sm border border-gray-100 text-gray-400 hover:text-[#F97316] opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <FiCheckCircle className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-3 bg-gray-50 border-t border-gray-100 text-center">
        <button
          onClick={() => {
            onClose();
            router.push("/notifications");
          }}
          className="w-full py-2 bg-white hover:bg-[#F97316] text-[#F97316] hover:text-white border border-gray-200 hover:border-[#F97316] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 active:scale-95"
        >
          View all notifications <FiExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default NotificationDropdown;
