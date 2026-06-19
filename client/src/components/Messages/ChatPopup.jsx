import React, { useEffect, useState, useRef } from "react";
import { FaRegPaperPlane, FaTimes, FaMinus } from "react-icons/fa";
import { FiAlertTriangle, FiLock, FiInfo } from "react-icons/fi";
import { BsCheckAll } from "react-icons/bs";
import axios from "axios";
import { ADD_MESSAGE, GET_MESSAGES, HOST } from "../../utils/constants";
import { useStateProvider } from "../../context/StateContext";
import Image from "next/image";

function ChatPopup({ gigId, seller, onClose, isUser = false }) {
  const [{ userInfo }] = useStateProvider();
  const [recipientId, setRecipientId] = useState(seller?.id || undefined);
  const [recipientProfile, setRecipientProfile] = useState(seller || null);
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState([]);
  const [validationError, setValidationError] = useState("");
  const [loading, setLoading] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  
  const chatFeedRef = useRef(null);

  // Initial load of messages
  useEffect(() => {
    const getMessages = async () => {
      try {
        const url = isUser ? `${GET_MESSAGES}/${gigId}?isUser=true` : `${GET_MESSAGES}/${gigId}`;
        const {
          data: { messages: dataMessages, recipentId: recipent, recipient: recUser },
        } = await axios.get(url, {
          withCredentials: true,
        });
        setMessages(dataMessages || []);
        if (recipent) setRecipientId(recipent);
        if (recUser) setRecipientProfile(recUser);
      } catch (err) {
        console.error("Error fetching messages:", err);
      } finally {
        setLoading(false);
      }
    };
    if (gigId && userInfo) {
      getMessages();
    }
  }, [gigId, userInfo, isUser]);

  // Polling for live updates every 4 seconds
  useEffect(() => {
    if (!gigId || !userInfo || isMinimized) return;

    const interval = setInterval(async () => {
      try {
        const url = isUser ? `${GET_MESSAGES}/${gigId}?isUser=true` : `${GET_MESSAGES}/${gigId}`;
        const {
          data: { messages: dataMessages },
        } = await axios.get(url, {
          withCredentials: true,
        });
        if (dataMessages && dataMessages.length !== messages.length) {
          setMessages(dataMessages);
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [gigId, userInfo, messages.length, isMinimized, isUser]);

  // Autoscroll to bottom (localized to container, preventing window scroll)
  useEffect(() => {
    if (chatFeedRef.current) {
      chatFeedRef.current.scrollTo({
        top: chatFeedRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages, isMinimized]);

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

  const sendMessage = async () => {
    if (messageText.trim().length) {
      try {
        setValidationError("");
        const url = isUser ? `${ADD_MESSAGE}/${gigId}?isUser=true` : `${ADD_MESSAGE}/${gigId}`;
        const response = await axios.post(
          url,
          { message: messageText.trim(), recipentId: recipientId },
          { withCredentials: true }
        );
        if (response.status === 201) {
          setMessages([...messages, response.data.message]);
          setMessageText("");
        }
      } catch (err) {
        console.error("Error sending message:", err);
        setValidationError(
          err.response?.data?.error || 
          err.response?.data || 
          "Failed to send message due to platform restrictions."
        );
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (isMinimized) {
    return (
      <div 
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-6 right-6 z-[9999] bg-gradient-to-r from-orange-500 to-[#F97316] text-white px-5 py-3.5 rounded-full shadow-2xl flex items-center gap-3 cursor-pointer hover:scale-105 transition-all duration-300 font-bold text-sm animate-slide-up"
      >
        <div className="relative w-7 h-7 rounded-full overflow-hidden border border-white/20 bg-white/10 flex items-center justify-center shrink-0">
          {recipientProfile?.profileImage ? (
            <Image
              src={`${HOST}/${recipientProfile.profileImage}`}
              alt="recipient"
              fill
              className="object-cover"
            />
          ) : (
            <span className="text-white text-xs font-bold">
              {(recipientProfile?.fullName?.[0] || recipientProfile?.username?.[0] || "U").toUpperCase()}
            </span>
          )}
        </div>
        <span>Chat with {recipientProfile?.fullName || "Seller"}</span>
        <span className="bg-white/20 text-[10px] px-2 py-0.5 rounded-full">Open</span>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-[9999] w-[370px] h-[500px] bg-white border border-gray-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-up select-none">
      
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-orange-500 to-[#F97316] text-white p-4 px-5 flex items-center justify-between shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 rounded-full overflow-hidden border-2 border-white/20 bg-white/10">
            {recipientProfile?.profileImage ? (
              <Image
                src={`${HOST}/${recipientProfile.profileImage}`}
                alt="recipient"
                fill
                className="object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center font-bold text-lg text-white">
                {(recipientProfile?.fullName?.[0] || recipientProfile?.username?.[0] || "U").toUpperCase()}
              </div>
            )}
            <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-400 ring-2 ring-white" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm leading-tight tracking-wide">
              {recipientProfile?.fullName || "Seller"}
            </h4>
            <p className="text-[10px] text-orange-100 font-medium">@{recipientProfile?.username || "username"}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsMinimized(true)}
            className="text-white/80 hover:text-white transition-colors p-1"
            title="Minimize"
          >
            <FaMinus className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors p-1"
            title="Close"
          >
            <FaTimes className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Safety Warning Banner */}
      <div className="bg-orange-50/80 border-b border-orange-100/50 p-2.5 px-4 flex items-start gap-2 shrink-0">
        <FiAlertTriangle className="text-orange-500 w-4 h-4 mt-0.5 shrink-0" />
        <p className="text-[9px] text-orange-800 leading-relaxed font-semibold">
          For your safety, never share contact details. Keep all payments & work on InnerCloud.
        </p>
      </div>

      {/* Chat Feed */}
      <div ref={chatFeedRef} className="flex-grow p-4 overflow-y-auto bg-gray-50/50 space-y-3">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#F97316]"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6">
            <div className="w-12 h-12 bg-white border border-gray-100 text-gray-300 rounded-full flex items-center justify-center mb-3 shadow-sm">
              <FiInfo className="w-6 h-6 text-gray-400" />
            </div>
            <h5 className="font-bold text-gray-800 text-sm mb-1">Start a Conversation</h5>
            <p className="text-gray-450 text-[10px] max-w-[200px] leading-relaxed">
              Ask any pre-sales questions about this Gig here.
            </p>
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
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2 shadow-sm text-xs relative ${
                    isSender
                      ? "bg-[#F97316] text-white rounded-tr-none"
                      : "bg-white text-gray-855 border border-gray-100 rounded-tl-none"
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
        <div className="mx-4 mt-2 p-2 bg-rose-50 border border-rose-100 text-rose-700 text-[10px] font-semibold rounded-xl flex items-center justify-between shadow-sm shrink-0">
          <span className="leading-relaxed flex-1 pr-2">{validationError}</span>
          <button 
            onClick={() => setValidationError("")} 
            className="text-rose-500 hover:text-rose-700 font-extrabold text-xs shrink-0 transition-colors"
          >
            ✕
          </button>
        </div>
      )}

      {/* Input Footer Area */}
      <div className="p-3 px-4 border-t border-gray-100 shrink-0 bg-white">
        <div className="flex items-center gap-2">
          <input
            type="text"
            className="flex-grow rounded-full border border-gray-200 py-2.5 px-4 focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent text-xs transition-all bg-gray-50 focus:bg-white"
            placeholder="Type your message..."
            name="message"
            onChange={(e) => setMessageText(e.target.value)}
            value={messageText}
            onKeyPress={handleKeyPress}
          />
          <button
            type="submit"
            disabled={!messageText.trim().length}
            className="bg-[#F97316] hover:bg-[#EA580C] disabled:bg-gray-100 text-white disabled:text-gray-400 rounded-full p-2.5 transition-all shadow-md active:scale-95 duration-200 shrink-0"
            onClick={sendMessage}
          >
            <FaRegPaperPlane className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <style jsx global>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-slide-up {
          animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}

export default ChatPopup;
