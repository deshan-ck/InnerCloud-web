import React, { useEffect, useState, useRef } from "react";
import Head from "next/head";
import axios from "axios";
import Image from "next/image";
import { useRouter } from "next/router";
import { 
  FiMessageSquare, 
  FiMail, 
  FiInfo, 
  FiAlertTriangle, 
  FiLock,
  FiUser,
  FiShoppingBag
} from "react-icons/fi";
import { FaRegPaperPlane } from "react-icons/fa";
import { BsCheckAll } from "react-icons/bs";
import { useStateProvider } from "../context/StateContext";
import { 
  GET_CONVERSATIONS, 
  GET_MESSAGES, 
  ADD_MESSAGE, 
  HOST 
} from "../utils/constants";

function Messages() {
  const router = useRouter();
  const [{ userInfo }] = useStateProvider();
  
  const [conversations, setConversations] = useState([]);
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [activeChat, setActiveChat] = useState(null);
  
  // Active chat details
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [validationError, setValidationError] = useState("");
  
  const chatFeedRef = useRef(null);

  // Fetch all conversations
  const fetchConversations = async (silent = false) => {
    if (!userInfo) return;
    try {
      if (!silent) setConversationsLoading(true);
      const { data } = await axios.get(GET_CONVERSATIONS, { withCredentials: true });
      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Error fetching conversations:", error);
    } finally {
      if (!silent) setConversationsLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    if (!userInfo) {
      router.push("/");
    } else {
      fetchConversations();
    }
  }, [userInfo]);

  // Polling conversations list
  useEffect(() => {
    if (!userInfo) return;
    const interval = setInterval(() => {
      fetchConversations(true);
    }, 10000);
    return () => clearInterval(interval);
  }, [userInfo]);

  // Fetch messages for active chat
  const fetchActiveChatMessages = async (silent = false) => {
    if (!activeChat || !userInfo) return;
    try {
      if (!silent) setMessagesLoading(true);
      
      const isSeller = userInfo.role === "FREELANCER";
      const url = activeChat.type === "GIG" && isSeller && activeChat.buyerId
        ? `${GET_MESSAGES}/${activeChat.referenceId}?buyerId=${activeChat.buyerId}`
        : activeChat.type === "DIRECT"
        ? `${GET_MESSAGES}/${activeChat.referenceId}?isUser=true`
        : `${GET_MESSAGES}/${activeChat.referenceId}`;

      const { data } = await axios.get(url, { withCredentials: true });
      setMessages(data.messages || []);
    } catch (error) {
      console.error("Error fetching messages for active chat:", error);
    } finally {
      if (!silent) setMessagesLoading(false);
    }
  };

  // Load messages when active chat changes
  useEffect(() => {
    if (activeChat) {
      fetchActiveChatMessages();
      // Reset unread count locally when opened
      setConversations(prev => 
        prev.map(c => c.threadKey === activeChat.threadKey ? { ...c, unreadCount: 0 } : c)
      );
    } else {
      setMessages([]);
    }
  }, [activeChat]);

  // Polling active chat messages
  useEffect(() => {
    if (!activeChat || !userInfo) return;
    const interval = setInterval(() => {
      fetchActiveChatMessages(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [activeChat, messages.length]);

  // Autoscroll to bottom (localized to container, preventing window scroll)
  useEffect(() => {
    if (chatFeedRef.current) {
      chatFeedRef.current.scrollTo({
        top: chatFeedRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages, messagesLoading]);

  // Send message
  const sendMessage = async () => {
    if (!messageText.trim().length || !activeChat) return;
    try {
      setValidationError("");
      const url = activeChat.type === "DIRECT"
        ? `${ADD_MESSAGE}/${activeChat.referenceId}?isUser=true`
        : `${ADD_MESSAGE}/${activeChat.referenceId}`;
      const response = await axios.post(
        url,
        { 
          message: messageText.trim(), 
          recipentId: activeChat.otherUser?.id 
        },
        { withCredentials: true }
      );
      if (response.status === 201) {
        setMessages([...messages, response.data.message]);
        setMessageText("");
        // Update last message in sidebar
        setConversations(prev => 
          prev.map(c => c.threadKey === activeChat.threadKey 
            ? { 
                ...c, 
                lastMessage: { 
                  text: response.data.message.text, 
                  createdAt: response.data.message.createdAt,
                  senderId: userInfo.id 
                } 
              } 
            : c
          )
        );
      }
    } catch (err) {
      console.error("Error sending message:", err);
      setValidationError(
        err.response?.data?.error || 
        err.response?.data || 
        "Failed to send message due to platform restrictions."
      );
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  function formatTime(timestamp) {
    const date = new Date(timestamp);
    let hours = date.getHours();
    let minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours %= 12;
    hours = hours || 12;
    minutes = minutes < 10 ? "0" + minutes : minutes;
    return `${hours}:${minutes} ${ampm}`;
  }

  function formatRelativeTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }

  return (
    <div className="min-h-[85vh] bg-[#FCFCFC] py-6 px-4 sm:px-6 lg:px-8">
      <Head>
        <title>Messages | InnerCloud Inbox</title>
        <meta name="description" content="Manage your conversations and pre-sales inquiries on InnerCloud." />
      </Head>

      <div className="max-w-6xl mx-auto bg-white border border-gray-200 rounded-3xl shadow-xl flex overflow-hidden h-[80vh]">
        
        {/* Left Pane - Conversation List */}
        <div className="w-80 md:w-96 border-r border-gray-200 flex flex-col shrink-0">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between shrink-0 bg-white">
            <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
              <FiMail className="text-[#F97316]" /> Conversations
            </h1>
            {conversations.length > 0 && (
              <span className="bg-orange-100 text-[#F97316] text-xs font-bold px-2 py-0.5 rounded-full">
                {conversations.filter(c => c.unreadCount > 0).length} active
              </span>
            )}
          </div>

          <div className="flex-grow overflow-y-auto divide-y divide-gray-50">
            {conversationsLoading ? (
              <div className="h-full flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F97316]"></div>
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-12 h-12 bg-gray-50 text-gray-400 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-gray-100">
                  <FiMessageSquare className="w-6 h-6" />
                </div>
                <h5 className="font-bold text-gray-800 text-sm mb-1">No chats yet</h5>
                <p className="text-gray-400 text-xs leading-relaxed max-w-[200px] mx-auto">
                  When you contact sellers or receive pre-sales inquiries, they will appear here.
                </p>
              </div>
            ) : (
              conversations.map((convo) => {
                const isActive = activeChat?.threadKey === convo.threadKey;
                return (
                  <div
                    key={convo.threadKey}
                    onClick={() => setActiveChat(convo)}
                    className={`flex items-start gap-3.5 p-4 cursor-pointer transition-all hover:bg-orange-50/20 relative ${
                      isActive ? "bg-orange-50/30" : ""
                    }`}
                  >
                    {/* Active highlight bar */}
                    {isActive && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#F97316]" />
                    )}

                    {/* Avatar */}
                    <div className="relative h-11 w-11 rounded-full overflow-hidden border border-gray-200 bg-gray-55 shrink-0">
                      {convo.otherUser?.profileImage ? (
                        <img
                          src={`${HOST}/${convo.otherUser.profileImage}`}
                          alt="avatar"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = "/placeholder-avatar.png";
                          }}
                        />
                      ) : (
                        <div className="h-full w-full bg-orange-100 text-[#F97316] font-bold text-sm flex items-center justify-center">
                          {(convo.otherUser?.fullName?.[0] || convo.otherUser?.username?.[0] || "U").toUpperCase()}
                        </div>
                      )}
                    </div>

                    {/* Meta & Summary */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-bold text-xs text-gray-800 truncate pr-2">
                          {convo.otherUser?.fullName || "User"}
                        </h4>
                        <span className="text-[9px] text-gray-405 font-medium whitespace-nowrap">
                          {formatRelativeTime(convo.lastMessage.createdAt)}
                        </span>
                      </div>
                      
                      {/* Topic reference (Order, Gig or Direct) */}
                      <span className="inline-flex items-center gap-1 text-[9px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                        {convo.type === "ORDER" ? (
                          <>
                            <FiShoppingBag className="w-2.5 h-2.5" /> Order
                          </>
                        ) : convo.type === "DIRECT" ? (
                          <>
                            <FiUser className="w-2.5 h-2.5" /> Direct Message
                          </>
                        ) : (
                          <>
                            <FiUser className="w-2.5 h-2.5" /> Gig pre-sales
                          </>
                        )}
                      </span>

                      <p className={`text-[11px] truncate leading-relaxed ${
                        convo.unreadCount > 0 && convo.lastMessage.senderId !== userInfo.id 
                          ? "font-extrabold text-gray-900" 
                          : "text-gray-500 font-medium"
                      }`}>
                        {convo.lastMessage.text}
                      </p>
                    </div>

                    {/* Unread badge */}
                    {convo.unreadCount > 0 && (
                      <span className="bg-[#F97316] text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0 shadow-sm animate-pulse">
                        {convo.unreadCount}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane - Chat Window */}
        <div className="flex-grow flex flex-col bg-gray-50/30">
          {activeChat ? (
            <>
              {/* Active Chat Header */}
              <div className="bg-white border-b border-gray-100 p-4 px-6 flex items-center justify-between shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-10 rounded-full overflow-hidden border border-gray-200 bg-gray-50">
                    {activeChat.otherUser?.profileImage ? (
                      <img
                        src={`${HOST}/${activeChat.otherUser.profileImage}`}
                        alt="avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full bg-[#F97316]/10 text-[#F97316] font-bold text-sm flex items-center justify-center">
                        {(activeChat.otherUser?.fullName?.[0] || activeChat.otherUser?.username?.[0] || "U").toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-gray-800 leading-tight">
                      {activeChat.otherUser?.fullName || "User"}
                    </h4>
                    <span className="text-[10px] text-gray-400 font-medium">@{activeChat.otherUser?.username}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider bg-gray-50 border border-gray-100 px-3 py-1 rounded-full">
                    {activeChat.title}
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-bold bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                    <FiLock className="w-3 h-3 text-gray-450" />
                    <span>Secure Chat</span>
                  </div>
                </div>
              </div>

              {/* Safety Warning Banner */}
              <div className="bg-orange-50/70 border-b border-orange-100/50 p-3 px-6 flex items-start gap-2 shrink-0">
                <FiAlertTriangle className="text-orange-500 w-4 h-4 mt-0.5 shrink-0" />
                <p className="text-[10px] text-orange-800 leading-relaxed font-semibold">
                  To protect your account, never share external contacts or pay outside InnerCloud.
                </p>
              </div>

              {/* Chat Feed */}
              <div ref={chatFeedRef} className="flex-grow p-6 overflow-y-auto space-y-4">
                {messagesLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F97316]"></div>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isSender = message.senderId === userInfo.id;
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isSender ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm text-xs relative ${
                            isSender
                              ? "bg-[#F97316] text-white rounded-tr-none"
                              : "bg-white text-gray-800 border border-gray-150 rounded-tl-none"
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap">{message.text}</p>
                          
                          <div className="flex items-center justify-end gap-1 mt-1 text-[9px] opacity-75">
                            <span>{formatTime(message.createdAt)}</span>
                            {isSender && (
                              <span>
                                <BsCheckAll className={`w-3.5 h-3.5 ${message.isRead ? "text-blue-200" : "text-white"}`} />
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                {/* End mark */}
              </div>

              {/* Error Alert Display */}
              {validationError && (
                <div className="mx-6 mt-2 p-3 bg-rose-50 border border-rose-100 text-rose-700 text-[10px] font-semibold rounded-xl flex items-center justify-between shadow-sm shrink-0">
                  <span className="leading-relaxed">{validationError}</span>
                  <button 
                    onClick={() => setValidationError("")} 
                    className="text-rose-500 hover:text-rose-700 font-extrabold text-xs ml-4 shrink-0 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Message Input Area */}
              <div className="p-4 px-6 border-t border-gray-100 shrink-0 bg-white">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    className="flex-grow rounded-full border border-gray-200 py-3 px-5 focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent text-xs transition-all bg-gray-50 focus:bg-white"
                    placeholder="Type your message..."
                    name="message"
                    onChange={(e) => setMessageText(e.target.value)}
                    value={messageText}
                    onKeyPress={handleKeyPress}
                  />
                  <button
                    type="submit"
                    disabled={!messageText.trim().length}
                    className="bg-[#F97316] hover:bg-[#EA580C] disabled:bg-gray-100 text-white disabled:text-gray-400 rounded-full p-3 transition-all shadow-md active:scale-95 duration-200 shrink-0"
                    onClick={sendMessage}
                  >
                    <FaRegPaperPlane className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-gray-50/20">
              <div className="w-16 h-16 bg-white border border-gray-100 text-gray-300 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                <FiMessageSquare className="w-8 h-8 text-gray-400" />
              </div>
              <h4 className="font-extrabold text-gray-800 text-base mb-1">Select a Conversation</h4>
              <p className="text-gray-400 text-xs max-w-xs leading-relaxed">
                Choose a contact from the sidebar list to see the discussion history and reply.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Messages;
