import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigurationService } from './configuration.service';

export const getDatabaseConfig = (
  cfg: ConfigurationService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: cfg.dbHost,
  port: cfg.dbPort,
  username: cfg.dbUser,
  password: cfg.dbPassword,
  database: cfg.dbName,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true,
  ssl: {
    rejectUnauthorized: false,
  },
});
