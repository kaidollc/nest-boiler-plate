'use strict';

const { Op } = require('sequelize');
const { getAuditColumns, getAuditIndexes } = require('../audit-columns');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      party_id: { type: Sequelize.INTEGER, allowNull: true },//move reference in a separate file after all migrations are done
      username: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      email: {
        type: Sequelize.STRING(100),
        unique: true
      },
      password: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      email_verified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      phone_verified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      // Failed login tracking
      failed_attempts: {
        type: Sequelize.TINYINT,
        allowNull: false,
        defaultValue: 0,
      },
      last_failed_attempt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      account_locked_until: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      // Multi-factor authentication (MFA)
      mfa_enabled: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      mfa_methods: {
        type: Sequelize.JSON, // Stores methods like ["sms", "email", "whatsapp"]
        comment: `{
                    "enabled_methods": ["sms", "email", "whatsapp"],
                    "preferred_method": "email",
                    "verification_status": {
                      "sms": false,
                      "email": true,
                      "whatsapp": false
                    },
                    "last_used": {
                      "sms": null,
                      "email": "2025-06-18T12:30:00Z",
                      "whatsapp": null
                    }
                  }`
      },
      mfa_secret: {
        type: Sequelize.TEXT, // Used for TOTP-based authentication
      },
      mfa_verification_code: {
        type: Sequelize.STRING(10), // Temporary MFA code
      },
      mfa_code_expiry: {
        type: Sequelize.DATE
      },
      mfa_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },

      status: {
        type: Sequelize.ENUM('active', 'disabled', 'pending', 'passwordReset'),
        defaultValue: 'active',
        allowNull: false,
      },
      createdBy_type: {
        type: Sequelize.ENUM('user', 'self', 'seed'),
        allowNull: false,
      },
      // --- Add audit columns using the helper ---
      ...getAuditColumns(Sequelize, true),
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('user');
  }
};
