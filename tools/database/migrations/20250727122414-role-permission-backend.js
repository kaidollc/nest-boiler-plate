'use strict';

const { getAuditColumns, getAuditIndexes } = require('../audit-columns');

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('role_permission_backend', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      role_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'role', key: 'id' } },
      route_backend_id: { type: Sequelize.SMALLINT, allowNull: false, references: { model: 'route_backend', key: 'id' } },
      permission: { type: Sequelize.TINYINT, allowNull: false, comment: 'bitmask: 1=read, 2=create, 4=edit, 8=delete, 15=all' },
      // --- Add audit columns using the helper ---
      ...getAuditColumns(Sequelize, false),
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('role_permission_backend');
  }
};