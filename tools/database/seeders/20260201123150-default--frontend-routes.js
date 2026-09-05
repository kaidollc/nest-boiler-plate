"use strict";

/** @type {import("sequelize-cli").Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert("route_frontend",
      [
        {
          id: 1,
          label: "Dashboard",
          module: "Dashboard",
          path: "dashboard",
          action: "16",
          metadata: JSON.stringify({ "allowedApis": ["dashboardStats", "lowStockItems", "trendingItems", "countUnreadNotifications", "notifications"] }),
          createdAt: new Date(),
        },
        {
          id: 37,
          label: "Location",
          module: "Location",
          path: "location",
          action: "16",
          metadata: JSON.stringify({ "allowedApis": ["createLocation", "updateLocation", "removeLocation", "locations", "countUnreadNotifications", "notifications"] }),
          createdAt: new Date(),
        },
        {
          id: 38,
          label: "Staff Users",
          module: "RBAC",
          path: "user-management/staff-users",
          action: "16",
          metadata: JSON.stringify({ "allowedApis": ["staffUsers", "getUserForAdmin", "registerUser", "updateUserProfile", "lkpRoles", "resetPassword", "deleteUser", "countUnreadNotifications", "notifications"] }),
          createdAt: new Date(),
        },

      ]);
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete("People", null, {});
     */
  }
};
