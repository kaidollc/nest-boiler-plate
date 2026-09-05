'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const currencies = [
        { name: 'PKR', isActive: true, code: 'PKR' },
        { name: 'USD', isActive: true, code: 'USD' },
        { name: 'EUR', isActive: true, code: 'EUR' },
        { name: 'GBP', isActive: true, code: 'GBP' },
        { name: 'AED', isActive: true, code: 'AED' },
        ];

        await queryInterface.bulkInsert('currency', currencies);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('currency', {}, {});
  }
};
