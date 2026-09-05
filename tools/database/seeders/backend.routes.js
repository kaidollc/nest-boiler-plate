/* Backend Routes/Operations seeder file for Mobile App */
/* This file maps all backend GraphQL operations with role-based access control */
/* Path values use the @Query/@Mutation name attribute if defined, otherwise the function name */

const mobileAppBackendRoutes = [
  // =========================
  // AUTH OPERATIONS
  // =========================
  {
    id: 100,
    label: "Login",
    path: "login",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
  {
    id: 101,
    label: "Force Change Password",
    path: "forceChangePassword",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
  {
    id: 102,
    label: "Reset Password",
    path: "resetPassword",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
  {
    id: 103,
    label: "Self Register Recipient",
    path: "selfRegisterRecipient",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
  {
    id: 104,
    label: "Verify OTP",
    path: "verifyOtp",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
  {
    id: 105,
    label: "Save FCM Token",
    path: "saveFcmToken",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
  {
    id: 106,
    label: "Remove FCM Token",
    path: "removeFcmToken",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },

  // =========================
  // NOTIFICATIONS OPERATIONS
  // =========================
  {
    id: 909,
    label: "Get Notifications",
    path: "notifications",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
  {
    id: 910,
    label: "Mark Notification As Read",
    path: "markNotificationAsRead",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
  {
    id: 911,
    label: "Count Unread Notifications",
    path: "countUnreadNotifications",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
  {
    id: 912,
    label: "Mark Unread Notifications",
    path: "markUnreadNotifications",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
  {
    id: 913,
    label: "Mark All Notifications As Read",
    path: "markAllNotificationsAsRead",
    metadata: { roles: [3, 4, 5] },
    createdAt: new Date(),
  },
];

module.exports = {
  mobileAppBackendRoutes,
  up: async (queryInterface, Sequelize) => {
  },
  down: async (queryInterface, Sequelize) => {
  },
};
