--
-- PostgreSQL database dump
--


-- Dumped from database version 16.16 (Ubuntu 16.16-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.16 (Ubuntu 16.16-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: -
--



--
-- Name: enum__pages_v_version_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum__pages_v_version_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum__posts_v_version_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum__posts_v_version_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum_audit_logs_action; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_audit_logs_action AS ENUM (
    'login',
    'login-failed',
    'logout',
    'create',
    'update',
    'publish',
    'unpublish',
    'delete'
);


--
-- Name: enum_deadlines_topic; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_deadlines_topic AS ENUM (
    'tax',
    'sred',
    'gst',
    'payroll',
    'funding'
);


--
-- Name: enum_funding_programs_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_funding_programs_type AS ENUM (
    'grant',
    'credit',
    'loan',
    'wage',
    'equity'
);


--
-- Name: enum_funding_programs_use; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_funding_programs_use AS ENUM (
    'rd',
    'hire',
    'export',
    'capital',
    'defence'
);


--
-- Name: enum_homepage_promos_style; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_homepage_promos_style AS ENUM (
    'red',
    'ink',
    'paper'
);


--
-- Name: enum_homepage_slides_theme; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_homepage_slides_theme AS ENUM (
    'red',
    'plum',
    'ink',
    'gold'
);


--
-- Name: enum_newsletter_subscribers_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_newsletter_subscribers_status AS ENUM (
    'pending',
    'subscribed',
    'unsubscribed',
    'cleaned'
);


--
-- Name: enum_pages_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_pages_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum_payload_jobs_log_state; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_payload_jobs_log_state AS ENUM (
    'failed',
    'succeeded'
);


--
-- Name: enum_payload_jobs_log_task_slug; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_payload_jobs_log_task_slug AS ENUM (
    'inline',
    'schedulePublish'
);


--
-- Name: enum_payload_jobs_task_slug; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_payload_jobs_task_slug AS ENUM (
    'inline',
    'schedulePublish'
);


--
-- Name: enum_posts_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_posts_status AS ENUM (
    'draft',
    'published'
);


--
-- Name: enum_provinces_kind; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_provinces_kind AS ENUM (
    'Province',
    'Territory'
);


--
-- Name: enum_provinces_region; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_provinces_region AS ENUM (
    'West',
    'Prairies',
    'Central',
    'Atlantic',
    'North'
);


--
-- Name: enum_redirects_to_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_redirects_to_type AS ENUM (
    'reference',
    'custom'
);


--
-- Name: enum_redirects_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_redirects_type AS ENUM (
    '301',
    '302'
);


--
-- Name: enum_submissions_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_submissions_status AS ENUM (
    'new',
    'handled',
    'spam'
);


--
-- Name: enum_submissions_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_submissions_type AS ENUM (
    'newsletter',
    'contact',
    'advertise'
);


--
-- Name: enum_users_roles; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_users_roles AS ENUM (
    'admin',
    'editor',
    'publisher',
    'author',
    'automation'
);


--
-- Name: sg_post_tsv(text, text, text, jsonb); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.sg_post_tsv(title text, excerpt text, legacy_html text, content jsonb) RETURNS tsvector
    LANGUAGE sql IMMUTABLE PARALLEL SAFE
    SET search_path TO 'pg_catalog', 'public'
    AS $_$
     SELECT setweight(to_tsvector('english'::regconfig, coalesce(title, '')), 'A')
       || setweight(to_tsvector('english'::regconfig, coalesce(excerpt, '')), 'B')
       || setweight(to_tsvector('english'::regconfig, regexp_replace(coalesce(legacy_html, ''), '<[^>]+>|&[a-z#0-9]+;', ' ', 'gi')), 'D')
       || setweight(jsonb_to_tsvector('english'::regconfig, jsonb_path_query_array(coalesce(content, '{}'::jsonb), 'strict $.**.text'), '["string"]'), 'D')
   $_$;


SET default_tablespace = '';


--
-- Name: _pages_v; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._pages_v (
    id integer NOT NULL,
    parent_id integer,
    version_title character varying,
    version_featured_image_id integer,
    version_intro character varying,
    version_content jsonb,
    version_use_legacy_html boolean DEFAULT false,
    version_legacy_html character varying,
    version_generate_slug boolean DEFAULT true,
    version_slug character varying,
    version_parent_id integer,
    version_wp_id numeric,
    version_meta_title character varying,
    version_meta_description character varying,
    version_meta_image_id integer,
    version_meta_canonical_url character varying,
    version_meta_no_index boolean,
    version_updated_at timestamp(3) with time zone,
    version_created_at timestamp(3) with time zone,
    version__status public.enum__pages_v_version_status DEFAULT 'draft'::public.enum__pages_v_version_status,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    latest boolean,
    autosave boolean
);


--
-- Name: _pages_v_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public._pages_v_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: _pages_v_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public._pages_v_id_seq OWNED BY public._pages_v.id;


--
-- Name: _posts_v; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._posts_v (
    id integer NOT NULL,
    parent_id integer,
    version_title character varying,
    version_summary jsonb,
    version_excerpt character varying,
    version_content jsonb,
    version_use_legacy_html boolean DEFAULT false,
    version_legacy_html character varying,
    version_kicker character varying,
    version_sources character varying,
    version_source_url character varying,
    version_extras_quick_read_reviewed boolean DEFAULT false,
    version_extras_quick_read_generated_at timestamp(3) with time zone,
    version_extras_pull_quote character varying,
    version_audio_id integer,
    version_hide_listen boolean DEFAULT false,
    version_meta_title character varying,
    version_meta_description character varying,
    version_meta_image_id integer,
    version_meta_canonical_url character varying,
    version_meta_no_index boolean,
    version_featured_image_id integer,
    version_primary_category_id integer,
    version_is_featured boolean,
    version_is_editors_pick boolean,
    version_is_sponsored boolean,
    version_generate_slug boolean DEFAULT true,
    version_slug character varying,
    version_published_at timestamp(3) with time zone,
    version_content_updated_at timestamp(3) with time zone,
    version_reading_time numeric,
    version_created_by_id integer,
    version_wp_id numeric,
    version_updated_at timestamp(3) with time zone,
    version_created_at timestamp(3) with time zone,
    version__status public.enum__posts_v_version_status DEFAULT 'draft'::public.enum__posts_v_version_status,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    latest boolean,
    autosave boolean
);


--
-- Name: _posts_v_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public._posts_v_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: _posts_v_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public._posts_v_id_seq OWNED BY public._posts_v.id;


--
-- Name: _posts_v_rels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._posts_v_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    posts_id integer,
    categories_id integer,
    authors_id integer,
    tags_id integer
);


--
-- Name: _posts_v_rels_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public._posts_v_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: _posts_v_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public._posts_v_rels_id_seq OWNED BY public._posts_v_rels.id;


--
-- Name: _posts_v_version_extras_key_figures; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._posts_v_version_extras_key_figures (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    value character varying,
    label character varying,
    _uuid character varying
);


--
-- Name: _posts_v_version_extras_key_figures_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public._posts_v_version_extras_key_figures_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: _posts_v_version_extras_key_figures_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public._posts_v_version_extras_key_figures_id_seq OWNED BY public._posts_v_version_extras_key_figures.id;


--
-- Name: _posts_v_version_extras_quick_read_points; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._posts_v_version_extras_quick_read_points (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    text character varying,
    _uuid character varying
);


--
-- Name: _posts_v_version_extras_quick_read_points_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public._posts_v_version_extras_quick_read_points_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: _posts_v_version_extras_quick_read_points_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public._posts_v_version_extras_quick_read_points_id_seq OWNED BY public._posts_v_version_extras_quick_read_points.id;


--
-- Name: _posts_v_version_extras_sections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._posts_v_version_extras_sections (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    heading character varying,
    before character varying,
    _uuid character varying
);


--
-- Name: _posts_v_version_extras_sections_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public._posts_v_version_extras_sections_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: _posts_v_version_extras_sections_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public._posts_v_version_extras_sections_id_seq OWNED BY public._posts_v_version_extras_sections.id;


--
-- Name: _posts_v_version_extras_toc_labels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._posts_v_version_extras_toc_labels (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    heading character varying,
    label character varying,
    _uuid character varying
);


--
-- Name: _posts_v_version_extras_toc_labels_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public._posts_v_version_extras_toc_labels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: _posts_v_version_extras_toc_labels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public._posts_v_version_extras_toc_labels_id_seq OWNED BY public._posts_v_version_extras_toc_labels.id;


--
-- Name: about_page; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.about_page (
    id integer NOT NULL,
    headline character varying,
    intro character varying,
    what_heading character varying,
    what_text character varying,
    what_image_id integer,
    audience_heading character varying,
    why_heading character varying,
    why_quote character varying,
    why_text character varying,
    offer_heading character varying,
    letter_heading character varying,
    letter_text character varying,
    letter_signoff character varying,
    letter_name character varying,
    letter_role character varying,
    letter_image_id integer,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);


--
-- Name: about_page_audience; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.about_page_audience (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    text character varying
);


--
-- Name: about_page_channels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.about_page_channels (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    text character varying NOT NULL
);


--
-- Name: about_page_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.about_page_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: about_page_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.about_page_id_seq OWNED BY public.about_page.id;


--
-- Name: about_page_offer; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.about_page_offer (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    text character varying
);


--
-- Name: about_page_team; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.about_page_team (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    name character varying NOT NULL,
    role character varying,
    photo_id integer
);


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    action public.enum_audit_logs_action NOT NULL,
    summary character varying,
    collection character varying,
    doc_id character varying,
    user_id integer,
    user_email character varying,
    ip character varying,
    user_agent character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: authors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.authors (
    id integer NOT NULL,
    name character varying NOT NULL,
    generate_slug boolean DEFAULT true,
    slug character varying NOT NULL,
    job_title character varying,
    avatar_id integer,
    bio character varying,
    links_website character varying,
    links_linkedin character varying,
    links_x character varying,
    links_instagram character varying,
    wp_id numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: authors_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.authors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: authors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.authors_id_seq OWNED BY public.authors.id;


--
-- Name: categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categories (
    id integer NOT NULL,
    title character varying NOT NULL,
    generate_slug boolean DEFAULT true,
    slug character varying NOT NULL,
    description character varying,
    parent_id integer,
    show_in_menu boolean DEFAULT false,
    path character varying,
    wp_id numeric,
    meta_title character varying,
    meta_description character varying,
    meta_image_id integer,
    meta_canonical_url character varying,
    meta_no_index boolean,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;


--
-- Name: contact_page; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contact_page (
    id integer NOT NULL,
    intro character varying,
    office character varying,
    fillout_id character varying,
    fillout_domain character varying DEFAULT 'forms.canadiansme.ca'::character varying,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);


--
-- Name: contact_page_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.contact_page_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: contact_page_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.contact_page_id_seq OWNED BY public.contact_page.id;


--
-- Name: contact_page_phones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contact_page_phones (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    text character varying NOT NULL
);


--
-- Name: contact_page_rows; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contact_page_rows (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    label character varying NOT NULL,
    email character varying
);


--
-- Name: deadlines; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.deadlines (
    id integer NOT NULL,
    title character varying NOT NULL,
    date character varying NOT NULL,
    topic public.enum_deadlines_topic NOT NULL,
    "desc" character varying NOT NULL,
    source character varying NOT NULL,
    tbc boolean,
    active boolean DEFAULT true,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: deadlines_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.deadlines_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: deadlines_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.deadlines_id_seq OWNED BY public.deadlines.id;


--
-- Name: founder_tools; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.founder_tools (
    id integer NOT NULL,
    checked_by character varying,
    checked_on character varying,
    sred_limit numeric DEFAULT 6000000 NOT NULL,
    sred_enhanced numeric DEFAULT 35 NOT NULL,
    sred_basic numeric DEFAULT 15 NOT NULL,
    gst_threshold numeric DEFAULT 30000 NOT NULL,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);


--
-- Name: founder_tools_changes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.founder_tools_changes (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    text character varying
);


--
-- Name: founder_tools_gst_rates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.founder_tools_gst_rates (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    name character varying NOT NULL,
    code character varying NOT NULL,
    rate numeric NOT NULL,
    note character varying,
    provincial boolean
);


--
-- Name: founder_tools_help; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.founder_tools_help (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    name character varying NOT NULL,
    text character varying,
    url character varying NOT NULL
);


--
-- Name: founder_tools_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.founder_tools_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: founder_tools_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.founder_tools_id_seq OWNED BY public.founder_tools.id;


--
-- Name: funding_programs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.funding_programs (
    id integer NOT NULL,
    name character varying NOT NULL,
    body character varying NOT NULL,
    type public.enum_funding_programs_type NOT NULL,
    type_label character varying NOT NULL,
    use public.enum_funding_programs_use NOT NULL,
    use_label character varying NOT NULL,
    "desc" character varying NOT NULL,
    amount character varying NOT NULL,
    who character varying NOT NULL,
    deadline character varying NOT NULL,
    source character varying NOT NULL,
    url character varying NOT NULL,
    guide character varying,
    active boolean DEFAULT true,
    "order" numeric DEFAULT 0,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: funding_programs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.funding_programs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: funding_programs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.funding_programs_id_seq OWNED BY public.funding_programs.id;


--
-- Name: homepage; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.homepage (
    id integer NOT NULL,
    autoplay_seconds numeric DEFAULT 7,
    interviews_section_id integer,
    interviews_title character varying DEFAULT 'In conversation'::character varying,
    tools_title character varying DEFAULT 'Founder tools'::character varying,
    tools_text character varying DEFAULT 'Free, kept up to date by our editors, built for Canadian companies.'::character varying,
    magazine_title character varying DEFAULT 'The magazine'::character varying,
    magazine_text character varying DEFAULT 'Startup Growth Magazine is free to read: founder interviews, funding news and practical advice for Canada''s startups and scaleups.'::character varying,
    explore_title character varying DEFAULT 'Explore by topic'::character varying,
    explore_text character varying DEFAULT 'Pick a subject and dive in: every topic is packed with interviews, guides and stories from Canada''s startup scene.'::character varying,
    provinces_title character varying DEFAULT 'Business in your'::character varying,
    provinces_highlight character varying DEFAULT 'province'::character varying,
    provinces_text character varying DEFAULT 'Sales tax, workers’ compensation, payroll tax and provincial programs, tracked province by province.'::character varying,
    cta_title character varying DEFAULT 'Building something in Canada? Tell us.'::character varying,
    cta_text character varying DEFAULT 'Founders pitch their story, raise or milestone to our editors. We read every one.'::character varying,
    cta_button character varying DEFAULT 'Share your story'::character varying,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);


--
-- Name: homepage_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.homepage_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: homepage_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.homepage_id_seq OWNED BY public.homepage.id;


--
-- Name: homepage_magazine_points; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.homepage_magazine_points (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    mark character varying,
    bold character varying NOT NULL,
    text character varying
);


--
-- Name: homepage_promos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.homepage_promos (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    kicker character varying,
    text character varying,
    cta character varying,
    href character varying NOT NULL,
    style public.enum_homepage_promos_style DEFAULT 'red'::public.enum_homepage_promos_style
);


--
-- Name: homepage_rels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.homepage_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    posts_id integer,
    sections_id integer
);


--
-- Name: homepage_rels_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.homepage_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: homepage_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.homepage_rels_id_seq OWNED BY public.homepage_rels.id;


--
-- Name: homepage_slides; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.homepage_slides (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    accent character varying,
    text character varying,
    primary_label character varying,
    primary_href character varying,
    secondary_label character varying,
    secondary_href character varying,
    use_latest_cover boolean,
    cover_id integer,
    background_id integer,
    theme public.enum_homepage_slides_theme DEFAULT 'red'::public.enum_homepage_slides_theme
);


--
-- Name: homepage_slides_eyebrow; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.homepage_slides_eyebrow (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    id character varying NOT NULL,
    text character varying NOT NULL
);


--
-- Name: media; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.media (
    id integer NOT NULL,
    alt character varying,
    caption character varying,
    credit character varying,
    created_by_id integer,
    wp_id numeric,
    wp_url character varying,
    prefix character varying DEFAULT ''::character varying,
    _objectkey character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    url character varying,
    thumbnail_u_r_l character varying,
    filename character varying,
    mime_type character varying,
    filesize numeric,
    width numeric,
    height numeric,
    focal_x numeric,
    focal_y numeric,
    sizes_thumbnail_url character varying,
    sizes_thumbnail_width numeric,
    sizes_thumbnail_height numeric,
    sizes_thumbnail_mime_type character varying,
    sizes_thumbnail_filesize numeric,
    sizes_thumbnail_filename character varying,
    sizes_card_url character varying,
    sizes_card_width numeric,
    sizes_card_height numeric,
    sizes_card_mime_type character varying,
    sizes_card_filesize numeric,
    sizes_card_filename character varying,
    sizes_large_url character varying,
    sizes_large_width numeric,
    sizes_large_height numeric,
    sizes_large_mime_type character varying,
    sizes_large_filesize numeric,
    sizes_large_filename character varying,
    sizes_xlarge_url character varying,
    sizes_xlarge_width numeric,
    sizes_xlarge_height numeric,
    sizes_xlarge_mime_type character varying,
    sizes_xlarge_filesize numeric,
    sizes_xlarge_filename character varying,
    sizes_og_url character varying,
    sizes_og_width numeric,
    sizes_og_height numeric,
    sizes_og_mime_type character varying,
    sizes_og_filesize numeric,
    sizes_og_filename character varying
);


--
-- Name: media_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.media_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: media_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.media_id_seq OWNED BY public.media.id;


--
-- Name: navigation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.navigation (
    id integer NOT NULL,
    footer_text character varying DEFAULT 'News, funding and tools for Canadian founders and the people who back them. Part of the CanadianSME family.'::character varying,
    legal character varying DEFAULT 'General information, not tax, legal or investment advice.'::character varying,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);


--
-- Name: navigation_footer; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.navigation_footer (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL
);


--
-- Name: navigation_footer_links; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.navigation_footer_links (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    id character varying NOT NULL,
    label character varying NOT NULL,
    href character varying NOT NULL
);


--
-- Name: navigation_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.navigation_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: navigation_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.navigation_id_seq OWNED BY public.navigation.id;


--
-- Name: navigation_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.navigation_items (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    label character varying NOT NULL,
    href character varying NOT NULL
);


--
-- Name: newsletter_subscribers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.newsletter_subscribers (
    id integer NOT NULL,
    email character varying NOT NULL,
    first_name character varying,
    last_name character varying,
    stage character varying,
    status public.enum_newsletter_subscribers_status DEFAULT 'pending'::public.enum_newsletter_subscribers_status NOT NULL,
    source character varying,
    consent_text character varying,
    consent_at timestamp(3) with time zone,
    mailchimp character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: newsletter_subscribers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.newsletter_subscribers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: newsletter_subscribers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.newsletter_subscribers_id_seq OWNED BY public.newsletter_subscribers.id;


--
-- Name: pages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pages (
    id integer NOT NULL,
    title character varying,
    featured_image_id integer,
    intro character varying,
    content jsonb,
    use_legacy_html boolean DEFAULT false,
    legacy_html character varying,
    generate_slug boolean DEFAULT true,
    slug character varying,
    parent_id integer,
    wp_id numeric,
    meta_title character varying,
    meta_description character varying,
    meta_image_id integer,
    meta_canonical_url character varying,
    meta_no_index boolean,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    _status public.enum_pages_status DEFAULT 'draft'::public.enum_pages_status
);


--
-- Name: pages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pages_id_seq OWNED BY public.pages.id;


--
-- Name: payload_jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payload_jobs (
    id integer NOT NULL,
    input jsonb,
    completed_at timestamp(3) with time zone,
    total_tried numeric DEFAULT 0,
    has_error boolean DEFAULT false,
    error jsonb,
    task_slug public.enum_payload_jobs_task_slug,
    queue character varying DEFAULT 'default'::character varying,
    wait_until timestamp(3) with time zone,
    processing boolean DEFAULT false,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: payload_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payload_jobs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payload_jobs_id_seq OWNED BY public.payload_jobs.id;


--
-- Name: payload_jobs_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payload_jobs_log (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    executed_at timestamp(3) with time zone NOT NULL,
    completed_at timestamp(3) with time zone NOT NULL,
    task_slug public.enum_payload_jobs_log_task_slug NOT NULL,
    task_i_d character varying NOT NULL,
    input jsonb,
    output jsonb,
    state public.enum_payload_jobs_log_state NOT NULL,
    error jsonb
);


--
-- Name: payload_kv; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payload_kv (
    id integer NOT NULL,
    key character varying NOT NULL,
    data jsonb NOT NULL
);


--
-- Name: payload_kv_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payload_kv_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_kv_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payload_kv_id_seq OWNED BY public.payload_kv.id;


--
-- Name: payload_locked_documents; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payload_locked_documents (
    id integer NOT NULL,
    global_slug character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: payload_locked_documents_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payload_locked_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_locked_documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payload_locked_documents_id_seq OWNED BY public.payload_locked_documents.id;


--
-- Name: payload_locked_documents_rels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payload_locked_documents_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    posts_id integer,
    media_id integer,
    pages_id integer,
    sections_id integer,
    provinces_id integer,
    funding_programs_id integer,
    deadlines_id integer,
    submissions_id integer,
    newsletter_subscribers_id integer,
    categories_id integer,
    tags_id integer,
    authors_id integer,
    users_id integer,
    audit_logs_id integer,
    redirects_id integer
);


--
-- Name: payload_locked_documents_rels_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payload_locked_documents_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_locked_documents_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payload_locked_documents_rels_id_seq OWNED BY public.payload_locked_documents_rels.id;


--
-- Name: payload_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payload_migrations (
    id integer NOT NULL,
    name character varying,
    batch numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: payload_migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payload_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payload_migrations_id_seq OWNED BY public.payload_migrations.id;


--
-- Name: payload_preferences; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payload_preferences (
    id integer NOT NULL,
    key character varying,
    value jsonb,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: payload_preferences_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payload_preferences_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_preferences_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payload_preferences_id_seq OWNED BY public.payload_preferences.id;


--
-- Name: payload_preferences_rels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payload_preferences_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    users_id integer
);


--
-- Name: payload_preferences_rels_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payload_preferences_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payload_preferences_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payload_preferences_rels_id_seq OWNED BY public.payload_preferences_rels.id;


--
-- Name: podcast_page; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.podcast_page (
    id integer NOT NULL,
    headline character varying DEFAULT 'Founders, in their own words'::character varying,
    intro character varying,
    image_id integer,
    category_id integer,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);


--
-- Name: podcast_page_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.podcast_page_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: podcast_page_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.podcast_page_id_seq OWNED BY public.podcast_page.id;


--
-- Name: podcast_page_videos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.podcast_page_videos (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    youtube_id character varying NOT NULL,
    title character varying
);


--
-- Name: posts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.posts (
    id integer NOT NULL,
    title character varying,
    summary jsonb,
    excerpt character varying,
    content jsonb,
    use_legacy_html boolean DEFAULT false,
    legacy_html character varying,
    kicker character varying,
    sources character varying,
    source_url character varying,
    extras_quick_read_reviewed boolean DEFAULT false,
    extras_quick_read_generated_at timestamp(3) with time zone,
    extras_pull_quote character varying,
    audio_id integer,
    hide_listen boolean DEFAULT false,
    meta_title character varying,
    meta_description character varying,
    meta_image_id integer,
    meta_canonical_url character varying,
    meta_no_index boolean,
    featured_image_id integer,
    primary_category_id integer,
    is_featured boolean,
    is_editors_pick boolean,
    is_sponsored boolean,
    generate_slug boolean DEFAULT true,
    slug character varying,
    published_at timestamp(3) with time zone,
    content_updated_at timestamp(3) with time zone,
    reading_time numeric,
    created_by_id integer,
    wp_id numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    _status public.enum_posts_status DEFAULT 'draft'::public.enum_posts_status
);


--
-- Name: posts_extras_key_figures; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.posts_extras_key_figures (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    value character varying,
    label character varying
);


--
-- Name: posts_extras_quick_read_points; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.posts_extras_quick_read_points (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    text character varying
);


--
-- Name: posts_extras_sections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.posts_extras_sections (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    heading character varying,
    before character varying
);


--
-- Name: posts_extras_toc_labels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.posts_extras_toc_labels (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    heading character varying,
    label character varying
);


--
-- Name: posts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.posts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: posts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.posts_id_seq OWNED BY public.posts.id;


--
-- Name: posts_rels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.posts_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    posts_id integer,
    categories_id integer,
    authors_id integer,
    tags_id integer
);


--
-- Name: posts_rels_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.posts_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: posts_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.posts_rels_id_seq OWNED BY public.posts_rels.id;


--
-- Name: provinces; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provinces (
    id integer NOT NULL,
    name character varying NOT NULL,
    code character varying NOT NULL,
    tagline character varying NOT NULL,
    photo_id integer,
    icon_id integer,
    photo_credit_place character varying,
    photo_credit_by character varying,
    photo_credit_license character varying,
    photo_credit_url character varying,
    capital character varying,
    largest_city character varying,
    network_name character varying,
    network_url character varying,
    cabinet_url character varying,
    stats_source_text character varying,
    stats_source_url character varying,
    about jsonb,
    reviewed character varying,
    seo_title character varying,
    slug character varying NOT NULL,
    kind public.enum_provinces_kind DEFAULT 'Province'::public.enum_provinces_kind NOT NULL,
    region public.enum_provinces_region NOT NULL,
    "order" numeric DEFAULT 0,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: provinces_facts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provinces_facts (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    label character varying NOT NULL,
    value character varying NOT NULL,
    note character varying
);


--
-- Name: provinces_groups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provinces_groups (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL
);


--
-- Name: provinces_groups_links; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provinces_groups_links (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    id character varying NOT NULL,
    name character varying NOT NULL,
    url character varying NOT NULL,
    "desc" character varying
);


--
-- Name: provinces_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.provinces_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: provinces_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.provinces_id_seq OWNED BY public.provinces.id;


--
-- Name: provinces_industries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provinces_industries (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    text character varying NOT NULL
);


--
-- Name: provinces_people; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provinces_people (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    role character varying NOT NULL,
    name character varying NOT NULL,
    title character varying,
    url character varying
);


--
-- Name: provinces_programs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provinces_programs (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    name character varying NOT NULL,
    type character varying,
    text character varying,
    amount character varying,
    source character varying
);


--
-- Name: provinces_stats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provinces_stats (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    value character varying NOT NULL,
    label character varying NOT NULL,
    note character varying
);


--
-- Name: provinces_steps; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provinces_steps (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    text character varying,
    url character varying,
    link_text character varying
);


--
-- Name: provinces_watch; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.provinces_watch (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    text character varying NOT NULL
);


--
-- Name: redirects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.redirects (
    id integer NOT NULL,
    "from" character varying NOT NULL,
    to_type public.enum_redirects_to_type DEFAULT 'reference'::public.enum_redirects_to_type,
    to_url character varying,
    type public.enum_redirects_type NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: redirects_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.redirects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: redirects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.redirects_id_seq OWNED BY public.redirects.id;


--
-- Name: redirects_rels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.redirects_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    posts_id integer,
    pages_id integer
);


--
-- Name: redirects_rels_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.redirects_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: redirects_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.redirects_rels_id_seq OWNED BY public.redirects_rels.id;


--
-- Name: sections; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sections (
    id integer NOT NULL,
    title character varying NOT NULL,
    slug character varying NOT NULL,
    "order" numeric DEFAULT 0,
    intro character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: sections_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sections_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sections_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sections_id_seq OWNED BY public.sections.id;


--
-- Name: sections_rels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sections_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    categories_id integer
);


--
-- Name: sections_rels_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sections_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sections_rels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sections_rels_id_seq OWNED BY public.sections_rels.id;


--
-- Name: site_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.site_settings (
    id integer NOT NULL,
    site_name character varying DEFAULT 'Startup Growth Magazine'::character varying,
    tagline character varying DEFAULT 'Canada''s magazine for founders'::character varying,
    home_title character varying DEFAULT 'Startup Growth Magazine: Canadian startup news, funding and founder stories'::character varying,
    home_description character varying DEFAULT 'Canada’s premier startup and scale-up magazine: funding news, founder interviews, provincial guides and free tools for Canadian startups.'::character varying,
    email character varying,
    social_linkedin character varying,
    social_instagram character varying,
    social_facebook character varying,
    social_x character varying,
    social_youtube character varying,
    alert_on boolean,
    alert_label character varying DEFAULT 'Deadline'::character varying,
    alert_text character varying,
    alert_cta character varying DEFAULT 'See all founder deadlines →'::character varying,
    alert_href character varying,
    alert_until character varying,
    newsletter_kicker character varying DEFAULT 'Free · every Tuesday'::character varying,
    newsletter_title character varying DEFAULT 'The Founder Brief'::character varying,
    newsletter_text character varying DEFAULT 'The week''s raises, open funding calls and the deadlines that matter, in a five-minute read. Add Funding Alerts to get new grants the day they open.'::character varying,
    newsletter_note character varying DEFAULT 'Unsubscribe any time. We never share your email.'::character varying,
    issue_url character varying,
    share_story_url character varying,
    story_banner_id integer,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);


--
-- Name: site_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.site_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: site_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.site_settings_id_seq OWNED BY public.site_settings.id;


--
-- Name: submissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.submissions (
    id integer NOT NULL,
    type public.enum_submissions_type NOT NULL,
    email character varying,
    name character varying,
    data jsonb,
    consent_given boolean,
    consent_text character varying,
    consent_at timestamp(3) with time zone,
    source character varying,
    ip_hash character varying,
    user_agent character varying,
    mailchimp character varying,
    notified character varying,
    status public.enum_submissions_status DEFAULT 'new'::public.enum_submissions_status,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: submissions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.submissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: submissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.submissions_id_seq OWNED BY public.submissions.id;


--
-- Name: tags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tags (
    id integer NOT NULL,
    title character varying NOT NULL,
    generate_slug boolean DEFAULT true,
    slug character varying NOT NULL,
    description character varying,
    wp_id numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);


--
-- Name: tags_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tags_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tags_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tags_id_seq OWNED BY public.tags.id;


--
-- Name: team_page; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.team_page (
    id integer NOT NULL,
    intro character varying DEFAULT 'Meet the team that publishes Startup Growth Magazine, hosts the Startup Growth Podcast and celebrates Canada’s founders at the CanadianSME Startup Growth Awards.'::character varying,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);


--
-- Name: team_page_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.team_page_events (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    name character varying NOT NULL,
    kicker character varying,
    "where" character varying,
    text character varying,
    url character varying NOT NULL,
    link_label character varying
);


--
-- Name: team_page_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.team_page_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: team_page_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.team_page_id_seq OWNED BY public.team_page.id;


--
-- Name: team_page_leader; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.team_page_leader (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    name character varying NOT NULL,
    role character varying,
    photo_id integer,
    email character varying,
    phone character varying,
    bio character varying
);


--
-- Name: team_page_members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.team_page_members (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    name character varying NOT NULL,
    role character varying,
    photo_id integer,
    email character varying,
    phone character varying
);


--
-- Name: team_page_routes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.team_page_routes (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    kicker character varying,
    text character varying,
    email character varying
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying NOT NULL,
    author_id integer,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    enable_a_p_i_key boolean,
    api_key character varying,
    api_key_index character varying,
    email character varying NOT NULL,
    reset_password_token character varying,
    reset_password_expiration timestamp(3) with time zone,
    salt character varying,
    hash character varying,
    reset_password_requested_at timestamp(3) with time zone,
    login_attempts numeric DEFAULT 0,
    lock_until timestamp(3) with time zone
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: users_roles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users_roles (
    "order" integer NOT NULL,
    parent_id integer NOT NULL,
    value public.enum_users_roles,
    id integer NOT NULL
);


--
-- Name: users_roles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_roles_id_seq OWNED BY public.users_roles.id;


--
-- Name: users_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users_sessions (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    created_at timestamp(3) with time zone,
    expires_at timestamp(3) with time zone NOT NULL
);


--
-- Name: _pages_v id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._pages_v ALTER COLUMN id SET DEFAULT nextval('public._pages_v_id_seq'::regclass);


--
-- Name: _posts_v id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v ALTER COLUMN id SET DEFAULT nextval('public._posts_v_id_seq'::regclass);


--
-- Name: _posts_v_rels id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_rels ALTER COLUMN id SET DEFAULT nextval('public._posts_v_rels_id_seq'::regclass);


--
-- Name: _posts_v_version_extras_key_figures id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_key_figures ALTER COLUMN id SET DEFAULT nextval('public._posts_v_version_extras_key_figures_id_seq'::regclass);


--
-- Name: _posts_v_version_extras_quick_read_points id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_quick_read_points ALTER COLUMN id SET DEFAULT nextval('public._posts_v_version_extras_quick_read_points_id_seq'::regclass);


--
-- Name: _posts_v_version_extras_sections id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_sections ALTER COLUMN id SET DEFAULT nextval('public._posts_v_version_extras_sections_id_seq'::regclass);


--
-- Name: _posts_v_version_extras_toc_labels id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_toc_labels ALTER COLUMN id SET DEFAULT nextval('public._posts_v_version_extras_toc_labels_id_seq'::regclass);


--
-- Name: about_page id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page ALTER COLUMN id SET DEFAULT nextval('public.about_page_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: authors id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.authors ALTER COLUMN id SET DEFAULT nextval('public.authors_id_seq'::regclass);


--
-- Name: categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);


--
-- Name: contact_page id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_page ALTER COLUMN id SET DEFAULT nextval('public.contact_page_id_seq'::regclass);


--
-- Name: deadlines id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.deadlines ALTER COLUMN id SET DEFAULT nextval('public.deadlines_id_seq'::regclass);


--
-- Name: founder_tools id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.founder_tools ALTER COLUMN id SET DEFAULT nextval('public.founder_tools_id_seq'::regclass);


--
-- Name: funding_programs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.funding_programs ALTER COLUMN id SET DEFAULT nextval('public.funding_programs_id_seq'::regclass);


--
-- Name: homepage id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage ALTER COLUMN id SET DEFAULT nextval('public.homepage_id_seq'::regclass);


--
-- Name: homepage_rels id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_rels ALTER COLUMN id SET DEFAULT nextval('public.homepage_rels_id_seq'::regclass);


--
-- Name: media id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.media ALTER COLUMN id SET DEFAULT nextval('public.media_id_seq'::regclass);


--
-- Name: navigation id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.navigation ALTER COLUMN id SET DEFAULT nextval('public.navigation_id_seq'::regclass);


--
-- Name: newsletter_subscribers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.newsletter_subscribers ALTER COLUMN id SET DEFAULT nextval('public.newsletter_subscribers_id_seq'::regclass);


--
-- Name: pages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pages ALTER COLUMN id SET DEFAULT nextval('public.pages_id_seq'::regclass);


--
-- Name: payload_jobs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_jobs ALTER COLUMN id SET DEFAULT nextval('public.payload_jobs_id_seq'::regclass);


--
-- Name: payload_kv id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_kv ALTER COLUMN id SET DEFAULT nextval('public.payload_kv_id_seq'::regclass);


--
-- Name: payload_locked_documents id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents ALTER COLUMN id SET DEFAULT nextval('public.payload_locked_documents_id_seq'::regclass);


--
-- Name: payload_locked_documents_rels id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels ALTER COLUMN id SET DEFAULT nextval('public.payload_locked_documents_rels_id_seq'::regclass);


--
-- Name: payload_migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_migrations ALTER COLUMN id SET DEFAULT nextval('public.payload_migrations_id_seq'::regclass);


--
-- Name: payload_preferences id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_preferences ALTER COLUMN id SET DEFAULT nextval('public.payload_preferences_id_seq'::regclass);


--
-- Name: payload_preferences_rels id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_preferences_rels ALTER COLUMN id SET DEFAULT nextval('public.payload_preferences_rels_id_seq'::regclass);


--
-- Name: podcast_page id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.podcast_page ALTER COLUMN id SET DEFAULT nextval('public.podcast_page_id_seq'::regclass);


--
-- Name: posts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts ALTER COLUMN id SET DEFAULT nextval('public.posts_id_seq'::regclass);


--
-- Name: posts_rels id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_rels ALTER COLUMN id SET DEFAULT nextval('public.posts_rels_id_seq'::regclass);


--
-- Name: provinces id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces ALTER COLUMN id SET DEFAULT nextval('public.provinces_id_seq'::regclass);


--
-- Name: redirects id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.redirects ALTER COLUMN id SET DEFAULT nextval('public.redirects_id_seq'::regclass);


--
-- Name: redirects_rels id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.redirects_rels ALTER COLUMN id SET DEFAULT nextval('public.redirects_rels_id_seq'::regclass);


--
-- Name: sections id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sections ALTER COLUMN id SET DEFAULT nextval('public.sections_id_seq'::regclass);


--
-- Name: sections_rels id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sections_rels ALTER COLUMN id SET DEFAULT nextval('public.sections_rels_id_seq'::regclass);


--
-- Name: site_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings ALTER COLUMN id SET DEFAULT nextval('public.site_settings_id_seq'::regclass);


--
-- Name: submissions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submissions ALTER COLUMN id SET DEFAULT nextval('public.submissions_id_seq'::regclass);


--
-- Name: tags id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags ALTER COLUMN id SET DEFAULT nextval('public.tags_id_seq'::regclass);


--
-- Name: team_page id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page ALTER COLUMN id SET DEFAULT nextval('public.team_page_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: users_roles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users_roles ALTER COLUMN id SET DEFAULT nextval('public.users_roles_id_seq'::regclass);


--
-- PostgreSQL database dump complete
--


