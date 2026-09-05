'use strict';

const { getAuditColumns, getAuditIndexes } = require('../audit-columns');

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      'notification',
      {
        id: {
          type: Sequelize.BIGINT,
          primaryKey: true,
          autoIncrement: true,
        },
        user_id: { type: Sequelize.INTEGER, allowNull: true, references: { model: 'user', key: 'id' } },
        title: {
          type: Sequelize.STRING(255),
          allowNull: true,
        },
        message: {
          type: Sequelize.TEXT,
          allowNull: true,
        },
        isShowable: {
          type: Sequelize.BOOLEAN,
          allowNull: true,
          defaultValue: true,
        },
        redirectAction: {
          type: Sequelize.ENUM('donation', 'orderCreated', 'orderDelivered', 'cart', 'item', 'profile', 'service'),
          allowNull: true,
        },
        redirectId: {
          type: Sequelize.CHAR(36),
          allowNull: true,
        },
        isRead: {
          type: Sequelize.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        // Audit columns for created_by, updated_by, created_at, updated_at, and deleted_by, deleted_at
        ...getAuditColumns(Sequelize, true),
      },
      {
        Sequelize,
        tableName: 'notification',
        timestamps: false,
        indexes: [
          {
            name: 'PRIMARY',
            unique: true,
            using: 'BTREE',
            fields: [{ name: 'id' }],
          },
          {
            name: "user_id",
            using: "BTREE",
            fields: [
              { name: "user_id" },
            ]
          },
        ],
      },
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('notification');
  },
};
