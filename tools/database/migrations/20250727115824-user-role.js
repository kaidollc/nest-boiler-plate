'use strict';

const { getAuditColumns, getAuditIndexes } = require('../audit-columns');

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user_role', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'user', key: 'id' } },
      role_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'role', key: 'id' } },
      // --- Add audit columns using the helper ---
      ...getAuditColumns(Sequelize, true),
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('user_role');
  }
};