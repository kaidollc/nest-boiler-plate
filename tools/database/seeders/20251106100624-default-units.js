'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('unit', [
      { id: 1, name: 'gram', description: 'Used for small weight items like spices, sugar, etc.' },
      { id: 2, name: 'kilogram', description: 'Used for bulk weight items like rice, flour, fruits, etc.' },
      { id: 3, name: 'milliliter', description: 'Used for small liquid quantities like sauces, oils, etc.' },
      { id: 4, name: 'litre', description: 'Used for larger liquid quantities like milk, juices, etc.' },
      { id: 5, name: 'piece', description: 'Used for individual items like eggs, bananas, etc.' },
      { id: 6, name: 'pack', description: 'Used for packaged items like snack packs, tissue boxes, etc.' },
      { id: 7, name: 'dozen', description: 'Used for grouped items like eggs or donuts.' },
      { id: 8, name: 'bunch', description: 'Used for grouped produce like bananas, coriander, or spinach.' },
      { id: 9, name: 'box', description: 'Used for boxed items like cereal, tea, or frozen meals.' },
      { id: 10, name: 'bottle', description: 'Used for bottled liquids like water, oil, or soda.' },
      { id: 11, name: 'can', description: 'Used for canned goods like beans, soup, or soda.' },
      { id: 12, name: 'jar', description: 'Used for jarred items like pickles, sauces, or jams.' },
      { id: 13, name: 'sachet', description: 'Used for small packets like ketchup, shampoo, or spices.' },
      { id: 14, name: 'tray', description: 'Used for items like meat, eggs, or bakery goods sold in trays.' },
      { id: 15, name: 'roll', description: 'Used for items like tissue rolls, foil, or cling wrap.' },
      { id: 16, name: 'strip', description: 'Used for items like chewing gum or medication strips.' },
      { id: 17, name: 'bar', description: 'Used for chocolate, soap, or energy bars.' },
      { id: 18, name: 'tub', description: 'Used for ice cream, yogurt, or margarine.' },
      { id: 19, name: 'pouch', description: 'Used for resealable or flexible packaging like baby food or snacks.' },
      { id: 20, name: 'stick', description: 'Used for butter sticks, deodorant, or glue sticks.' }
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('unit', null, {});
  }
};
