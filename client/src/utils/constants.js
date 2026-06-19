export const HOST = process.env.NEXT_PUBLIC_SERVER_URL;
export const API_URL = `${HOST}/api`;
export const IMAGES_URL = `${HOST}/uploads`;

export const AUTH_ROUTES = `${API_URL}/auth`;
export const GIG_ROUTES = `${API_URL}/gigs`;
export const ORDERS_ROUTES = `${API_URL}/orders`;
export const MESSAGES_ROUTES = `${API_URL}/messages`;
export const DASHBOARD_DATA_ROUTES = `${API_URL}/dashboard`;
export const JOB_REQUEST_ROUTES = `${API_URL}/job-requests`;
export const SHORTLIST_ROUTES = `${API_URL}/shortlist`;
export const ORDER_MANAGEMENT_ROUTES = `${API_URL}/order-management`;
export const DISPUTE_ROUTES = `${API_URL}/disputes`;
export const REVIEW_ROUTES = `${API_URL}/reviews`;
export const FREELANCER_ROUTES = `${API_URL}/freelancer`;
export const PORTFOLIO_ROUTES = `${API_URL}/portfolio`;
export const NOTIFICATION_ROUTES = `${API_URL}/notifications`;

export const LOGIN_ROUTE = `${AUTH_ROUTES}/login`;
export const SIGNUP_ROUTE = `${AUTH_ROUTES}/signup`;
export const SOCIAL_LOGIN_ROUTE = `${AUTH_ROUTES}/social-login`;
export const GET_USER_INFO = `${AUTH_ROUTES}/get-user-info`;
export const GET_PUBLIC_USER_PROFILE_ROUTE = (userId) => `${AUTH_ROUTES}/profile/${userId}`;
export const SET_USER_INFO = `${AUTH_ROUTES}/set-user-info`;
export const SET_USER_IMAGE = `${AUTH_ROUTES}/set-user-image`;

export const ADD_GIG_ROUTE = `${GIG_ROUTES}/add`;
export const GET_USER_GIGS_ROUTE = `${GIG_ROUTES}/get-user-gigs`;
export const GET_GIG_DATA = `${GIG_ROUTES}/get-gig-data`;
export const EDIT_GIG_DATA = `${GIG_ROUTES}/edit-gig`;
export const SEARCH_GIGS_ROUTE = `${GIG_ROUTES}/search-gigs`;
export const CHECK_USER_ORDERED_GIG_ROUTE = `${GIG_ROUTES}/check-gig-order`;
export const ADD_REVIEW = `${GIG_ROUTES}/add-review`;

export const CREATE_ORDER = `${ORDERS_ROUTES}/create`;
export const ORDER_SUCCESS_ROUTE = `${ORDERS_ROUTES}/success`;
export const GET_BUYER_ORDERS_ROUTE = `${ORDERS_ROUTES}/get-buyer-orders`;
export const GET_SELLER_ORDERS_ROUTE = `${ORDERS_ROUTES}/get-seller-orders`;

export const GET_MESSAGES = `${MESSAGES_ROUTES}/get-messages`;
export const ADD_MESSAGE = `${MESSAGES_ROUTES}/add-message`;
export const GET_UNREAD_MESSAGES = `${MESSAGES_ROUTES}/unread-messages`;
export const MARK_AS_READ_ROUTE = `${MESSAGES_ROUTES}/mark-as-read`;
export const GET_CONVERSATIONS = `${MESSAGES_ROUTES}/get-conversations`;

export const GET_SELLER_DASHBOARD_DATA = `${DASHBOARD_DATA_ROUTES}/seller`;

// Job Request Routes
export const CREATE_JOB_REQUEST_ROUTE = `${JOB_REQUEST_ROUTES}`;
export const GET_JOB_REQUEST_ROUTE = (id) => `${JOB_REQUEST_ROUTES}/${id}`;
export const GET_PUBLISHED_JOB_REQUESTS_ROUTE = `${JOB_REQUEST_ROUTES}/published`;
export const GET_BUYER_JOB_REQUESTS_ROUTE = `${JOB_REQUEST_ROUTES}`;
export const UPDATE_JOB_REQUEST_ROUTE = (id) => `${JOB_REQUEST_ROUTES}/${id}`;
export const DELETE_JOB_REQUEST_ROUTE = (id) => `${JOB_REQUEST_ROUTES}/${id}`;
export const PUBLISH_JOB_REQUEST_ROUTE = (id) => `${JOB_REQUEST_ROUTES}/${id}/publish`;
export const CLOSE_JOB_REQUEST_ROUTE = (id) => `${JOB_REQUEST_ROUTES}/${id}/close`;
export const CANCEL_JOB_REQUEST_ROUTE = (id) => `${JOB_REQUEST_ROUTES}/${id}/cancel`;
export const APPLY_JOB_REQUEST_ROUTE = (id) => `${JOB_REQUEST_ROUTES}/${id}/apply`;
export const WITHDRAW_JOB_REQUEST_ROUTE = (id) => `${JOB_REQUEST_ROUTES}/${id}/apply`;

// Shortlist Routes
export const GENERATE_SHORTLIST_ROUTE = (id) => `${SHORTLIST_ROUTES}/${id}/generate`;
export const GET_SHORTLIST_ROUTE = (id) => `${SHORTLIST_ROUTES}/${id}`;
export const COMPARE_FREELANCERS_ROUTE = (id) => `${SHORTLIST_ROUTES}/${id}/compare`;
export const SELECT_FREELANCER_ROUTE = (id) => `${SHORTLIST_ROUTES}/${id}/select`;

// Order Management Routes
export const GET_ORDER_DETAILS_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/details`;
export const UPLOAD_ORDER_FILES_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/files`;
export const GET_ORDER_FILES_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/files`;
export const DOWNLOAD_FILE_ROUTE = (fileId) => `${ORDER_MANAGEMENT_ROUTES}/files/${fileId}/download`;
export const DELETE_FILE_ROUTE = (fileId) => `${ORDER_MANAGEMENT_ROUTES}/files/${fileId}`;
export const REQUEST_REVISION_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/revisions`;
export const GET_REVISIONS_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/revisions`;
export const ACCEPT_DELIVERY_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/accept`;
export const UPDATE_ORDER_STATUS_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/status`;
export const SUBMIT_REQUIREMENTS_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/submit-requirements`;
export const EXTEND_REVIEW_TIME_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/extend-review-time`;
export const START_WORK_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/start-work`;

// Dispute Routes
export const CREATE_DISPUTE_ROUTE = `${DISPUTE_ROUTES}`;
export const GET_MY_DISPUTES_ROUTE = `${DISPUTE_ROUTES}/my-disputes`;
export const GET_ALL_DISPUTES_ROUTE = `${DISPUTE_ROUTES}/all`;
export const GET_DISPUTE_DETAILS_ROUTE = (id) => `${DISPUTE_ROUTES}/${id}`;
export const RESOLVE_DISPUTE_ROUTE = (id) => `${DISPUTE_ROUTES}/${id}/resolve`;
export const CLOSE_DISPUTE_ROUTE = (id) => `${DISPUTE_ROUTES}/${id}/close`;

// Review Routes
export const SUBMIT_REVIEW_ROUTE = `${REVIEW_ROUTES}`;
export const GET_MY_REVIEWS_ROUTE = `${REVIEW_ROUTES}/my-reviews`;
export const GET_GIG_REVIEWS_ROUTE = (gigId) => `${REVIEW_ROUTES}/gig/${gigId}`;
export const GET_FREELANCER_REVIEWS_ROUTE = (freelancerId) => `${REVIEW_ROUTES}/freelancer/${freelancerId}`;
export const UPDATE_REVIEW_ROUTE = (id) => `${REVIEW_ROUTES}/${id}`;
export const DELETE_REVIEW_ROUTE = (id) => `${REVIEW_ROUTES}/${id}`;

// Freelancer Routes
export const UPDATE_FREELANCER_PROFILE_ROUTE = `${FREELANCER_ROUTES}/profile`;
export const GET_MY_FREELANCER_PROFILE_ROUTE = `${FREELANCER_ROUTES}/profile/me`;
export const GET_FREELANCER_PROFILE_ROUTE = (userId) => `${FREELANCER_ROUTES}/profile/${userId}`;
export const UPDATE_AVAILABILITY_ROUTE = `${FREELANCER_ROUTES}/availability`;
export const GET_FREELANCER_STATS_ROUTE = `${FREELANCER_ROUTES}/stats`;
export const CHECK_PORTFOLIO_COMPLETION_ROUTE = `${FREELANCER_ROUTES}/portfolio-completion`;

// Portfolio Routes
export const CREATE_PORTFOLIO_ITEM_ROUTE = `${PORTFOLIO_ROUTES}`;
export const GET_MY_PORTFOLIO_ROUTE = `${PORTFOLIO_ROUTES}/my-portfolio`;
export const GET_PORTFOLIO_ITEM_ROUTE = (id) => `${PORTFOLIO_ROUTES}/${id}`;
export const UPDATE_PORTFOLIO_ITEM_ROUTE = (id) => `${PORTFOLIO_ROUTES}/${id}`;
export const DELETE_PORTFOLIO_ITEM_ROUTE = (id) => `${PORTFOLIO_ROUTES}/${id}`;
export const VERIFY_PORTFOLIO_ROUTE = (id) => `${PORTFOLIO_ROUTES}/${id}/verify`;
export const GET_ALL_PORTFOLIO_ITEMS_ROUTE = `${PORTFOLIO_ROUTES}/admin/all`;

// Notification Routes
export const GET_MY_NOTIFICATIONS_ROUTE = `${NOTIFICATION_ROUTES}`;
export const GET_UNREAD_COUNT_ROUTE = `${NOTIFICATION_ROUTES}/unread-count`;
export const MARK_NOTIFICATION_AS_READ_ROUTE = (id) => `${NOTIFICATION_ROUTES}/${id}/read`;
export const MARK_ALL_AS_READ_ROUTE = `${NOTIFICATION_ROUTES}/read-all`;
export const DELETE_NOTIFICATION_ROUTE = (id) => `${NOTIFICATION_ROUTES}/${id}`;
export const DELETE_ALL_READ_ROUTE = `${NOTIFICATION_ROUTES}/read-all`;

// Freelancer Order Management Routes
export const ACCEPT_ORDER_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/accept-order`;
export const REJECT_ORDER_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/reject-order`;
export const UPLOAD_DELIVERY_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/delivery`;
export const RESPOND_TO_REVISION_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/revisions/${id}/respond`;
export const GET_FREELANCER_ORDERS_ROUTE = `${ORDER_MANAGEMENT_ROUTES}/freelancer/orders`;
export const GET_DELIVERY_FILES_ROUTE = (id) => `${ORDER_MANAGEMENT_ROUTES}/${id}/deliveries`;

// Freelancer Dispute Routes
export const RESPOND_TO_DISPUTE_ROUTE = (id) => `${DISPUTE_ROUTES}/${id}/respond`;
export const GET_FREELANCER_DISPUTES_ROUTE = `${DISPUTE_ROUTES}/freelancer/disputes`;
export const GET_DISPUTE_RESPONSES_ROUTE = (id) => `${DISPUTE_ROUTES}/${id}/responses`;
