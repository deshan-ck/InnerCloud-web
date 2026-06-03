import { reducerCases } from "./constants";

// Load initial seller mode from localStorage
const getInitialSellerMode = () => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('isSeller');
    return saved === 'true';
  }
  return false;
};

export const initialState = {
  userInfo: undefined,
  showLoginModal: false,
  showSignupModal: false,
  isSeller: getInitialSellerMode(),
  gigData: undefined,
  hasOrdered: false,
  reloadReviews: false,
};

const reducer = (state, action) => {
  switch (action.type) {
    case reducerCases.SET_USER:
      const userIsSeller = action.userInfo ? action.userInfo.role === "FREELANCER" : false;
      if (typeof window !== 'undefined') {
        localStorage.setItem('isSeller', userIsSeller.toString());
      }
      return {
        ...state,
        userInfo: action.userInfo,
        isSeller: userIsSeller,
      };
    case reducerCases.TOGGLE_LOGIN_MODAL:
      return {
        ...state,
        showLoginModal: action.showLoginModal,
      };
    case reducerCases.TOGGLE_SIGNUP_MODAL:
      return {
        ...state,
        showSignupModal: action.showSignupModal,
      };
    case reducerCases.CLOSE_AUTH_MODAL:
      return {
        ...state,
        showSignupModal: false,
        showLoginModal: false,
      };
    case reducerCases.SWITCH_MODE:
      const newIsSeller = !state.isSeller;
      // Persist to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('isSeller', newIsSeller.toString());
      }
      return {
        ...state,
        isSeller: newIsSeller,
      };
    case reducerCases.SET_GIG_DATA:
      return {
        ...state,
        gigData: action.gigData,
      };

    case reducerCases.HAS_USER_ORDERED_GIG:
      return {
        ...state,
        hasOrdered: action.hasOrdered,
      };
    case reducerCases.ADD_REVIEW:
      return {
        ...state,
        gigData: {
          ...state.gigData,
          reviews: [...state.gigData.reviews, action.newReview],
        },
      };
    default:
      return state;
  }
};

export default reducer;
