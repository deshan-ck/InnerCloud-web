import { useStateProvider } from "../context/StateContext";
import { reducerCases } from "../context/constants";
import { useRouter } from "next/router";
import React, { useEffect } from "react";
import { useCookies } from "react-cookie";
import axios from "axios";
import { HOST } from "../utils/constants";

function Logout() {
  const [cookies, setCookies, removeCookie] = useCookies();
  const [{}, dispatch] = useStateProvider();

  const router = useRouter();
  useEffect(() => {
    const performLogout = async () => {
      try {
        // Call backend logout endpoint for audit logging
        if (cookies.jwt) {
          await axios.post(
            `${HOST}/api/auth/logout`,
            {},
            { withCredentials: true }
          );
        }
      } catch (error) {
        console.error("Logout error:", error);
      } finally {
        // Clear local state regardless of API call result
        removeCookie("jwt");
        dispatch({ type: reducerCases.SET_USER, userInfo: undefined });
        setTimeout(() => {
          window.location.href = window.location.origin;
        }, 1000);
      }
    };
    
    performLogout();
  }, [removeCookie, dispatch, router, cookies]);
  
  return (
    <div className="h-[80vh] flex items-center px-20 pt-20 flex-col">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#F97316]"></div>
        <h1 className="text-4xl text-center text-gray-800 font-bold">
          Logging out...
        </h1>
        <p className="text-gray-600 text-lg">You are being redirected to the main page.</p>
      </div>
    </div>
  );
}

export default Logout;
