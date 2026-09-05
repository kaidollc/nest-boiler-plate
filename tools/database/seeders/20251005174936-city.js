'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const [states] = await queryInterface.sequelize.query(`
      SELECT stateId, name FROM state;
    `);

    const stateMap = {};
    for (const s of states) {
      stateMap[s.name] = s.stateId;
    }

    const cities = [
      { name: 'Karachi', stateId: stateMap['Sindh'] },
    ];

    await queryInterface.bulkInsert('city', cities);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('city', {}, {});
  }
};
