import "../globals.css";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import AuthWrapper from "../components/AuthWrapper";

import Head from "next/head";
import { useRouter } from "next/router";
import { useCookies } from "react-cookie";
import { useEffect } from "react";
import { StateProvider } from "../context/StateContext";
import reducer, { initialState } from "../context/StateReducers";
import { useStateProvider } from "../context/StateContext";
import { reducerCases } from "../context/constants";
import axios from "axios";
import { GET_USER_INFO } from "../utils/constants";

function AppContent({ Component, pageProps }) {
  const router = useRouter();
  const [cookies] = useCookies();
  const [{ showLoginModal, showSignupModal, userInfo }, dispatch] = useStateProvider();

  // Load user info on app mount if JWT exists
  useEffect(() => {
    const getUserInfo = async () => {
      if (cookies.jwt && !userInfo) {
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
          console.error("Failed to fetch user info:", error);
        }
      }
    };
    getUserInfo();
  }, [cookies.jwt, userInfo, dispatch]);

  useEffect(() => {
    if (
      router.pathname.includes("/seller") ||
      router.pathname.includes("/buyer") ||
      (router.pathname.includes("/admin") && router.pathname !== "/admin")
    ) {
      if (!cookies.jwt) {
        router.push("/");
      }
    }
  }, [cookies, router]);

  const isAdminRoute = router.pathname.startsWith("/admin");

  return (
    <>
      <Head>
        <link rel="shortcut icon" href="/logo-icon.png" />
        <title>InnerCloud</title>
      </Head>
      <div className="relative flex flex-col h-screen justify-between">
        {!isAdminRoute && <Navbar />}
        <div
          className={`${
            !isAdminRoute && (router.pathname !== "/" || userInfo) ? "mt-28" : ""
          } mb-auto w-full mx-auto`}
        >
          <Component {...pageProps} />
        </div>
        {!isAdminRoute && <Footer />}
      </div>
      {(showLoginModal || showSignupModal) && (
        <AuthWrapper type={showLoginModal ? "login" : "signup"} />
      )}
    </>
  );
}

export default function App({ Component, pageProps }) {
  return (
    <StateProvider initialState={initialState} reducer={reducer}>
      <AppContent Component={Component} pageProps={pageProps} />
    </StateProvider>
  );
}
