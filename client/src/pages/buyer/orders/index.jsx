import { useStateProvider } from "../../../context/StateContext";
import { GET_BUYER_ORDERS_ROUTE, IMAGES_URL } from "../../../utils/constants";
import axios from "axios";
import Link from "next/link";
import React, { useEffect, useState } from "react";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [{ userInfo }] = useStateProvider();

  useEffect(() => {
    const getOrders = async () => {
      try {
        const {
          data: { orders },
        } = await axios.get(GET_BUYER_ORDERS_ROUTE, { withCredentials: true });
        setOrders(orders);
      } catch (err) {
        console.error(err);
      }
    };
    if (userInfo) getOrders();
  }, [userInfo]);

  const filteredOrders = orders.filter((order) => {
    // filter by status
    let matchStatus = true;
    if (activeFilter === "pending") matchStatus = order.status === "PENDING";
    else if (activeFilter === "awaiting_start") matchStatus = order.status === "AWAITING_START";
    else if (activeFilter === "in_progress") matchStatus = ["IN_PROGRESS", "REVISION_REQUESTED", "DISPUTED"].includes(order.status);
    else if (activeFilter === "delivered") matchStatus = order.status === "DELIVERED";
    else if (activeFilter === "completed") matchStatus = order.status === "ACCEPTED" || order.isCompleted;

    // filter by search query
    let matchSearch = true;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      matchSearch =
        order.gig?.title?.toLowerCase().includes(q) ||
        String(order.id).includes(q) ||
        order.gig?.category?.toLowerCase().includes(q);
    }
    return matchStatus && matchSearch;
  });

  const getStatusStyle = (status) => {
    const styles = {
      PENDING: "bg-amber-50 text-amber-700 border-amber-200",
      AWAITING_START: "bg-indigo-50 text-indigo-700 border-indigo-200",
      IN_PROGRESS: "bg-blue-50 text-blue-700 border border-blue-200",
      DELIVERED: "bg-purple-50 text-purple-700 border-purple-200",
      REVISION_REQUESTED: "bg-orange-50 text-orange-700 border-orange-200",
      ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
      DISPUTED: "bg-rose-50 text-rose-700 border border-rose-200",
      CANCELLED: "bg-slate-50 text-slate-700 border border-slate-205",
    };
    return styles[status] || "bg-gray-50 text-gray-700 border-gray-200";
  };

  const getStatusLabel = (status) => {
    return status.replace(/_/g, " ");
  };

  const filters = [
    { key: "all", label: "All Orders" },
    { key: "pending", label: "Awaiting Requirements" },
    { key: "awaiting_start", label: "Awaiting Start" },
    { key: "in_progress", label: "In Progress" },
    { key: "delivered", label: "Delivered" },
    { key: "completed", label: "Completed" },
  ];

  return (
    <div className="min-h-[85vh] bg-slate-50/50 py-10 px-4 sm:px-6 md:px-12 lg:px-24">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Manage Orders</h1>
            <p className="text-slate-500 mt-1">Track your active services, submit instructions, and review deliveries.</p>
          </div>
          {/* Search bar */}
          <div className="relative w-full md:w-80 flex-shrink-0">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-sm">
              🔍
            </span>
            <input
              type="text"
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm"
            />
          </div>
        </div>

        {/* Filter Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-px">
          {filters.map((filter) => {
            const count = filter.key === "all"
              ? orders.length
              : filter.key === "pending"
              ? orders.filter(o => o.status === "PENDING").length
              : filter.key === "awaiting_start"
              ? orders.filter(o => o.status === "AWAITING_START").length
              : filter.key === "in_progress"
              ? orders.filter(o => ["IN_PROGRESS", "REVISION_REQUESTED", "DISPUTED"].includes(o.status)).length
              : filter.key === "delivered"
              ? orders.filter(o => o.status === "DELIVERED").length
              : orders.filter(o => o.status === "ACCEPTED" || o.isCompleted).length;

            return (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(filter.key)}
                className={`px-4 py-3 text-sm font-semibold rounded-t-xl border-b-2 transition-all duration-200 flex items-center gap-2 ${
                  activeFilter === filter.key
                    ? "border-blue-600 text-blue-600 bg-white"
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                }`}
              >
                {filter.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${activeFilter === filter.key ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-500"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Orders Cards List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-150 p-16 text-center">
            <div className="text-4xl mb-4">📦</div>
            <h3 className="text-lg font-bold text-slate-800">No orders found</h3>
            <p className="text-slate-500 mt-1">There are no orders matching your selected filters or search queries.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="group relative bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 hover:shadow-sm hover:-translate-y-0.5 transition-all duration-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 flex-1">
                  {/* Image */}
                  {order.gig?.images?.[0] ? (
                    <div className="relative w-24 h-16 rounded-xl overflow-hidden border border-slate-100 flex-shrink-0">
                      <img
                        src={`${IMAGES_URL}/${order.gig.images[0]}`}
                        alt={order.gig.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="w-24 h-16 bg-slate-50 rounded-xl flex items-center justify-center text-xs text-slate-400 border border-slate-100 flex-shrink-0">
                      No Image
                    </div>
                  )}

                  {/* Title & Meta */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">#{order.id}</span>
                      <span className="text-[10px] bg-slate-50 border border-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold uppercase tracking-wide">
                        {order.gig?.category}
                      </span>
                    </div>
                    <Link href={`/buyer/orders/${order.id}`}>
                      <h3 className="font-bold text-slate-900 hover:text-blue-600 transition cursor-pointer text-sm sm:text-base line-clamp-1 leading-snug">
                        {order.gig?.title}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-1.5 flex-wrap">
                      <span className="flex items-center gap-1">⏱ {order.gig?.deliveryTime} Days Delivery</span>
                      <span className="text-slate-200">•</span>
                      <span className="flex items-center gap-1">📅 Ordered on {new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Right Meta & Actions */}
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center w-full md:w-auto gap-4 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                  <div className="text-left md:text-right">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Total Price</p>
                    <p className="text-base font-extrabold text-slate-950">LKR {order.price.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusStyle(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </span>
                    <div className="flex gap-2">
                      <Link href={`/buyer/orders/${order.id}`}>
                        <button className="bg-slate-900 text-white hover:bg-slate-800 px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition">
                          Workspace
                        </button>
                      </Link>
                      <Link href={`/buyer/orders/messages/${order.id}`}>
                        <button className="border border-slate-200 text-slate-605 hover:bg-slate-55 px-3 py-2 rounded-xl text-xs font-bold transition" title="Open Chat">
                          💬
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
