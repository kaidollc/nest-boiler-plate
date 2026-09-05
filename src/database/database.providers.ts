import { Sequelize } from 'sequelize-typescript';
import { SEQUELIZE, oprioxModels } from './constants';
import { Dialect } from 'sequelize';

export const databaseProviders = [
  {
    provide: SEQUELIZE,
    useFactory: async () => {
      const sequelize = new Sequelize({
        dialect: process.env.DB_DIALECT as Dialect,
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        dialectOptions: {
          multipleStatements: true,
        },
        logging: false,
      });
      sequelize.addModels(oprioxModels);
      await sequelize
        .authenticate()
        .then(() => {
          console.log(
            `Database Connected ${process.env.DB_NAME} host: ${process.env.DB_HOST}`,
          );
        })
        .catch((err) => {
          console.log(err);
        });
      return sequelize;
    },
  },
];
