import React, { useEffect, useState, useRef } from "react";
import { FaRegPaperPlane } from "react-icons/fa";
import { FiAlertTriangle, FiLock, FiInfo } from "react-icons/fi";
import { BsCheckAll } from "react-icons/bs";
import axios from "axios";
import { ADD_MESSAGE, GET_MESSAGES, HOST } from "../../utils/constants";
import { useRouter } from "next/router";
import { useStateProvider } from "../../context/StateContext";
import Image from "next/image";

function MessageContainer() {
  const router = useRouter();
  const { orderId, buyerId } = router.query;
  const [{ userInfo }] = useStateProvider();
  
  const [recipentId, setRecipentId] = useState(undefined);
  const [recipientProfile, setRecipientProfile] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState([]);
  const [validationError, setValidationError] = useState("");
  
  const chatFeedRef = useRef(null);

  useEffect(() => {
    const getMessages = async () => {
      try {
        const url = buyerId 
          ? `${GET_MESSAGES}/${orderId}?buyerId=${buyerId}` 
          : `${GET_MESSAGES}/${orderId}`;

        const {
          data: { messages: dataMessages, recipentId: recipent, recipient: recUser },
        } = await axios.get(url, {
          withCredentials: true,
        });
        setMessages(dataMessages || []);
        setRecipentId(recipent);
        setRecipientProfile(recUser || null);
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    };
    if (orderId && userInfo) {
      getMessages();
    }
  }, [orderId, userInfo, buyerId]);

  // Autoscroll to bottom (localized to container, preventing window scroll)
  useEffect(() => {
    if (chatFeedRef.current) {
      chatFeedRef.current.scrollTo({
        top: chatFeedRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages]);

  function formatTime(timestamp) {
    const date = new Date(timestamp);
    let hours = date.getHours();
    let minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours %= 12;
    hours = hours || 12;
    minutes = minutes < 10 ? "0" + minutes : minutes;
    const formattedTime = `${hours}:${minutes} ${ampm}`;
    return formattedTime;
  }

  const sendMessage = async () => {
    if (messageText.trim().length) {
      try {
        setValidationError("");
        const response = await axios.post(
          `${ADD_MESSAGE}/${orderId}`,
          { message: messageText.trim(), recipentId },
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

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 py-10 px-4">
      <div className="w-full max-w-4xl bg-white border border-gray-100 rounded-3xl shadow-xl flex flex-col overflow-hidden h-[75vh]">
        
        {/* Chat Header */}
        <div className="bg-white border-b border-gray-100 p-4 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            {recipientProfile ? (
              <>
                {recipientProfile.profileImage ? (
                  <div className="relative h-10 w-10 rounded-full overflow-hidden border border-gray-200">
                    <Image
                      src={`${HOST}/${recipientProfile.profileImage}`}
                      alt="recipient"
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="bg-[#F97316]/10 text-[#F97316] h-10 w-10 flex items-center justify-center rounded-full font-bold">
                    {(recipientProfile.fullName?.[0] || recipientProfile.username?.[0] || "U").toUpperCase()}
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-gray-800 leading-tight">
                    {recipientProfile.fullName}
                  </h4>
                  <p className="text-xs text-gray-400">@{recipientProfile.username}</p>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <div className="bg-gray-100 h-10 w-10 rounded-full flex items-center justify-center">
                  <span className="text-gray-400">💬</span>
                </div>
                <h4 className="font-bold text-gray-800">Inbox Chat</h4>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-1.5 text-xs text-gray-400 font-bold bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
            <FiLock className="w-3.5 h-3.5" />
            <span>End-to-End Secure</span>
          </div>
        </div>

        {/* Safety Warning Banner */}
        <div className="bg-orange-50/70 border-b border-orange-100/50 p-3.5 px-6 flex items-start gap-2.5 shrink-0">
          <FiAlertTriangle className="text-orange-500 w-5 h-5 mt-0.5 shrink-0" />
          <p className="text-xs text-orange-800 leading-relaxed font-semibold">
            To keep your account safe, never share emails, phone numbers, or social handles. Keep all work and transactions on InnerCloud.
          </p>
        </div>

        {/* Chat Feed */}
        <div ref={chatFeedRef} className="flex-grow p-6 overflow-y-auto bg-gray-50/50 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 bg-white border border-gray-100 text-gray-300 rounded-full flex items-center justify-center mb-4 shadow-sm">
                <FiInfo className="w-8 h-8 text-gray-400" />
              </div>
              <h4 className="font-bold text-gray-800 mb-1">Start a Conversation</h4>
              <p className="text-gray-400 text-xs max-w-xs leading-relaxed">
                Type your inquiry below to begin. Remember to adhere to the safety guidelines.
              </p>
            </div>
          ) : (
            messages.map((message) => {
              const isSender = message.senderId === userInfo.id;
              return (
                <div
                  key={message.id}
                  className={`flex ${isSender ? "justify-end" : "justify-start"} animate-fade-in`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm text-sm relative ${
                      isSender
                        ? "bg-[#F97316] text-white rounded-tr-none"
                        : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
                    }`}
                  >
                    <p className="leading-relaxed whitespace-pre-wrap">{message.text}</p>
                    
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] opacity-75">
                      <span>{formatTime(message.createdAt)}</span>
                      {isSender && (
                        <span>
                          <BsCheckAll className={`w-4 h-4 ${message.isRead ? "text-blue-200" : "text-white"}`} />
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
          <div className="mx-6 mt-3 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-2xl flex items-center justify-between shadow-sm shrink-0">
            <span className="leading-relaxed">{validationError}</span>
            <button 
              onClick={() => setValidationError("")} 
              className="text-rose-500 hover:text-rose-700 font-extrabold text-sm ml-4 shrink-0 transition-colors"
            >
              ✕
            </button>
          </div>
        )}

        {/* Input Footer Area */}
        <div className="p-4 px-6 border-t border-gray-100 shrink-0 bg-white">
          <div className="flex items-center gap-3">
            <input
              type="text"
              className="flex-grow rounded-full border border-gray-300 py-3 px-5 focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent text-sm transition-all bg-gray-50 focus:bg-white"
              placeholder="Type your message..."
              name="message"
              onChange={(e) => setMessageText(e.target.value)}
              value={messageText}
              onKeyPress={handleKeyPress}
            />
            <button
              type="submit"
              disabled={!messageText.trim().length}
              className="bg-[#F97316] hover:bg-[#EA580C] disabled:bg-gray-100 text-white disabled:text-gray-400 rounded-full p-3.5 transition-all shadow-md active:scale-95 duration-200 shrink-0"
              onClick={sendMessage}
            >
              <FaRegPaperPlane className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default MessageContainer;
