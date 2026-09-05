'use strict';
const { Sequelize } = require('sequelize');

/**
 * Returns an object containing common audit column definitions for Sequelize migrations.
 * @param {import('sequelize').DataTypes} DataTypes The Sequelize DataTypes object.
 * @param {string} userIdType The Sequelize DataType for user IDs (e.g., 'INTEGER', 'UUID', 'STRING').
 * @param {string} userTableName The name of the user table (e.g., 'users', 'users').
 * @param {boolean} includeDeletedBy Whether to include the 'deletedBy' column.
 * @returns {object} An object containing column definitions.
 */
function getAuditColumns(DataTypes, includeDeletedBy = true) {
  const userIdType = 'INTEGER'; // Or 'UUID', 'STRING', etc., matching your User ID type
  const userTableName = 'user'; // Your User table name

  const auditColumns = {
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.literal('CURRENT_TIMESTAMP')
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null
    },
    createdBy: {
      type: DataTypes[userIdType], // Use bracket notation for dynamic type
      allowNull: true,
      references: {
        model: userTableName,
        key: 'id'
      },
      onUpdate: 'SET NULL',
      onDelete: 'SET NULL'
    },
    updatedBy: {
      type: DataTypes[userIdType], // Use bracket notation for dynamic type
      allowNull: true,
      references: {
        model: userTableName,
        key: 'id'
      },
      onUpdate: 'SET NULL',
      onDelete: 'SET NULL'
    }
  };

  if (includeDeletedBy) {
    auditColumns.deletedAt = {
      type: DataTypes.DATE,
      allowNull: true
    };
    auditColumns.deletedBy = {
      type: DataTypes[userIdType], // Use bracket notation for dynamic type
      allowNull: true,
      references: {
        model: userTableName,
        key: 'id'
      },
      onUpdate: 'SET NULL',
      onDelete: 'SET NULL'
    };
  }

  return auditColumns;
}

/**
 * Returns an array of index definitions for audit columns.
 * @param {string} tableName The name of the table to create indexes on.
 * @param {boolean} includeDeletedBy Whether to include the 'deletedBy' index.
 * @returns {Array<object>} An array of index definitions.
 */
function getAuditIndexes(tableName, includeDeletedBy = true) {
  const indexes = [
    { fields: ['createdBy'], name: `${tableName}_created_by_idx`, unique: false },
    { fields: ['updatedBy'], name: `${tableName}_updated_by_idx`, unique: false },
    { fields: ['deletedAt'], name: `${tableName}_deleted_at_idx`, unique: false } // Good to index deletedAt
  ];

  if (includeDeletedBy) {
    indexes.push({ fields: ['deletedBy'], name: `${tableName}_deleted_by_idx`, unique: false });
  }
  return indexes;
}

module.exports = {
  getAuditColumns,
  getAuditIndexes
};