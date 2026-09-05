'use strict';

const { getAuditColumns, getAuditIndexes } = require('../audit-columns');

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('role_permission_frontend', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      role_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'role', key: 'id' } },
      route_frontend_id: { type: Sequelize.SMALLINT, allowNull: false, references: { model: 'route_frontend', key: 'id' } },
      permission: { type: Sequelize.TINYINT, allowNull: false, comment: 'bitmask: 1=read, 2=create, 4=edit, 8=delete, 15=all' },
      // --- Add audit columns using the helper ---
      ...getAuditColumns(Sequelize, true),
      
    });
    // Add the composite unique index here 
    await queryInterface.addIndex('role_permission_frontend', 
      { name: 'unique_role_route', unique: true, fields: ['role_id', 'route_frontend_id'], });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('role_permission_frontend');
  }
};