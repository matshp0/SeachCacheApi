import * as Joi from 'joi';

export default Joi.object({
  PORT: Joi.number().port().default(3000),

  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().default(6379),
  REDIS_PASSWORD: Joi.string().allow('', null),
  REDIS_DB: Joi.number().default(0),

  CACHE_TTL: Joi.number().default(86400),
});
