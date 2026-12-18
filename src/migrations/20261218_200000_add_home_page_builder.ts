import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
CREATE TYPE public.enum_home_page_blocks_process_steps_icon AS ENUM (
    'design',
    'drawing',
    'factory',
    'delivery',
    'handover'
);
CREATE TABLE public.home_page (
    id integer NOT NULL,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);
CREATE TABLE public.home_page_blocks_blogs (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    heading character varying DEFAULT 'Latest Blogs'::character varying NOT NULL,
    button_label character varying DEFAULT 'View All Blog'::character varying,
    button_href character varying DEFAULT '/blog'::character varying,
    "limit" numeric DEFAULT 3,
    block_name character varying
);
CREATE TABLE public.home_page_blocks_editorial (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    block_name character varying
);
CREATE TABLE public.home_page_blocks_editorial_rows (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    id character varying NOT NULL,
    heading character varying NOT NULL,
    body character varying NOT NULL,
    image_id integer,
    image_caption character varying,
    cta_label character varying DEFAULT 'Book a Free Consultation'::character varying,
    cta_href character varying DEFAULT '/contact'::character varying
);
CREATE TABLE public.home_page_blocks_factory (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    heading character varying DEFAULT 'Large Modular Furniture Factories'::character varying NOT NULL,
    body character varying NOT NULL,
    cta_label character varying DEFAULT 'Contact for Customized Home Interiors'::character varying,
    cta_href character varying DEFAULT '/contact'::character varying,
    block_name character varying
);
CREATE TABLE public.home_page_blocks_factory_checklist (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    id character varying NOT NULL,
    text character varying NOT NULL
);
CREATE TABLE public.home_page_blocks_factory_images (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    id character varying NOT NULL,
    image_id integer NOT NULL,
    caption character varying
);
CREATE TABLE public.home_page_blocks_hero (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    autoplay boolean DEFAULT true,
    block_name character varying
);
CREATE TABLE public.home_page_blocks_hero_slides (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    id character varying NOT NULL,
    image_id integer,
    title character varying NOT NULL,
    badge character varying,
    note character varying,
    href character varying DEFAULT '/offers'::character varying
);
CREATE TABLE public.home_page_blocks_packages (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    heading character varying DEFAULT 'Package Offers'::character varying NOT NULL,
    intro character varying,
    "limit" numeric DEFAULT 3,
    cta_label character varying DEFAULT 'Compare All Packages'::character varying,
    cta_href character varying DEFAULT '/offers'::character varying,
    block_name character varying
);
CREATE TABLE public.home_page_blocks_process (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    heading_prefix character varying DEFAULT 'Project Completion in'::character varying,
    heading_accent character varying DEFAULT '40 Working Days*'::character varying,
    note character varying DEFAULT '*Indicative timeline for standard 2BHK & 3BHK packages; final schedule depends on scope, site readiness and material selection.'::character varying,
    block_name character varying
);
CREATE TABLE public.home_page_blocks_process_steps (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    icon public.enum_home_page_blocks_process_steps_icon DEFAULT 'design'::public.enum_home_page_blocks_process_steps_icon
);
CREATE TABLE public.home_page_blocks_rooms (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    heading character varying DEFAULT 'What We Do'::character varying NOT NULL,
    cta_label character varying DEFAULT 'Talk to Our Design Consultant'::character varying,
    cta_href character varying DEFAULT '/contact'::character varying,
    block_name character varying
);
CREATE TABLE public.home_page_blocks_stats (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    heading character varying DEFAULT 'Professional Home Interior Design Company'::character varying NOT NULL,
    block_name character varying
);
CREATE TABLE public.home_page_blocks_testimonials (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    count_label character varying DEFAULT '500+'::character varying,
    title character varying DEFAULT 'Satisfied Customers'::character varying NOT NULL,
    "limit" numeric DEFAULT 6,
    block_name character varying
);
CREATE TABLE public.home_page_blocks_video (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    id character varying NOT NULL,
    enabled boolean DEFAULT true,
    video_id integer,
    description character varying,
    block_name character varying
);
CREATE SEQUENCE public.home_page_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;
ALTER SEQUENCE public.home_page_id_seq OWNED BY public.home_page.id;
CREATE TABLE public.site_settings_header_ticker_cities (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    city character varying NOT NULL
);
ALTER TABLE ONLY public.home_page ALTER COLUMN id SET DEFAULT nextval('public.home_page_id_seq'::regclass);
ALTER TABLE ONLY public.home_page_blocks_blogs
    ADD CONSTRAINT home_page_blocks_blogs_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_editorial
    ADD CONSTRAINT home_page_blocks_editorial_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_editorial_rows
    ADD CONSTRAINT home_page_blocks_editorial_rows_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_factory_checklist
    ADD CONSTRAINT home_page_blocks_factory_checklist_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_factory_images
    ADD CONSTRAINT home_page_blocks_factory_images_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_factory
    ADD CONSTRAINT home_page_blocks_factory_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_hero
    ADD CONSTRAINT home_page_blocks_hero_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_hero_slides
    ADD CONSTRAINT home_page_blocks_hero_slides_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_packages
    ADD CONSTRAINT home_page_blocks_packages_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_process
    ADD CONSTRAINT home_page_blocks_process_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_process_steps
    ADD CONSTRAINT home_page_blocks_process_steps_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_rooms
    ADD CONSTRAINT home_page_blocks_rooms_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_stats
    ADD CONSTRAINT home_page_blocks_stats_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_testimonials
    ADD CONSTRAINT home_page_blocks_testimonials_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page_blocks_video
    ADD CONSTRAINT home_page_blocks_video_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.home_page
    ADD CONSTRAINT home_page_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.site_settings_header_ticker_cities
    ADD CONSTRAINT site_settings_header_ticker_cities_pkey PRIMARY KEY (id);
CREATE INDEX home_page_blocks_blogs_order_idx ON public.home_page_blocks_blogs USING btree (_order);
CREATE INDEX home_page_blocks_blogs_parent_id_idx ON public.home_page_blocks_blogs USING btree (_parent_id);
CREATE INDEX home_page_blocks_blogs_path_idx ON public.home_page_blocks_blogs USING btree (_path);
CREATE INDEX home_page_blocks_editorial_order_idx ON public.home_page_blocks_editorial USING btree (_order);
CREATE INDEX home_page_blocks_editorial_parent_id_idx ON public.home_page_blocks_editorial USING btree (_parent_id);
CREATE INDEX home_page_blocks_editorial_path_idx ON public.home_page_blocks_editorial USING btree (_path);
CREATE INDEX home_page_blocks_editorial_rows_image_idx ON public.home_page_blocks_editorial_rows USING btree (image_id);
CREATE INDEX home_page_blocks_editorial_rows_order_idx ON public.home_page_blocks_editorial_rows USING btree (_order);
CREATE INDEX home_page_blocks_editorial_rows_parent_id_idx ON public.home_page_blocks_editorial_rows USING btree (_parent_id);
CREATE INDEX home_page_blocks_factory_checklist_order_idx ON public.home_page_blocks_factory_checklist USING btree (_order);
CREATE INDEX home_page_blocks_factory_checklist_parent_id_idx ON public.home_page_blocks_factory_checklist USING btree (_parent_id);
CREATE INDEX home_page_blocks_factory_images_image_idx ON public.home_page_blocks_factory_images USING btree (image_id);
CREATE INDEX home_page_blocks_factory_images_order_idx ON public.home_page_blocks_factory_images USING btree (_order);
CREATE INDEX home_page_blocks_factory_images_parent_id_idx ON public.home_page_blocks_factory_images USING btree (_parent_id);
CREATE INDEX home_page_blocks_factory_order_idx ON public.home_page_blocks_factory USING btree (_order);
CREATE INDEX home_page_blocks_factory_parent_id_idx ON public.home_page_blocks_factory USING btree (_parent_id);
CREATE INDEX home_page_blocks_factory_path_idx ON public.home_page_blocks_factory USING btree (_path);
CREATE INDEX home_page_blocks_hero_order_idx ON public.home_page_blocks_hero USING btree (_order);
CREATE INDEX home_page_blocks_hero_parent_id_idx ON public.home_page_blocks_hero USING btree (_parent_id);
CREATE INDEX home_page_blocks_hero_path_idx ON public.home_page_blocks_hero USING btree (_path);
CREATE INDEX home_page_blocks_hero_slides_image_idx ON public.home_page_blocks_hero_slides USING btree (image_id);
CREATE INDEX home_page_blocks_hero_slides_order_idx ON public.home_page_blocks_hero_slides USING btree (_order);
CREATE INDEX home_page_blocks_hero_slides_parent_id_idx ON public.home_page_blocks_hero_slides USING btree (_parent_id);
CREATE INDEX home_page_blocks_packages_order_idx ON public.home_page_blocks_packages USING btree (_order);
CREATE INDEX home_page_blocks_packages_parent_id_idx ON public.home_page_blocks_packages USING btree (_parent_id);
CREATE INDEX home_page_blocks_packages_path_idx ON public.home_page_blocks_packages USING btree (_path);
CREATE INDEX home_page_blocks_process_order_idx ON public.home_page_blocks_process USING btree (_order);
CREATE INDEX home_page_blocks_process_parent_id_idx ON public.home_page_blocks_process USING btree (_parent_id);
CREATE INDEX home_page_blocks_process_path_idx ON public.home_page_blocks_process USING btree (_path);
CREATE INDEX home_page_blocks_process_steps_order_idx ON public.home_page_blocks_process_steps USING btree (_order);
CREATE INDEX home_page_blocks_process_steps_parent_id_idx ON public.home_page_blocks_process_steps USING btree (_parent_id);
CREATE INDEX home_page_blocks_rooms_order_idx ON public.home_page_blocks_rooms USING btree (_order);
CREATE INDEX home_page_blocks_rooms_parent_id_idx ON public.home_page_blocks_rooms USING btree (_parent_id);
CREATE INDEX home_page_blocks_rooms_path_idx ON public.home_page_blocks_rooms USING btree (_path);
CREATE INDEX home_page_blocks_stats_order_idx ON public.home_page_blocks_stats USING btree (_order);
CREATE INDEX home_page_blocks_stats_parent_id_idx ON public.home_page_blocks_stats USING btree (_parent_id);
CREATE INDEX home_page_blocks_stats_path_idx ON public.home_page_blocks_stats USING btree (_path);
CREATE INDEX home_page_blocks_testimonials_order_idx ON public.home_page_blocks_testimonials USING btree (_order);
CREATE INDEX home_page_blocks_testimonials_parent_id_idx ON public.home_page_blocks_testimonials USING btree (_parent_id);
CREATE INDEX home_page_blocks_testimonials_path_idx ON public.home_page_blocks_testimonials USING btree (_path);
CREATE INDEX home_page_blocks_video_order_idx ON public.home_page_blocks_video USING btree (_order);
CREATE INDEX home_page_blocks_video_parent_id_idx ON public.home_page_blocks_video USING btree (_parent_id);
CREATE INDEX home_page_blocks_video_path_idx ON public.home_page_blocks_video USING btree (_path);
CREATE INDEX home_page_blocks_video_video_idx ON public.home_page_blocks_video USING btree (video_id);
CREATE INDEX site_settings_header_ticker_cities_order_idx ON public.site_settings_header_ticker_cities USING btree (_order);
CREATE INDEX site_settings_header_ticker_cities_parent_id_idx ON public.site_settings_header_ticker_cities USING btree (_parent_id);
ALTER TABLE ONLY public.home_page_blocks_blogs
    ADD CONSTRAINT home_page_blocks_blogs_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_editorial
    ADD CONSTRAINT home_page_blocks_editorial_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_editorial_rows
    ADD CONSTRAINT home_page_blocks_editorial_rows_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.home_page_blocks_editorial_rows
    ADD CONSTRAINT home_page_blocks_editorial_rows_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page_blocks_editorial(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_factory_checklist
    ADD CONSTRAINT home_page_blocks_factory_checklist_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page_blocks_factory(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_factory_images
    ADD CONSTRAINT home_page_blocks_factory_images_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.home_page_blocks_factory_images
    ADD CONSTRAINT home_page_blocks_factory_images_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page_blocks_factory(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_factory
    ADD CONSTRAINT home_page_blocks_factory_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_hero
    ADD CONSTRAINT home_page_blocks_hero_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_hero_slides
    ADD CONSTRAINT home_page_blocks_hero_slides_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.home_page_blocks_hero_slides
    ADD CONSTRAINT home_page_blocks_hero_slides_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page_blocks_hero(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_packages
    ADD CONSTRAINT home_page_blocks_packages_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_process
    ADD CONSTRAINT home_page_blocks_process_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_process_steps
    ADD CONSTRAINT home_page_blocks_process_steps_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page_blocks_process(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_rooms
    ADD CONSTRAINT home_page_blocks_rooms_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_stats
    ADD CONSTRAINT home_page_blocks_stats_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_testimonials
    ADD CONSTRAINT home_page_blocks_testimonials_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_video
    ADD CONSTRAINT home_page_blocks_video_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.home_page(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.home_page_blocks_video
    ADD CONSTRAINT home_page_blocks_video_video_id_videos_id_fk FOREIGN KEY (video_id) REFERENCES public.videos(id) ON DELETE SET NULL;
ALTER TABLE ONLY public.site_settings_header_ticker_cities
    ADD CONSTRAINT site_settings_header_ticker_cities_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.site_settings(id) ON DELETE CASCADE;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "site_settings_header_ticker_cities" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_blogs" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_editorial_rows" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_editorial" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_factory_checklist" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_factory_images" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_factory" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_hero_slides" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_hero" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_packages" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_process_steps" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_process" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_rooms" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_stats" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_testimonials" CASCADE;
    DROP TABLE IF EXISTS "home_page_blocks_video" CASCADE;
    DROP TABLE IF EXISTS "home_page" CASCADE;
    DROP TYPE IF EXISTS "public"."enum_home_page_blocks_process_steps_icon";
    DROP SEQUENCE IF EXISTS "public"."home_page_id_seq";
  `)
}
