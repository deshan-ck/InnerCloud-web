import React, { useEffect, useState } from "react";
import Link from "next/link";
import { IoSearchOutline } from "react-icons/io5";
import { useRouter } from "next/router";
import Image from "next/image";
import { useCookies } from "react-cookie";
import axios from "axios";
import { GET_USER_INFO, GET_UNREAD_COUNT_ROUTE, GET_UNREAD_MESSAGES, HOST } from "../utils/constants";
import ContextMenu from "./ContextMenu";
import { useStateProvider } from "../context/StateContext";
import { reducerCases } from "../context/constants";
import { FiBell, FiMessageSquare } from "react-icons/fi";
import NotificationDropdown from "./NotificationDropdown";

function Navbar() {
  const [cookies] = useCookies();
  const router = useRouter();
  const [navFixed, setNavFixed] = useState(false);
  const [searchData, setSearchData] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
  const [{ showLoginModal, showSignupModal, isSeller, userInfo }, dispatch] =
    useStateProvider();

  // Notification States
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);

  const fetchUnreadCount = async () => {
    if (!cookies.jwt || !userInfo) return;
    try {
      const response = await axios.get(GET_UNREAD_COUNT_ROUTE, {
        withCredentials: true,
      });
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Error fetching unread count:", error);
    }
  };

  const fetchUnreadMessagesCount = async () => {
    if (!cookies.jwt || !userInfo) return;
    try {
      const { data } = await axios.get(GET_UNREAD_MESSAGES, {
        withCredentials: true,
      });
      setUnreadMessagesCount(data.messages?.length || 0);
    } catch (error) {
      console.error("Error fetching unread messages count:", error);
    }
  };

  useEffect(() => {
    if (userInfo) {
      fetchUnreadCount();
      fetchUnreadMessagesCount();
      const interval = setInterval(() => {
        fetchUnreadCount();
        fetchUnreadMessagesCount();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [userInfo]);

  useEffect(() => {
    const clickListener = () => {
      if (isNotificationDropdownOpen) setIsNotificationDropdownOpen(false);
    };
    if (isNotificationDropdownOpen) {
      window.addEventListener("click", clickListener);
    }
    return () => {
      window.removeEventListener("click", clickListener);
    };
  }, [isNotificationDropdownOpen]);

  const handleLogin = () => {
    if (showSignupModal) {
      dispatch({
        type: reducerCases.TOGGLE_SIGNUP_MODAL,
        showSignupModal: false,
      });
    }
    dispatch({
      type: reducerCases.TOGGLE_LOGIN_MODAL,
      showLoginModal: true,
    });
  };

  const handleSignup = () => {
    if (showLoginModal) {
      dispatch({
        type: reducerCases.TOGGLE_LOGIN_MODAL,
        showLoginModal: false,
      });
    }
    dispatch({
      type: reducerCases.TOGGLE_SIGNUP_MODAL,
      showSignupModal: true,
    });
  };

  const links = [
    { linkName: "How it works", handler: "/#how-it-works", type: "link" },
    { linkName: "Categories", handler: "/#categories", type: "link" },
    { linkName: "Popular categories", handler: "/#popular-categories", type: "link" },
    { linkName: "Sign in", handler: handleLogin, type: "button" },
    { linkName: "Get Started", handler: handleSignup, type: "button2" },
  ];

  useEffect(() => {
    if (router.pathname === "/") {
      const positionNavbar = () => {
        window.pageYOffset > 0 ? setNavFixed(true) : setNavFixed(false);
      };
      window.addEventListener("scroll", positionNavbar);
      return () => window.removeEventListener("scroll", positionNavbar);
    } else {
      setNavFixed(true);
    }
  }, [router.pathname]);

  const handleOrdersNavigate = () => {
    if (isSeller) {
      router.push("/seller/orders");
    } else {
      router.push("/buyer/requests");
    }
  };

  useEffect(() => {
    if (cookies.jwt && !userInfo) {
      const getUserInfo = async () => {
        try {
          const { data } = await axios.post(
            GET_USER_INFO,
            {},
            { withCredentials: true }
          );

          const user = data.user || data;
          let projectedUserInfo = { ...user };
          if (user.image) {
            projectedUserInfo = {
              ...projectedUserInfo,
              imageName: HOST + "/" + user.image,
            };
          }
          dispatch({
            type: reducerCases.SET_USER,
            userInfo: projectedUserInfo,
          });


          setIsLoaded(true);
          console.log({ user });
          if (user.isProfileSet === false) {
            router.push("/profile");
          }
        } catch (err) {
          console.log(err);
          setIsLoaded(true);
        }
      };

      getUserInfo();
    } else {
      setIsLoaded(true);
    }
  }, [cookies, userInfo, dispatch]);
  const [isContextMenuVisible, setIsContextMenuVisible] = useState(false);
  useEffect(() => {
    const clickListener = (e) => {
      e.stopPropagation();

      if (isContextMenuVisible) setIsContextMenuVisible(false);
    };
    if (isContextMenuVisible) {
      window.addEventListener("click", clickListener);
    }
    return () => {
      window.removeEventListener("click", clickListener);
    };
  }, [isContextMenuVisible]);
  const ContextMenuData = [
    {
      name: "Profile",
      callback: (e) => {
        e.stopPropagation();

        setIsContextMenuVisible(false);
        router.push("/profile");
      },
    },
    ...(!isSeller ? [
      {
        name: "My Orders",
        callback: (e) => {
          e.stopPropagation();
          setIsContextMenuVisible(false);
          router.push("/buyer/orders");
        },
      },
      {
        name: "My Favorites",
        callback: (e) => {
          e.stopPropagation();
          setIsContextMenuVisible(false);
          router.push("/favourite");
        },
      },
    ] : []),
    ...(isSeller ? [
      {
        name: "Seller Dashboard",
        callback: (e) => {
          e.stopPropagation();

          setIsContextMenuVisible(false);
          router.push("/seller");
        },
      },
      {
        name: "Freelancer Profile",
        callback: (e) => {
          e.stopPropagation();

          setIsContextMenuVisible(false);
          router.push("/seller/freelancer-profile");
        },
      },
      {
        name: "My Portfolio",
        callback: (e) => {
          e.stopPropagation();

          setIsContextMenuVisible(false);
          router.push("/seller/portfolio");
        },
      },
      {
        name: "My Gigs",
        callback: (e) => {
          e.stopPropagation();

          setIsContextMenuVisible(false);
          router.push("/seller/gigs");
        },
      },
    ] : []),
    {
      name: "Logout",
      callback: (e) => {
        e.stopPropagation();

        setIsContextMenuVisible(false);
        router.push("/logout");
      },
    },
  ];

  return (
    <>
      {isLoaded && (
        <nav
          className={`w-full px-8 md:px-16 lg:px-24 flex justify-between items-center py-4 top-0 z-30 transition-all duration-300 ${navFixed || userInfo
            ? "fixed bg-white border-b border-gray-200 shadow-sm"
            : "absolute bg-transparent border-transparent"
            }`}
        >
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/">
              <Image
                src={navFixed || userInfo ? "/innercloud-logo.png" : "/innercloud-logo-white.png"}
                alt="InnerCloud"
                width={280}
                height={79}
                className="cursor-pointer"
                priority
              />
            </Link>
          </div>

          {/* Search Bar - Hidden when not scrolled and no user */}
          <div
            className={`flex-1 max-w-2xl mx-8 transition-opacity duration-300 ${navFixed || userInfo ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
          >
            <div className="relative">
              <input
                type="text"
                placeholder="Search for services or freelancers..."
                className="w-full py-3 px-5 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent transition-all"
                value={searchData}
                onChange={(e) => setSearchData(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    router.push(`/search?q=${encodeURIComponent(searchData)}`);
                    setSearchData("");
                  }
                }}
              />
              <button
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-[#F97316] hover:bg-[#EA580C] text-white p-2 rounded-md transition-colors"
                onClick={() => {
                  router.push(`/search?q=${encodeURIComponent(searchData)}`);
                  setSearchData("");
                }}
              >
                <IoSearchOutline className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          {!userInfo ? (
            <ul className="flex gap-6 items-center flex-shrink-0">
              {links.map(({ linkName, handler, type }) => {
                return (
                  <li
                    key={linkName}
                    className={`${navFixed ? "text-gray-700" : "text-white"
                      } font-medium hover:text-[#F97316] transition-colors`}
                  >
                    {type === "link" && (
                      <Link href={handler} className="whitespace-nowrap">
                        {linkName}
                      </Link>
                    )}
                    {type === "button" && (
                      <button onClick={handler} className="whitespace-nowrap hover:underline">
                        {linkName}
                      </button>
                    )}
                    {type === "button2" && (
                      <button
                        onClick={handler}
                        className={`border-2 text-md font-semibold py-2 px-5 rounded-lg whitespace-nowrap ${navFixed
                          ? "border-[#F97316] text-[#F97316] bg-white"
                          : "border-white text-white bg-transparent"
                          } hover:bg-[#F97316] hover:text-white hover:border-[#F97316] transition-all duration-300 shadow-sm hover:shadow-md`}
                      >
                        {linkName}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="flex gap-6 items-center flex-shrink-0">
              {userInfo?.role === "ADMIN" && (
                <li
                  className="cursor-pointer text-[#F97316] hover:text-[#EA580C] font-medium transition-colors whitespace-nowrap"
                  onClick={() => router.push("/admin")}
                >
                  Admin Dashboard
                </li>
              )}
              {isSeller && userInfo?.role !== "ADMIN" && (
                <li
                  className="cursor-pointer text-[#F97316] hover:text-[#EA580C] font-medium transition-colors whitespace-nowrap"
                  onClick={() => router.push("/seller/gigs/create")}
                >
                  Create Gig
                </li>
              )}
              {userInfo?.role !== "ADMIN" && (
                <li
                  className="cursor-pointer text-[#F97316] hover:text-[#EA580C] font-medium transition-colors whitespace-nowrap"
                  onClick={handleOrdersNavigate}
                >
                  {isSeller ? "Orders" : "My Requests"}
                </li>
              )}

              {/* Chat Inbox Icon */}
              <li className="relative flex items-center justify-center">
                <button
                  onClick={() => router.push("/messages")}
                  className="p-2 rounded-xl text-gray-500 hover:text-[#F97316] hover:bg-orange-50/50 transition-all"
                  title="Messages"
                >
                  <FiMessageSquare className="w-5 h-5" />
                  {unreadMessagesCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 bg-rose-500 text-white font-extrabold text-[9px] w-4 h-4 rounded-full flex items-center justify-center border border-white animate-pulse">
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>
              </li>

              {/* Notification Bell Icon */}
              <li className="relative flex items-center justify-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsNotificationDropdownOpen(prev => !prev);
                  }}
                  className={`p-2 rounded-xl text-gray-500 hover:text-[#F97316] hover:bg-orange-50/50 transition-all ${
                    isNotificationDropdownOpen ? "text-[#F97316] bg-orange-50/50" : ""
                  }`}
                  title="Notifications"
                >
                  <FiBell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 bg-rose-500 text-white font-extrabold text-[9px] w-4 h-4 rounded-full flex items-center justify-center border border-white animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {isNotificationDropdownOpen && (
                  <NotificationDropdown
                    onClose={() => setIsNotificationDropdownOpen(false)}
                    refreshUnreadCount={fetchUnreadCount}
                  />
                )}
              </li>

              <li
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsContextMenuVisible(true);
                }}
                title="Profile"
              >
                {userInfo?.image ? (
                  <div className="relative h-10 w-10 rounded-full ring-2 ring-gray-200 hover:ring-[#F97316] transition-all overflow-hidden">
                    <Image
                      src={userInfo.image.startsWith('http') ? userInfo.image : `${HOST}/${userInfo.image}`}
                      alt="Profile"
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="bg-[#F97316] h-10 w-10 flex items-center justify-center rounded-full relative ring-2 ring-gray-200 hover:ring-[#EA580C] transition-all">
                    <span className="text-xl text-white font-semibold">
                      {userInfo &&
                        userInfo?.email &&
                        userInfo?.email.split("")[0].toUpperCase()}
                    </span>
                  </div>
                )}
              </li>
            </ul>
          )}
          {isContextMenuVisible && <ContextMenu data={ContextMenuData} />}
        </nav>
      )}
    </>
  );
}

export default Navbar;
