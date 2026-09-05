'use strict';

const { getAuditColumns, getAuditIndexes } = require('../audit-columns');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('unit', {
      id: {
        type: Sequelize.SMALLINT,
        primaryKey: true,
        autoIncrement: true
      },
      name: {
        type: Sequelize.STRING(200),
        allowNull: false,
        comment: 'e.g., kg, bottle, liter'
      },
      description: {
        type: Sequelize.STRING(500),
        allowNull: true
      },
      ...getAuditColumns(Sequelize, true),
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('unit');
  }
};