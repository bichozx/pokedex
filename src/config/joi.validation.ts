//

import * as Joi from 'joi';

export const JoiValidationSchema = Joi.object({
  NODE_ENV: Joi.string()

    .valid('development', 'production')
    .default('development'),
  PORT: Joi.number().default(3000),
  DB_PORT: Joi.number().default(27017),
  MONGODB: Joi.string().uri().required(),
  DEFAULT_LIMIT: Joi.number().default(5),
});
