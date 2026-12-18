import * as migration_20261218_062410_initial from './20261218_062410_initial';
import * as migration_20261218_064243_add_blog_geo_fields from './20261218_064243_add_blog_geo_fields';
import * as migration_20261218_065245_add_videos from './20261218_065245_add_videos';

export const migrations = [
  {
    up: migration_20261218_062410_initial.up,
    down: migration_20261218_062410_initial.down,
    name: '20261218_062410_initial',
  },
  {
    up: migration_20261218_064243_add_blog_geo_fields.up,
    down: migration_20261218_064243_add_blog_geo_fields.down,
    name: '20261218_064243_add_blog_geo_fields',
  },
  {
    up: migration_20261218_065245_add_videos.up,
    down: migration_20261218_065245_add_videos.down,
    name: '20261218_065245_add_videos'
  },
];
