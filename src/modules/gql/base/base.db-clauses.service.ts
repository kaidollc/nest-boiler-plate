import { Order } from 'sequelize';

export const orderByClauses = {
  nameAsc: ['name'],
  orderBy: (orderByColumn: string, direction: 'DESC' | 'ASC') =>
    <Order>[[orderByColumn, direction]],
  orderByMultiple: (
    columns: Array<{ column: string; direction: 'ASC' | 'DESC' }>,
  ) => <Order>columns.map((c) => [c.column, c.direction]),
};
