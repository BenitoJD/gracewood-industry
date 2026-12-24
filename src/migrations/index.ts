import * as migration_20261218_062410_initial from './20261218_062410_initial'
import * as migration_20261218_064243_add_blog_geo_fields from './20261218_064243_add_blog_geo_fields'
import * as migration_20261218_065245_add_videos from './20261218_065245_add_videos'
import * as migration_20261218_072609_add_site_hero_image from './20261218_072609_add_site_hero_image'
import * as migration_20261218_091712_add_media_object_key from './20261218_091712_add_media_object_key'
import * as migration_20261218_190000_add_video_sources from './20261218_190000_add_video_sources'
import * as migration_20261218_200000_add_home_page_builder from './20261218_200000_add_home_page_builder'
import * as migration_20261220_220000_add_content_agent from './20261220_220000_add_content_agent'
import * as migration_20261221_060000_add_agent_settings from './20261221_060000_add_agent_settings'
import * as migration_20261221_100000_single_nagercoil_branch from './20261221_100000_single_nagercoil_branch'
import * as migration_20261221_120000_horizontal_cnc_cutting_video from './20261221_120000_horizontal_cnc_cutting_video'
import * as migration_20261221_150000_add_visitor_tracking from './20261221_150000_add_visitor_tracking'
import * as migration_20261222_120000_remove_thiruvananthapuram_coverage from './20261222_120000_remove_thiruvananthapuram_coverage'
import * as migration_20261222_180000_remove_public_photo_credits from './20261222_180000_remove_public_photo_credits'
import * as migration_20261222_190000_add_translations from './20261222_190000_add_translations'
import * as migration_20261222_200000_attach_missing_blog_hero_images from './20261222_200000_attach_missing_blog_hero_images'
import * as migration_20261223_010000_add_tinyfish_agent_key from './20261223_010000_add_tinyfish_agent_key'
import * as migration_20261223_020000_fix_translations_locked_rels from './20261223_020000_fix_translations_locked_rels'
import * as migration_20261223_030000_add_agent_slot_keys from './20261223_030000_add_agent_slot_keys'
import * as migration_20261223_040000_remove_custom_llm_endpoint from './20261223_040000_remove_custom_llm_endpoint'
import * as migration_20261223_050000_add_media_content_hash from './20261223_050000_add_media_content_hash'
import * as migration_20261224_010000_default_command_code_provider from './20261224_010000_default_command_code_provider'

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
    name: '20261218_091712_add_media_object_key',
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
  {
    up: migration_20261220_220000_add_content_agent.up,
    down: migration_20261220_220000_add_content_agent.down,
    name: '20261220_220000_add_content_agent',
  },
  {
    up: migration_20261221_060000_add_agent_settings.up,
    down: migration_20261221_060000_add_agent_settings.down,
    name: '20261221_060000_add_agent_settings',
  },
  {
    up: migration_20261221_100000_single_nagercoil_branch.up,
    down: migration_20261221_100000_single_nagercoil_branch.down,
    name: '20261221_100000_single_nagercoil_branch',
  },
  {
    up: migration_20261221_120000_horizontal_cnc_cutting_video.up,
    down: migration_20261221_120000_horizontal_cnc_cutting_video.down,
    name: '20261221_120000_horizontal_cnc_cutting_video',
  },
  {
    up: migration_20261221_150000_add_visitor_tracking.up,
    down: migration_20261221_150000_add_visitor_tracking.down,
    name: '20261221_150000_add_visitor_tracking',
  },
  {
    up: migration_20261222_120000_remove_thiruvananthapuram_coverage.up,
    down: migration_20261222_120000_remove_thiruvananthapuram_coverage.down,
    name: '20261222_120000_remove_thiruvananthapuram_coverage',
  },
  {
    up: migration_20261222_180000_remove_public_photo_credits.up,
    down: migration_20261222_180000_remove_public_photo_credits.down,
    name: '20261222_180000_remove_public_photo_credits',
  },
  {
    up: migration_20261222_190000_add_translations.up,
    down: migration_20261222_190000_add_translations.down,
    name: '20261222_190000_add_translations',
  },
  {
    up: migration_20261222_200000_attach_missing_blog_hero_images.up,
    down: migration_20261222_200000_attach_missing_blog_hero_images.down,
    name: '20261222_200000_attach_missing_blog_hero_images',
  },
  {
    up: migration_20261223_010000_add_tinyfish_agent_key.up,
    down: migration_20261223_010000_add_tinyfish_agent_key.down,
    name: '20261223_010000_add_tinyfish_agent_key',
  },
  {
    up: migration_20261223_020000_fix_translations_locked_rels.up,
    down: migration_20261223_020000_fix_translations_locked_rels.down,
    name: '20261223_020000_fix_translations_locked_rels',
  },
  {
    up: migration_20261223_030000_add_agent_slot_keys.up,
    down: migration_20261223_030000_add_agent_slot_keys.down,
    name: '20261223_030000_add_agent_slot_keys',
  },
  {
    up: migration_20261223_040000_remove_custom_llm_endpoint.up,
    down: migration_20261223_040000_remove_custom_llm_endpoint.down,
    name: '20261223_040000_remove_custom_llm_endpoint',
  },
  {
    up: migration_20261223_050000_add_media_content_hash.up,
    down: migration_20261223_050000_add_media_content_hash.down,
    name: '20261223_050000_add_media_content_hash',
  },
  {
    up: migration_20261224_010000_default_command_code_provider.up,
    down: migration_20261224_010000_default_command_code_provider.down,
    name: '20261224_010000_default_command_code_provider',
  },
]
