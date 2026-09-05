'use strict';

const { getAuditColumns, getAuditIndexes } = require('../audit-columns');

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('role', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: Sequelize.STRING(100), unique: true, allowNull: false },
      description: { type: Sequelize.STRING(500), allowNull: true },
      // --- Add audit columns using the helper ---
      ...getAuditColumns(Sequelize, true),
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('role');
  }
};
