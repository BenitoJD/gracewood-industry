import * as migration_20261218_062410_initial from './20261218_062410_initial';
import * as migration_20261218_064243_add_blog_geo_fields from './20261218_064243_add_blog_geo_fields';

export const migrations = [
  {
    up: migration_20261218_062410_initial.up,
    down: migration_20261218_062410_initial.down,
    name: '20261218_062410_initial',
  },
  {
    up: migration_20261218_064243_add_blog_geo_fields.up,
    down: migration_20261218_064243_add_blog_geo_fields.down,
    name: '20261218_064243_add_blog_geo_fields'
  },
];
