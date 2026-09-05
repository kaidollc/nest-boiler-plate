'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    //assign all routes to 1 & 2 (SaasAdmin & Admin)
    const routeIds = (await queryInterface.sequelize.query(
      "SELECT id FROM route_frontend ORDER BY id",
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    )).map(row => row.id);
    const roleRouteMappings = [];
    [1, 2].forEach(roleId => {
      routeIds.forEach(routeId => {
        roleRouteMappings.push({ role_id: roleId, route_frontend_id: routeId, permission: 16, createdAt: new Date() });
      });
    });
    await queryInterface.bulkInsert('role_permission_frontend', roleRouteMappings);
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
  }
};
