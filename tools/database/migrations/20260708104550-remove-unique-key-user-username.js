'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeIndex('user', 'username');
    await queryInterface.removeIndex('user', 'email');
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addIndex('user', ['username'], {
      unique: true,
      name: 'user_username_unique'
    });
  }
};
