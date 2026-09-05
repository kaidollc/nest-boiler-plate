'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const [countries] = await queryInterface.sequelize.query(`
      SELECT countryId, name FROM country;
    `);

    const countryMap= {};

    for (const c of countries) {
      countryMap[c.name] = c.countryId;
    }

    const states = [
      { name: 'Sindh', countryId: countryMap['Pakistan'] },
      { name: 'Punjab', countryId: countryMap['Pakistan'] },
      { name: 'Balochistan', countryId: countryMap['Pakistan'] },
      { name: 'KPK', countryId: countryMap['Pakistan'] },
    ];

    await queryInterface.bulkInsert('state', states);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('state', {}, {});
  }
};
