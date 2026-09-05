var reportsRoutes = [];

// =========================
// MISCELLANEOUS ROUTES
// =========================
var miscellaneousRoutes = [
  {
    id: 48,
    label: "Notifications",
    module: "Notifications",
    path: "notifications",
    action: "16",
    metadata: { "allowedApis": ["notifications", "countUnreadNotifications", "notifications"] },
    createdAt: new Date(),
  },
  {
    id: 1,
    label: "Dashboard",
    module: "Dashboard",
    path: "dashboard",
    action: "16",
    metadata: { "allowedApis": ["locations", "dashboardStats", "lowStockItems", "trendingItems", "countUnreadNotifications", "notifications"] },
    createdAt: new Date(),
  },
];

// =========================
// MOBILE APP FRONTEND ROUTES
// =========================
var mobileAppRoutes = [
  // =========================
  // AUTH OPERATIONS
  // =========================
  {
    id: 100,
    label: "Login",
    module: "Auth",
    path: "auth/login",
    action: "1",
    metadata: { allowedApis: ["login"] },
    createdAt: new Date(),
  },
  {
    id: 101,
    label: "Force Change Password",
    module: "Auth",
    path: "auth/force-change-password",
    action: "1",
    metadata: { allowedApis: ["forceChangePassword"] },
    createdAt: new Date(),
  },
  {
    id: 102,
    label: "Reset Password",
    module: "Auth",
    path: "auth/reset-password",
    action: "1",
    metadata: { allowedApis: ["resetPassword"] },
    createdAt: new Date(),
  },  
  {
    id: 104,
    label: "Verify OTP",
    module: "Auth",
    path: "auth/verify-otp",
    action: "1",
    metadata: { allowedApis: ["verifyOtp"] },
    createdAt: new Date(),
  },
  {
    id: 105,
    label: "Save FCM Token",
    module: "Auth",
    path: "auth/save-fcm-token",
    action: "1",
    metadata: { allowedApis: ["saveFcmToken"] },
    createdAt: new Date(),
  },
  {
    id: 106,
    label: "Remove FCM Token",
    module: "Auth",
    path: "auth/remove-fcm-token",
    action: "1",
    metadata: { allowedApis: ["removeFcmToken"] },
    createdAt: new Date(),
  },

  // =========================
  // PROFILE OPERATIONS
  // =========================
  {
    id: 800,
    label: "Update User Profile",
    module: "Profile",
    path: "profile",
    action: "8",
    metadata: { allowedApis: ["updateUserProfile"] },
    createdAt: new Date(),
  },

  // =========================
  // NOTIFICATIONS OPERATIONS
  // =========================
  {
    id: 900,
    label: "Get Notifications",
    module: "Notifications",
    path: "notifications",
    action: "2",
    metadata: { allowedApis: ["getNotifications"] },
    createdAt: new Date(),
  },
  {
    id: 901,
    label: "Mark Notification As Read",
    module: "Notifications",
    path: "notifications/:id/read",
    action: "8",
    metadata: { allowedApis: ["markNotificationAsRead"] },
    createdAt: new Date(),
  },
  {
    id: 902,
    label: "Count Unread Notifications",
    module: "Notifications",
    path: "notifications/unread/count",
    action: "2",
    metadata: { allowedApis: ["countUnreadNotifications"] },
    createdAt: new Date(),
  },
  {
    id: 903,
    label: "Mark All Notifications As Read",
    module: "Notifications",
    path: "notifications/read-all",
    action: "8",
    metadata: { allowedApis: ["markAllNotificationsAsRead"] },
    createdAt: new Date(),
  },
];


module.exports = {
  reportsRoutes,
  mobileAppRoutes,
  miscellaneousRoutes,
  async up() { },
  async down() { }
}