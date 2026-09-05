'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('route_backend', {
      id: { type: Sequelize.SMALLINT, primaryKey: true, autoIncrement: true },
      label: { type: Sequelize.STRING(100), allowNull: true, comment: 'Human-readable name' },
      module: { type: Sequelize.STRING(100), allowNull: true },
      path: { type: Sequelize.STRING(255), allowNull: false, comment: 'backend route' }, 
      metadata: { type: Sequelize.JSON, allowNull: true, comment: 'use for tags, nesting, grouping, filtering' },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')},
      updatedAt: { type: Sequelize.DATE, allowNull: true, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')}
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('route_backend');
  }
};
