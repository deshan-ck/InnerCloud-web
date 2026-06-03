import { useCookies } from "react-cookie";
import { LOGIN_ROUTE, SIGNUP_ROUTE } from "../utils/constants";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { MdFacebook } from "react-icons/md";
import { useRouter } from "next/router";
import { useStateProvider } from "../context/StateContext";
import { reducerCases } from "../context/constants";
import Link from "next/link";

function AuthWrapper({ type }) {
  const [cookies, setCookies] = useCookies();
  const [{ showLoginModal, showSignupModal }, dispatch] = useStateProvider();
  const router = useRouter();

  const [values, setValues] = useState({
    email: "",
    password: "",
    role: "BUYER",
    isOrganization: false,
    organizationName: "",
    firstName: "",
    lastName: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value, type: inputType, checked } = e.target;
    setValues({
      ...values,
      [name]: inputType === "checkbox" ? checked : value,
    });
    setError(""); // Clear error when user types
  };

  const validateForm = () => {
    const { email, password, role, isOrganization, organizationName, firstName, lastName, phone } = values;

    if (type === "signup") {
      if (!firstName || !lastName || !phone) {
        setError("First name, last name, and phone number are required");
        return false;
      }
    }

    if (!email || !password) {
      setError("Email and password are required");
      return false;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address");
      return false;
    }

    if (type === "signup") {
      if (password.length < 8) {
        setError("Password must be at least 8 characters");
        return false;
      }

      if (!/[A-Z]/.test(password)) {
        setError("Password must contain at least one uppercase letter");
        return false;
      }

      if (!/[a-z]/.test(password)) {
        setError("Password must contain at least one lowercase letter");
        return false;
      }

      if (!/\d/.test(password)) {
        setError("Password must contain at least one number");
        return false;
      }

      if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        setError("Password must contain at least one special character");
        return false;
      }

      if (isOrganization && !organizationName) {
        setError("Organization name is required");
        return false;
      }
    }

    return true;
  };

  const handleClick = async () => {
    console.log("handleClick called", { type, values });
    if (!validateForm()) {
      console.log("Validation failed");
      return;
    }

    console.log("Validation passed, making API call");
    setLoading(true);
    setError("");

    try {
      const { email, password, role, isOrganization, organizationName, firstName, lastName, phone } = values;

      if (type === "login") {
        const { data } = await axios.post(
          LOGIN_ROUTE,
          { email, password },
          { withCredentials: true }
        );

        // Cookie is now set by backend as httpOnly
        dispatch({ type: reducerCases.CLOSE_AUTH_MODAL });

        if (data.user) {
          dispatch({ type: reducerCases.SET_USER, userInfo: data.user });
          // Redirect based on role
          if (data.user.role === "ADMIN") {
            router.push("/admin/dashboard");
          } else if (data.user.role === "FREELANCER") {
            router.push("/seller");
          } else {
            router.push("/buyer/orders");
          }
        }
      } else {
        const signupData = {
          email,
          password,
          role,
          isOrganization,
          firstName,
          lastName,
          phone,
        };

        if (isOrganization) {
          signupData.organizationName = organizationName;
        }

        const { data } = await axios.post(SIGNUP_ROUTE, signupData, {
          withCredentials: true,
        });

        setError("");
        alert(data.message || "Registration successful! Please check your email to verify your account.");
        
        // Close modal and show login
        dispatch({
          type: reducerCases.TOGGLE_SIGNUP_MODAL,
          showSignupModal: false,
        });
        dispatch({
          type: reducerCases.TOGGLE_LOGIN_MODAL,
          showLoginModal: true,
        });
      }
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data?.error || err.response?.data || "An error occurred. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed top-0 left-0 z-[100] w-full h-full">
      <div
        className="h-full w-full backdrop-blur-md bg-black bg-opacity-50 flex items-center justify-center"
        id="blur-div"
        onClick={() => dispatch({ type: reducerCases.CLOSE_AUTH_MODAL })}
      >
        <div
          className="relative z-[101] bg-white flex flex-col justify-between items-center rounded-lg shadow-2xl w-[90%] max-w-md h-[550px]"
          id="auth-modal"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col justify-center items-center p-6 gap-3 w-full h-full">
            <h3 className="text-2xl font-bold text-gray-800">
              {type === "login" ? "Welcome Back!" : "Join InnerCloud"}
            </h3>
            <p className="text-gray-600 text-center">
              {type === "login"
                ? "Login to access your account"
                : null}
            </p>

            {/* Role Selection - Only for Signup */}
            {type === "signup" && (
              <div className="w-full">
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  I want to:
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setValues({ ...values, role: "BUYER" })}
                    className={`flex-1 p-2 border-2 rounded-lg transition-all ${
                      values.role === "BUYER"
                        ? "border-[#F97316] bg-orange-50 text-[#F97316]"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    <div className="font-semibold text-sm">Hire</div>
                    <div className="text-xs text-gray-600">Find freelancers</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setValues({ ...values, role: "FREELANCER" })}
                    className={`flex-1 p-2 border-2 rounded-lg transition-all ${
                      values.role === "FREELANCER"
                        ? "border-[#F97316] bg-orange-50 text-[#F97316]"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    <div className="font-semibold text-sm">Work</div>
                    <div className="text-xs text-gray-600">Offer services</div>
                  </button>
                </div>
              </div>
            )}

            {/* Organization Option - Only for Buyers during Signup */}
            {type === "signup" && values.role === "BUYER" && (
              <div className="w-full">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isOrganization"
                    checked={values.isOrganization}
                    onChange={handleChange}
                    className="w-4 h-4 text-[#F97316] rounded focus:ring-[#F97316]"
                  />
                  <span className="text-sm text-gray-700">
                    I'm registering as an organization
                  </span>
                </label>
              </div>
            )}

            {/* Organization Name - Show if organization is selected */}
            {type === "signup" && values.isOrganization && (
              <div className="w-full">
                <input
                  type="text"
                  name="organizationName"
                  placeholder="Organization Name"
                  className="border border-gray-300 p-2.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent text-sm"
                  onChange={handleChange}
                  value={values.organizationName}
                />
              </div>
            )}

            <div className="flex flex-col gap-3 w-full">
              {type === "signup" ? (
                <>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      name="firstName"
                      placeholder="First Name"
                      className="border border-gray-300 p-2.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={values.firstName}
                    />
                    <input
                      type="text"
                      name="lastName"
                      placeholder="Last Name"
                      className="border border-gray-300 p-2.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={values.lastName}
                    />
                  </div>
                  <div className="flex gap-3">
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Phone Number"
                      className="border border-gray-300 p-2.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={values.phone}
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="Email Address"
                      className="border border-gray-300 p-2.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent text-sm"
                      onChange={handleChange}
                      value={values.email}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleClick();
                        }
                      }}
                    />
                  </div>
                </>
              ) : (
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  className="border border-gray-300 p-2.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent text-sm"
                  onChange={handleChange}
                  value={values.email}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleClick();
                    }
                  }}
                />
              )}
              <div className="relative w-full">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="border border-gray-300 p-2.5 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316] focus:border-transparent pr-12 text-sm"
                  name="password"
                  onChange={handleChange}
                  value={values.password}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleClick();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 text-sm"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {type === "login" && (
                <div className="flex justify-end">
                  <Link href="/forgot-password">
                    <span className="text-sm text-[#F97316] hover:text-[#EA580C] cursor-pointer">
                      Forgot Password?
                    </span>
                  </Link>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <button
                className="bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold rounded-lg p-2.5 w-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-1"
                onClick={handleClick}
                type="button"
                disabled={loading}
              >
                {loading ? "Please wait..." : type === "login" ? "Login" : "Sign Up"}
              </button>
            </div>

            {type === "signup" && (
              <p className="text-xs text-gray-500 text-center">
                By signing up, you agree to our Terms of Service and Privacy Policy
              </p>
            )}
          </div>

          <div className="py-3 w-full flex items-center justify-center border-t border-gray-200">
            <span className="text-sm text-gray-700">
              {type === "login" ? (
                <>
                  Not a member yet?&nbsp;
                  <span
                    className="text-[#F97316] hover:text-[#EA580C] cursor-pointer font-semibold transition-colors"
                    onClick={() => {
                      dispatch({
                        type: reducerCases.TOGGLE_SIGNUP_MODAL,
                        showSignupModal: true,
                      });
                      dispatch({
                        type: reducerCases.TOGGLE_LOGIN_MODAL,
                        showLoginModal: false,
                      });
                    }}
                  >
                    Join Now
                  </span>
                </>
              ) : (
                <>
                  Already a member?&nbsp;
                  <span
                    className="text-[#F97316] hover:text-[#EA580C] cursor-pointer font-semibold transition-colors"
                    onClick={() => {
                      dispatch({
                        type: reducerCases.TOGGLE_SIGNUP_MODAL,
                        showSignupModal: false,
                      });
                      dispatch({
                        type: reducerCases.TOGGLE_LOGIN_MODAL,
                        showLoginModal: true,
                      });
                    }}
                  >
                    Login Now
                  </span>
                </>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthWrapper;
