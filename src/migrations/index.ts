import * as migration_20261218_062410_initial from './20261218_062410_initial';
import * as migration_20261218_064243_add_blog_geo_fields from './20261218_064243_add_blog_geo_fields';
import * as migration_20261218_065245_add_videos from './20261218_065245_add_videos';
import * as migration_20261218_072609_add_site_hero_image from './20261218_072609_add_site_hero_image';
import * as migration_20261218_091712_add_media_object_key from './20261218_091712_add_media_object_key';
import * as migration_20261218_190000_add_video_sources from './20261218_190000_add_video_sources';
import * as migration_20261218_200000_add_home_page_builder from './20261218_200000_add_home_page_builder';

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
    name: '20261218_065245_add_videos',
  },
  {
    up: migration_20261218_072609_add_site_hero_image.up,
    down: migration_20261218_072609_add_site_hero_image.down,
    name: '20261218_072609_add_site_hero_image',
  },
  {
    up: migration_20261218_091712_add_media_object_key.up,
    down: migration_20261218_091712_add_media_object_key.down,
    name: '20261218_091712_add_media_object_key'
  },
  {
    up: migration_20261218_190000_add_video_sources.up,
    down: migration_20261218_190000_add_video_sources.down,
    name: '20261218_190000_add_video_sources',
  },
  {
    up: migration_20261218_200000_add_home_page_builder.up,
    down: migration_20261218_200000_add_home_page_builder.down,
    name: '20261218_200000_add_home_page_builder',
  },
];
