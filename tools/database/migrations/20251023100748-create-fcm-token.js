"use strict";

const { getAuditColumns, getAuditIndexes } = require('../audit-columns');

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable(
      "fcm_token",
      {
        id: {
          type: Sequelize.BIGINT,
          primaryKey: true,
          autoIncrement: true,
        },
        user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'user', key: 'id' } },
        fcm_token: {
          type: Sequelize.TEXT,
          allowNull: true,
        },
        platformType: {
          type: Sequelize.ENUM(
            "ios",
            "android",
            "web",
            "windows",
            "linux",
            "fuchsia"
          ),
          allowNull: true,
        },
        deviceId: {
          type: Sequelize.STRING(255),
          allowNull: true,
        },
        voipToken: {
          type: Sequelize.STRING(100),
          allowNull: true,
        },
        // Audit columns for created_by, updated_by, created_at, updated_at, and deleted_at
        ...getAuditColumns(Sequelize, true),
      },
      {
        Sequelize,
        tableName: "fcm_token",
        timestamps: false,
        indexes: [
          {
            name: "PRIMARY",
            unique: true,
            using: "BTREE",
            fields: [{ name: "id" }],
          },
          {
            name: "user_id",
            using: "BTREE",
            fields: [
              { name: "user_id" },
            ]
          },
        ],
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("fcm_token");
  },
};
