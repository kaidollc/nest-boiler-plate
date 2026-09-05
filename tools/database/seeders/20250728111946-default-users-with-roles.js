'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('user', [
      {
        id: 1,
        username: 'saasadmin',
        email: null,
        password: '$2b$10$OMCtU3mkLwwN/pioLzX5ze2JIVpjJTQZ2.prDseL2JmN.Hv8Az5Cy', //123456
        email_verified: true,
        failed_attempts: 0,
        last_failed_attempt: null,
        account_locked_until: null,
        mfa_enabled: false,
        mfa_methods: JSON.stringify({
          enabled_methods: [],
          preferred_method: null,
          verification_status: { sms: false, email: false },
          last_used: { sms: null, email: null }
        }),
        mfa_secret: null,
        mfa_verification_code: null,
        mfa_code_expiry: null,
        mfa_verified: true,
        createdBy_type: 'seed'
      },
      {
        id: 2,
        username: 'admin',
        email: null,
        password: '$2b$10$OMCtU3mkLwwN/pioLzX5ze2JIVpjJTQZ2.prDseL2JmN.Hv8Az5Cy', //123456
        email_verified: true,
        failed_attempts: 0,
        last_failed_attempt: null,
        account_locked_until: null,
        mfa_enabled: false,
        mfa_methods: JSON.stringify({
          enabled_methods: [],
          preferred_method: null,
          verification_status: { sms: false, email: false },
          last_used: { sms: null, email: null }
        }),
        mfa_secret: null,
        mfa_verification_code: null,
        mfa_code_expiry: null,
        mfa_verified: true,
        createdBy_type: 'seed'
      }
    ]);
    await queryInterface.bulkInsert('role', [
      {
        id: 1,
        name: 'SaasAdmin',
        description: 'Super user with access to everything',
        createdAt: new Date(),
        createdBy: 1,
      },
      {
        id: 2,
        name: 'Admin',
        description: 'Tenant admin with full access',
        createdAt: new Date(),
        createdBy: 1,
      },
      {
        id: 3,
        name: 'Recipient',
        description: 'Recipient who will receive grocery at discounted rates. Request for groceries.',
        createdAt: new Date(),
        createdBy: 1,
      },
      {
        id: 4,
        name: 'Donor',
        description: 'Who will donate items.',
        createdAt: new Date(),
        createdBy: 1,
      }
    ]);
    await queryInterface.bulkInsert('user_role', [
      {
        id: 1,
        user_id: 1,
        role_id: 1,
        createdAt: new Date(),
        createdBy: 1,
      },
      {
        id: 2,
        user_id: 2,
        role_id: 2,
        createdAt: new Date(),
        createdBy: 1,
      }
    ]);
    await queryInterface.bulkInsert('user_profile', [
      {
        id: 1,
        user_id: 1,
        first_name: 'SaaS',
        last_name: 'Admin',
        createdAt: new Date(),
        createdBy: 1,
      },
      {
        id: 2,
        user_id: 2,
        first_name: 'Rehen Sehen',
        last_name: 'Admin',
        createdAt: new Date(),
        createdBy: 1,
      }
    ]);
  },

  async down(queryInterface, Sequelize) {
    // Don't delete these roles during rollback
  }
};
