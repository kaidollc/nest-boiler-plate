'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const countries = [      
      { name: 'Pakistan' },      
    ];

    await queryInterface.bulkInsert('country', countries);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('country', {}, {});
  }
};
