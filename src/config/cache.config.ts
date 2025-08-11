import { CacheModuleOptions } from '@nestjs/cache-manager';
import { createKeyv } from '@keyv/redis';
import { Keyv } from 'keyv';
import { CacheableMemory } from 'cacheable';
import { ConfigurationService } from './configuration.service';

/**
 * Use this when cache should be done through redis
 */
// export const getCacheConfig = async (
//   cfg: ConfigurationService,
//   // eslint-disable-next-line @typescript-eslint/require-await
// ): Promise<CacheModuleOptions> => {
//   return {
//     stores: [
//       new Keyv({
//         store: new CacheableMemory({ ttl: 60000, lruSize: 5000 }),
//       }),
//       createKeyv({
//         url: `redis://${cfg.redisHost}:${cfg.redisPort}`,
//         ...(cfg.isProduction && {
//           password: cfg.redisPassword,
//           socket: {
//             host: cfg.redisHost,
//             port: cfg.redisPort,
//             tls: true,
//             keepAlive: 30000, // Keep connection alive
//           },
//         }),
//       }),
//     ],
//   };
// };

export const getCacheConfig = (
  cfg: ConfigurationService,
): CacheModuleOptions => {
  return {
    ttl: 60_000,
    isGlobal: true,
  };
};
