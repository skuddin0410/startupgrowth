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

SET default_tablespace = '';

--
-- Name: _pages_v _pages_v_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._pages_v
    ADD CONSTRAINT _pages_v_pkey PRIMARY KEY (id);


--
-- Name: _posts_v _posts_v_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_pkey PRIMARY KEY (id);


--
-- Name: _posts_v_rels _posts_v_rels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_pkey PRIMARY KEY (id);


--
-- Name: _posts_v_version_extras_key_figures _posts_v_version_extras_key_figures_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_key_figures
    ADD CONSTRAINT _posts_v_version_extras_key_figures_pkey PRIMARY KEY (id);


--
-- Name: _posts_v_version_extras_quick_read_points _posts_v_version_extras_quick_read_points_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_quick_read_points
    ADD CONSTRAINT _posts_v_version_extras_quick_read_points_pkey PRIMARY KEY (id);


--
-- Name: _posts_v_version_extras_sections _posts_v_version_extras_sections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_sections
    ADD CONSTRAINT _posts_v_version_extras_sections_pkey PRIMARY KEY (id);


--
-- Name: _posts_v_version_extras_toc_labels _posts_v_version_extras_toc_labels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_toc_labels
    ADD CONSTRAINT _posts_v_version_extras_toc_labels_pkey PRIMARY KEY (id);


--
-- Name: about_page_audience about_page_audience_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page_audience
    ADD CONSTRAINT about_page_audience_pkey PRIMARY KEY (id);


--
-- Name: about_page_channels about_page_channels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page_channels
    ADD CONSTRAINT about_page_channels_pkey PRIMARY KEY (id);


--
-- Name: about_page_offer about_page_offer_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page_offer
    ADD CONSTRAINT about_page_offer_pkey PRIMARY KEY (id);


--
-- Name: about_page about_page_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page
    ADD CONSTRAINT about_page_pkey PRIMARY KEY (id);


--
-- Name: about_page_team about_page_team_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page_team
    ADD CONSTRAINT about_page_team_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: authors authors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.authors
    ADD CONSTRAINT authors_pkey PRIMARY KEY (id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: contact_page_phones contact_page_phones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_page_phones
    ADD CONSTRAINT contact_page_phones_pkey PRIMARY KEY (id);


--
-- Name: contact_page contact_page_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_page
    ADD CONSTRAINT contact_page_pkey PRIMARY KEY (id);


--
-- Name: contact_page_rows contact_page_rows_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_page_rows
    ADD CONSTRAINT contact_page_rows_pkey PRIMARY KEY (id);


--
-- Name: deadlines deadlines_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.deadlines
    ADD CONSTRAINT deadlines_pkey PRIMARY KEY (id);


--
-- Name: founder_tools_changes founder_tools_changes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.founder_tools_changes
    ADD CONSTRAINT founder_tools_changes_pkey PRIMARY KEY (id);


--
-- Name: founder_tools_gst_rates founder_tools_gst_rates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.founder_tools_gst_rates
    ADD CONSTRAINT founder_tools_gst_rates_pkey PRIMARY KEY (id);


--
-- Name: founder_tools_help founder_tools_help_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.founder_tools_help
    ADD CONSTRAINT founder_tools_help_pkey PRIMARY KEY (id);


--
-- Name: founder_tools founder_tools_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.founder_tools
    ADD CONSTRAINT founder_tools_pkey PRIMARY KEY (id);


--
-- Name: funding_programs funding_programs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.funding_programs
    ADD CONSTRAINT funding_programs_pkey PRIMARY KEY (id);


--
-- Name: homepage_magazine_points homepage_magazine_points_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_magazine_points
    ADD CONSTRAINT homepage_magazine_points_pkey PRIMARY KEY (id);


--
-- Name: homepage homepage_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage
    ADD CONSTRAINT homepage_pkey PRIMARY KEY (id);


--
-- Name: homepage_promos homepage_promos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_promos
    ADD CONSTRAINT homepage_promos_pkey PRIMARY KEY (id);


--
-- Name: homepage_rels homepage_rels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_rels
    ADD CONSTRAINT homepage_rels_pkey PRIMARY KEY (id);


--
-- Name: homepage_slides_eyebrow homepage_slides_eyebrow_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_slides_eyebrow
    ADD CONSTRAINT homepage_slides_eyebrow_pkey PRIMARY KEY (id);


--
-- Name: homepage_slides homepage_slides_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_slides
    ADD CONSTRAINT homepage_slides_pkey PRIMARY KEY (id);


--
-- Name: media media_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_pkey PRIMARY KEY (id);


--
-- Name: navigation_footer_links navigation_footer_links_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.navigation_footer_links
    ADD CONSTRAINT navigation_footer_links_pkey PRIMARY KEY (id);


--
-- Name: navigation_footer navigation_footer_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.navigation_footer
    ADD CONSTRAINT navigation_footer_pkey PRIMARY KEY (id);


--
-- Name: navigation_items navigation_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.navigation_items
    ADD CONSTRAINT navigation_items_pkey PRIMARY KEY (id);


--
-- Name: navigation navigation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.navigation
    ADD CONSTRAINT navigation_pkey PRIMARY KEY (id);


--
-- Name: newsletter_subscribers newsletter_subscribers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.newsletter_subscribers
    ADD CONSTRAINT newsletter_subscribers_pkey PRIMARY KEY (id);


--
-- Name: pages pages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pages
    ADD CONSTRAINT pages_pkey PRIMARY KEY (id);


--
-- Name: payload_jobs_log payload_jobs_log_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_jobs_log
    ADD CONSTRAINT payload_jobs_log_pkey PRIMARY KEY (id);


--
-- Name: payload_jobs payload_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_jobs
    ADD CONSTRAINT payload_jobs_pkey PRIMARY KEY (id);


--
-- Name: payload_kv payload_kv_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_kv
    ADD CONSTRAINT payload_kv_pkey PRIMARY KEY (id);


--
-- Name: payload_locked_documents payload_locked_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents
    ADD CONSTRAINT payload_locked_documents_pkey PRIMARY KEY (id);


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_pkey PRIMARY KEY (id);


--
-- Name: payload_migrations payload_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_migrations
    ADD CONSTRAINT payload_migrations_pkey PRIMARY KEY (id);


--
-- Name: payload_preferences payload_preferences_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_preferences
    ADD CONSTRAINT payload_preferences_pkey PRIMARY KEY (id);


--
-- Name: payload_preferences_rels payload_preferences_rels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_preferences_rels
    ADD CONSTRAINT payload_preferences_rels_pkey PRIMARY KEY (id);


--
-- Name: podcast_page podcast_page_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.podcast_page
    ADD CONSTRAINT podcast_page_pkey PRIMARY KEY (id);


--
-- Name: podcast_page_videos podcast_page_videos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.podcast_page_videos
    ADD CONSTRAINT podcast_page_videos_pkey PRIMARY KEY (id);


--
-- Name: posts_extras_key_figures posts_extras_key_figures_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_extras_key_figures
    ADD CONSTRAINT posts_extras_key_figures_pkey PRIMARY KEY (id);


--
-- Name: posts_extras_quick_read_points posts_extras_quick_read_points_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_extras_quick_read_points
    ADD CONSTRAINT posts_extras_quick_read_points_pkey PRIMARY KEY (id);


--
-- Name: posts_extras_sections posts_extras_sections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_extras_sections
    ADD CONSTRAINT posts_extras_sections_pkey PRIMARY KEY (id);


--
-- Name: posts_extras_toc_labels posts_extras_toc_labels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_extras_toc_labels
    ADD CONSTRAINT posts_extras_toc_labels_pkey PRIMARY KEY (id);


--
-- Name: posts posts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_pkey PRIMARY KEY (id);


--
-- Name: posts_rels posts_rels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_pkey PRIMARY KEY (id);


--
-- Name: provinces_facts provinces_facts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_facts
    ADD CONSTRAINT provinces_facts_pkey PRIMARY KEY (id);


--
-- Name: provinces_groups_links provinces_groups_links_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_groups_links
    ADD CONSTRAINT provinces_groups_links_pkey PRIMARY KEY (id);


--
-- Name: provinces_groups provinces_groups_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_groups
    ADD CONSTRAINT provinces_groups_pkey PRIMARY KEY (id);


--
-- Name: provinces_industries provinces_industries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_industries
    ADD CONSTRAINT provinces_industries_pkey PRIMARY KEY (id);


--
-- Name: provinces_people provinces_people_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_people
    ADD CONSTRAINT provinces_people_pkey PRIMARY KEY (id);


--
-- Name: provinces provinces_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces
    ADD CONSTRAINT provinces_pkey PRIMARY KEY (id);


--
-- Name: provinces_programs provinces_programs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_programs
    ADD CONSTRAINT provinces_programs_pkey PRIMARY KEY (id);


--
-- Name: provinces_stats provinces_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_stats
    ADD CONSTRAINT provinces_stats_pkey PRIMARY KEY (id);


--
-- Name: provinces_steps provinces_steps_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_steps
    ADD CONSTRAINT provinces_steps_pkey PRIMARY KEY (id);


--
-- Name: provinces_watch provinces_watch_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_watch
    ADD CONSTRAINT provinces_watch_pkey PRIMARY KEY (id);


--
-- Name: redirects redirects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.redirects
    ADD CONSTRAINT redirects_pkey PRIMARY KEY (id);


--
-- Name: redirects_rels redirects_rels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.redirects_rels
    ADD CONSTRAINT redirects_rels_pkey PRIMARY KEY (id);


--
-- Name: sections sections_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sections
    ADD CONSTRAINT sections_pkey PRIMARY KEY (id);


--
-- Name: sections_rels sections_rels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sections_rels
    ADD CONSTRAINT sections_rels_pkey PRIMARY KEY (id);


--
-- Name: site_settings site_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_pkey PRIMARY KEY (id);


--
-- Name: submissions submissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.submissions
    ADD CONSTRAINT submissions_pkey PRIMARY KEY (id);


--
-- Name: tags tags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_pkey PRIMARY KEY (id);


--
-- Name: team_page_events team_page_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page_events
    ADD CONSTRAINT team_page_events_pkey PRIMARY KEY (id);


--
-- Name: team_page_leader team_page_leader_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page_leader
    ADD CONSTRAINT team_page_leader_pkey PRIMARY KEY (id);


--
-- Name: team_page_members team_page_members_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page_members
    ADD CONSTRAINT team_page_members_pkey PRIMARY KEY (id);


--
-- Name: team_page team_page_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page
    ADD CONSTRAINT team_page_pkey PRIMARY KEY (id);


--
-- Name: team_page_routes team_page_routes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page_routes
    ADD CONSTRAINT team_page_routes_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users_roles users_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users_roles
    ADD CONSTRAINT users_roles_pkey PRIMARY KEY (id);


--
-- Name: users_sessions users_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users_sessions
    ADD CONSTRAINT users_sessions_pkey PRIMARY KEY (id);


--
-- Name: _pages_v_autosave_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_autosave_idx ON public._pages_v USING btree (autosave);


--
-- Name: _pages_v_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_created_at_idx ON public._pages_v USING btree (created_at);


--
-- Name: _pages_v_latest_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_latest_idx ON public._pages_v USING btree (latest);


--
-- Name: _pages_v_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_parent_idx ON public._pages_v USING btree (parent_id);


--
-- Name: _pages_v_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_updated_at_idx ON public._pages_v USING btree (updated_at);


--
-- Name: _pages_v_version_meta_version_meta_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_version_meta_version_meta_image_idx ON public._pages_v USING btree (version_meta_image_id);


--
-- Name: _pages_v_version_version__status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_version_version__status_idx ON public._pages_v USING btree (version__status);


--
-- Name: _pages_v_version_version_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_version_version_created_at_idx ON public._pages_v USING btree (version_created_at);


--
-- Name: _pages_v_version_version_featured_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_version_version_featured_image_idx ON public._pages_v USING btree (version_featured_image_id);


--
-- Name: _pages_v_version_version_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_version_version_parent_idx ON public._pages_v USING btree (version_parent_id);


--
-- Name: _pages_v_version_version_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_version_version_slug_idx ON public._pages_v USING btree (version_slug);


--
-- Name: _pages_v_version_version_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_version_version_updated_at_idx ON public._pages_v USING btree (version_updated_at);


--
-- Name: _pages_v_version_version_wp_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _pages_v_version_version_wp_id_idx ON public._pages_v USING btree (version_wp_id);


--
-- Name: _posts_v_autosave_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_autosave_idx ON public._posts_v USING btree (autosave);


--
-- Name: _posts_v_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_created_at_idx ON public._posts_v USING btree (created_at);


--
-- Name: _posts_v_latest_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_latest_idx ON public._posts_v USING btree (latest);


--
-- Name: _posts_v_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_parent_idx ON public._posts_v USING btree (parent_id);


--
-- Name: _posts_v_rels_authors_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_rels_authors_id_idx ON public._posts_v_rels USING btree (authors_id);


--
-- Name: _posts_v_rels_categories_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_rels_categories_id_idx ON public._posts_v_rels USING btree (categories_id);


--
-- Name: _posts_v_rels_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_rels_order_idx ON public._posts_v_rels USING btree ("order");


--
-- Name: _posts_v_rels_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_rels_parent_idx ON public._posts_v_rels USING btree (parent_id);


--
-- Name: _posts_v_rels_path_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_rels_path_idx ON public._posts_v_rels USING btree (path);


--
-- Name: _posts_v_rels_posts_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_rels_posts_id_idx ON public._posts_v_rels USING btree (posts_id);


--
-- Name: _posts_v_rels_tags_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_rels_tags_id_idx ON public._posts_v_rels USING btree (tags_id);


--
-- Name: _posts_v_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_updated_at_idx ON public._posts_v USING btree (updated_at);


--
-- Name: _posts_v_version_extras_key_figures_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_extras_key_figures_order_idx ON public._posts_v_version_extras_key_figures USING btree (_order);


--
-- Name: _posts_v_version_extras_key_figures_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_extras_key_figures_parent_id_idx ON public._posts_v_version_extras_key_figures USING btree (_parent_id);


--
-- Name: _posts_v_version_extras_quick_read_points_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_extras_quick_read_points_order_idx ON public._posts_v_version_extras_quick_read_points USING btree (_order);


--
-- Name: _posts_v_version_extras_quick_read_points_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_extras_quick_read_points_parent_id_idx ON public._posts_v_version_extras_quick_read_points USING btree (_parent_id);


--
-- Name: _posts_v_version_extras_sections_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_extras_sections_order_idx ON public._posts_v_version_extras_sections USING btree (_order);


--
-- Name: _posts_v_version_extras_sections_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_extras_sections_parent_id_idx ON public._posts_v_version_extras_sections USING btree (_parent_id);


--
-- Name: _posts_v_version_extras_toc_labels_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_extras_toc_labels_order_idx ON public._posts_v_version_extras_toc_labels USING btree (_order);


--
-- Name: _posts_v_version_extras_toc_labels_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_extras_toc_labels_parent_id_idx ON public._posts_v_version_extras_toc_labels USING btree (_parent_id);


--
-- Name: _posts_v_version_meta_version_meta_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_meta_version_meta_image_idx ON public._posts_v USING btree (version_meta_image_id);


--
-- Name: _posts_v_version_version__status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version__status_idx ON public._posts_v USING btree (version__status);


--
-- Name: _posts_v_version_version_audio_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_audio_idx ON public._posts_v USING btree (version_audio_id);


--
-- Name: _posts_v_version_version_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_created_at_idx ON public._posts_v USING btree (version_created_at);


--
-- Name: _posts_v_version_version_created_by_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_created_by_idx ON public._posts_v USING btree (version_created_by_id);


--
-- Name: _posts_v_version_version_featured_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_featured_image_idx ON public._posts_v USING btree (version_featured_image_id);


--
-- Name: _posts_v_version_version_is_editors_pick_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_is_editors_pick_idx ON public._posts_v USING btree (version_is_editors_pick);


--
-- Name: _posts_v_version_version_is_featured_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_is_featured_idx ON public._posts_v USING btree (version_is_featured);


--
-- Name: _posts_v_version_version_primary_category_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_primary_category_idx ON public._posts_v USING btree (version_primary_category_id);


--
-- Name: _posts_v_version_version_published_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_published_at_idx ON public._posts_v USING btree (version_published_at);


--
-- Name: _posts_v_version_version_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_slug_idx ON public._posts_v USING btree (version_slug);


--
-- Name: _posts_v_version_version_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_updated_at_idx ON public._posts_v USING btree (version_updated_at);


--
-- Name: _posts_v_version_version_wp_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX _posts_v_version_version_wp_id_idx ON public._posts_v USING btree (version_wp_id);


--
-- Name: about_page_audience_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_audience_order_idx ON public.about_page_audience USING btree (_order);


--
-- Name: about_page_audience_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_audience_parent_id_idx ON public.about_page_audience USING btree (_parent_id);


--
-- Name: about_page_channels_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_channels_order_idx ON public.about_page_channels USING btree (_order);


--
-- Name: about_page_channels_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_channels_parent_id_idx ON public.about_page_channels USING btree (_parent_id);


--
-- Name: about_page_letter_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_letter_image_idx ON public.about_page USING btree (letter_image_id);


--
-- Name: about_page_offer_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_offer_order_idx ON public.about_page_offer USING btree (_order);


--
-- Name: about_page_offer_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_offer_parent_id_idx ON public.about_page_offer USING btree (_parent_id);


--
-- Name: about_page_team_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_team_order_idx ON public.about_page_team USING btree (_order);


--
-- Name: about_page_team_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_team_parent_id_idx ON public.about_page_team USING btree (_parent_id);


--
-- Name: about_page_team_photo_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_team_photo_idx ON public.about_page_team USING btree (photo_id);


--
-- Name: about_page_what_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX about_page_what_image_idx ON public.about_page USING btree (what_image_id);


--
-- Name: audit_logs_action_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_action_idx ON public.audit_logs USING btree (action);


--
-- Name: audit_logs_collection_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_collection_idx ON public.audit_logs USING btree (collection);


--
-- Name: audit_logs_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_created_at_idx ON public.audit_logs USING btree (created_at);


--
-- Name: audit_logs_doc_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_doc_id_idx ON public.audit_logs USING btree (doc_id);


--
-- Name: audit_logs_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_updated_at_idx ON public.audit_logs USING btree (updated_at);


--
-- Name: audit_logs_user_email_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_user_email_idx ON public.audit_logs USING btree (user_email);


--
-- Name: audit_logs_user_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_user_idx ON public.audit_logs USING btree (user_id);


--
-- Name: authors_avatar_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX authors_avatar_idx ON public.authors USING btree (avatar_id);


--
-- Name: authors_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX authors_created_at_idx ON public.authors USING btree (created_at);


--
-- Name: authors_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX authors_slug_idx ON public.authors USING btree (slug);


--
-- Name: authors_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX authors_updated_at_idx ON public.authors USING btree (updated_at);


--
-- Name: authors_wp_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX authors_wp_id_idx ON public.authors USING btree (wp_id);


--
-- Name: categories_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX categories_created_at_idx ON public.categories USING btree (created_at);


--
-- Name: categories_meta_meta_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX categories_meta_meta_image_idx ON public.categories USING btree (meta_image_id);


--
-- Name: categories_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX categories_parent_idx ON public.categories USING btree (parent_id);


--
-- Name: categories_path_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX categories_path_idx ON public.categories USING btree (path);


--
-- Name: categories_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX categories_slug_idx ON public.categories USING btree (slug);


--
-- Name: categories_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX categories_updated_at_idx ON public.categories USING btree (updated_at);


--
-- Name: categories_wp_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX categories_wp_id_idx ON public.categories USING btree (wp_id);


--
-- Name: contact_page_phones_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX contact_page_phones_order_idx ON public.contact_page_phones USING btree (_order);


--
-- Name: contact_page_phones_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX contact_page_phones_parent_id_idx ON public.contact_page_phones USING btree (_parent_id);


--
-- Name: contact_page_rows_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX contact_page_rows_order_idx ON public.contact_page_rows USING btree (_order);


--
-- Name: contact_page_rows_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX contact_page_rows_parent_id_idx ON public.contact_page_rows USING btree (_parent_id);


--
-- Name: deadlines_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX deadlines_active_idx ON public.deadlines USING btree (active);


--
-- Name: deadlines_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX deadlines_created_at_idx ON public.deadlines USING btree (created_at);


--
-- Name: deadlines_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX deadlines_date_idx ON public.deadlines USING btree (date);


--
-- Name: deadlines_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX deadlines_updated_at_idx ON public.deadlines USING btree (updated_at);


--
-- Name: founder_tools_changes_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX founder_tools_changes_order_idx ON public.founder_tools_changes USING btree (_order);


--
-- Name: founder_tools_changes_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX founder_tools_changes_parent_id_idx ON public.founder_tools_changes USING btree (_parent_id);


--
-- Name: founder_tools_gst_rates_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX founder_tools_gst_rates_order_idx ON public.founder_tools_gst_rates USING btree (_order);


--
-- Name: founder_tools_gst_rates_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX founder_tools_gst_rates_parent_id_idx ON public.founder_tools_gst_rates USING btree (_parent_id);


--
-- Name: founder_tools_help_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX founder_tools_help_order_idx ON public.founder_tools_help USING btree (_order);


--
-- Name: founder_tools_help_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX founder_tools_help_parent_id_idx ON public.founder_tools_help USING btree (_parent_id);


--
-- Name: funding_programs_active_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX funding_programs_active_idx ON public.funding_programs USING btree (active);


--
-- Name: funding_programs_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX funding_programs_created_at_idx ON public.funding_programs USING btree (created_at);


--
-- Name: funding_programs_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX funding_programs_order_idx ON public.funding_programs USING btree ("order");


--
-- Name: funding_programs_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX funding_programs_updated_at_idx ON public.funding_programs USING btree (updated_at);


--
-- Name: homepage_interviews_section_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_interviews_section_idx ON public.homepage USING btree (interviews_section_id);


--
-- Name: homepage_magazine_points_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_magazine_points_order_idx ON public.homepage_magazine_points USING btree (_order);


--
-- Name: homepage_magazine_points_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_magazine_points_parent_id_idx ON public.homepage_magazine_points USING btree (_parent_id);


--
-- Name: homepage_promos_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_promos_order_idx ON public.homepage_promos USING btree (_order);


--
-- Name: homepage_promos_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_promos_parent_id_idx ON public.homepage_promos USING btree (_parent_id);


--
-- Name: homepage_rels_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_rels_order_idx ON public.homepage_rels USING btree ("order");


--
-- Name: homepage_rels_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_rels_parent_idx ON public.homepage_rels USING btree (parent_id);


--
-- Name: homepage_rels_path_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_rels_path_idx ON public.homepage_rels USING btree (path);


--
-- Name: homepage_rels_posts_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_rels_posts_id_idx ON public.homepage_rels USING btree (posts_id);


--
-- Name: homepage_rels_sections_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_rels_sections_id_idx ON public.homepage_rels USING btree (sections_id);


--
-- Name: homepage_slides_background_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_slides_background_idx ON public.homepage_slides USING btree (background_id);


--
-- Name: homepage_slides_cover_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_slides_cover_idx ON public.homepage_slides USING btree (cover_id);


--
-- Name: homepage_slides_eyebrow_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_slides_eyebrow_order_idx ON public.homepage_slides_eyebrow USING btree (_order);


--
-- Name: homepage_slides_eyebrow_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_slides_eyebrow_parent_id_idx ON public.homepage_slides_eyebrow USING btree (_parent_id);


--
-- Name: homepage_slides_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_slides_order_idx ON public.homepage_slides USING btree (_order);


--
-- Name: homepage_slides_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX homepage_slides_parent_id_idx ON public.homepage_slides USING btree (_parent_id);


--
-- Name: media_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_created_at_idx ON public.media USING btree (created_at);


--
-- Name: media_created_by_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_created_by_idx ON public.media USING btree (created_by_id);


--
-- Name: media_filename_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX media_filename_idx ON public.media USING btree (filename);


--
-- Name: media_sizes_card_sizes_card_filename_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_sizes_card_sizes_card_filename_idx ON public.media USING btree (sizes_card_filename);


--
-- Name: media_sizes_large_sizes_large_filename_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_sizes_large_sizes_large_filename_idx ON public.media USING btree (sizes_large_filename);


--
-- Name: media_sizes_og_sizes_og_filename_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_sizes_og_sizes_og_filename_idx ON public.media USING btree (sizes_og_filename);


--
-- Name: media_sizes_thumbnail_sizes_thumbnail_filename_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_sizes_thumbnail_sizes_thumbnail_filename_idx ON public.media USING btree (sizes_thumbnail_filename);


--
-- Name: media_sizes_xlarge_sizes_xlarge_filename_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_sizes_xlarge_sizes_xlarge_filename_idx ON public.media USING btree (sizes_xlarge_filename);


--
-- Name: media_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_updated_at_idx ON public.media USING btree (updated_at);


--
-- Name: media_wp_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX media_wp_id_idx ON public.media USING btree (wp_id);


--
-- Name: media_wp_url_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX media_wp_url_idx ON public.media USING btree (wp_url);


--
-- Name: navigation_footer_links_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX navigation_footer_links_order_idx ON public.navigation_footer_links USING btree (_order);


--
-- Name: navigation_footer_links_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX navigation_footer_links_parent_id_idx ON public.navigation_footer_links USING btree (_parent_id);


--
-- Name: navigation_footer_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX navigation_footer_order_idx ON public.navigation_footer USING btree (_order);


--
-- Name: navigation_footer_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX navigation_footer_parent_id_idx ON public.navigation_footer USING btree (_parent_id);


--
-- Name: navigation_items_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX navigation_items_order_idx ON public.navigation_items USING btree (_order);


--
-- Name: navigation_items_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX navigation_items_parent_id_idx ON public.navigation_items USING btree (_parent_id);


--
-- Name: newsletter_subscribers_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX newsletter_subscribers_created_at_idx ON public.newsletter_subscribers USING btree (created_at);


--
-- Name: newsletter_subscribers_email_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX newsletter_subscribers_email_idx ON public.newsletter_subscribers USING btree (email);


--
-- Name: newsletter_subscribers_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX newsletter_subscribers_status_idx ON public.newsletter_subscribers USING btree (status);


--
-- Name: newsletter_subscribers_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX newsletter_subscribers_updated_at_idx ON public.newsletter_subscribers USING btree (updated_at);


--
-- Name: pages__status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pages__status_idx ON public.pages USING btree (_status);


--
-- Name: pages_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pages_created_at_idx ON public.pages USING btree (created_at);


--
-- Name: pages_featured_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pages_featured_image_idx ON public.pages USING btree (featured_image_id);


--
-- Name: pages_meta_meta_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pages_meta_meta_image_idx ON public.pages USING btree (meta_image_id);


--
-- Name: pages_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pages_parent_idx ON public.pages USING btree (parent_id);


--
-- Name: pages_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX pages_slug_idx ON public.pages USING btree (slug);


--
-- Name: pages_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pages_updated_at_idx ON public.pages USING btree (updated_at);


--
-- Name: pages_wp_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX pages_wp_id_idx ON public.pages USING btree (wp_id);


--
-- Name: payload_jobs_completed_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_completed_at_idx ON public.payload_jobs USING btree (completed_at);


--
-- Name: payload_jobs_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_created_at_idx ON public.payload_jobs USING btree (created_at);


--
-- Name: payload_jobs_has_error_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_has_error_idx ON public.payload_jobs USING btree (has_error);


--
-- Name: payload_jobs_log_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_log_order_idx ON public.payload_jobs_log USING btree (_order);


--
-- Name: payload_jobs_log_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_log_parent_id_idx ON public.payload_jobs_log USING btree (_parent_id);


--
-- Name: payload_jobs_processing_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_processing_idx ON public.payload_jobs USING btree (processing);


--
-- Name: payload_jobs_queue_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_queue_idx ON public.payload_jobs USING btree (queue);


--
-- Name: payload_jobs_task_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_task_slug_idx ON public.payload_jobs USING btree (task_slug);


--
-- Name: payload_jobs_total_tried_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_total_tried_idx ON public.payload_jobs USING btree (total_tried);


--
-- Name: payload_jobs_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_updated_at_idx ON public.payload_jobs USING btree (updated_at);


--
-- Name: payload_jobs_wait_until_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_jobs_wait_until_idx ON public.payload_jobs USING btree (wait_until);


--
-- Name: payload_kv_key_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX payload_kv_key_idx ON public.payload_kv USING btree (key);


--
-- Name: payload_locked_documents_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_created_at_idx ON public.payload_locked_documents USING btree (created_at);


--
-- Name: payload_locked_documents_global_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_global_slug_idx ON public.payload_locked_documents USING btree (global_slug);


--
-- Name: payload_locked_documents_rels_audit_logs_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_audit_logs_id_idx ON public.payload_locked_documents_rels USING btree (audit_logs_id);


--
-- Name: payload_locked_documents_rels_authors_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_authors_id_idx ON public.payload_locked_documents_rels USING btree (authors_id);


--
-- Name: payload_locked_documents_rels_categories_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_categories_id_idx ON public.payload_locked_documents_rels USING btree (categories_id);


--
-- Name: payload_locked_documents_rels_deadlines_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_deadlines_id_idx ON public.payload_locked_documents_rels USING btree (deadlines_id);


--
-- Name: payload_locked_documents_rels_funding_programs_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_funding_programs_id_idx ON public.payload_locked_documents_rels USING btree (funding_programs_id);


--
-- Name: payload_locked_documents_rels_media_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_media_id_idx ON public.payload_locked_documents_rels USING btree (media_id);


--
-- Name: payload_locked_documents_rels_newsletter_subscribers_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_newsletter_subscribers_id_idx ON public.payload_locked_documents_rels USING btree (newsletter_subscribers_id);


--
-- Name: payload_locked_documents_rels_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_order_idx ON public.payload_locked_documents_rels USING btree ("order");


--
-- Name: payload_locked_documents_rels_pages_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_pages_id_idx ON public.payload_locked_documents_rels USING btree (pages_id);


--
-- Name: payload_locked_documents_rels_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_parent_idx ON public.payload_locked_documents_rels USING btree (parent_id);


--
-- Name: payload_locked_documents_rels_path_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_path_idx ON public.payload_locked_documents_rels USING btree (path);


--
-- Name: payload_locked_documents_rels_posts_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_posts_id_idx ON public.payload_locked_documents_rels USING btree (posts_id);


--
-- Name: payload_locked_documents_rels_provinces_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_provinces_id_idx ON public.payload_locked_documents_rels USING btree (provinces_id);


--
-- Name: payload_locked_documents_rels_redirects_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_redirects_id_idx ON public.payload_locked_documents_rels USING btree (redirects_id);


--
-- Name: payload_locked_documents_rels_sections_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_sections_id_idx ON public.payload_locked_documents_rels USING btree (sections_id);


--
-- Name: payload_locked_documents_rels_submissions_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_submissions_id_idx ON public.payload_locked_documents_rels USING btree (submissions_id);


--
-- Name: payload_locked_documents_rels_tags_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_tags_id_idx ON public.payload_locked_documents_rels USING btree (tags_id);


--
-- Name: payload_locked_documents_rels_users_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_rels_users_id_idx ON public.payload_locked_documents_rels USING btree (users_id);


--
-- Name: payload_locked_documents_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_locked_documents_updated_at_idx ON public.payload_locked_documents USING btree (updated_at);


--
-- Name: payload_migrations_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_migrations_created_at_idx ON public.payload_migrations USING btree (created_at);


--
-- Name: payload_migrations_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_migrations_updated_at_idx ON public.payload_migrations USING btree (updated_at);


--
-- Name: payload_preferences_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_preferences_created_at_idx ON public.payload_preferences USING btree (created_at);


--
-- Name: payload_preferences_key_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_preferences_key_idx ON public.payload_preferences USING btree (key);


--
-- Name: payload_preferences_rels_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_preferences_rels_order_idx ON public.payload_preferences_rels USING btree ("order");


--
-- Name: payload_preferences_rels_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_preferences_rels_parent_idx ON public.payload_preferences_rels USING btree (parent_id);


--
-- Name: payload_preferences_rels_path_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_preferences_rels_path_idx ON public.payload_preferences_rels USING btree (path);


--
-- Name: payload_preferences_rels_users_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_preferences_rels_users_id_idx ON public.payload_preferences_rels USING btree (users_id);


--
-- Name: payload_preferences_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payload_preferences_updated_at_idx ON public.payload_preferences USING btree (updated_at);


--
-- Name: podcast_page_category_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX podcast_page_category_idx ON public.podcast_page USING btree (category_id);


--
-- Name: podcast_page_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX podcast_page_image_idx ON public.podcast_page USING btree (image_id);


--
-- Name: podcast_page_videos_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX podcast_page_videos_order_idx ON public.podcast_page_videos USING btree (_order);


--
-- Name: podcast_page_videos_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX podcast_page_videos_parent_id_idx ON public.podcast_page_videos USING btree (_parent_id);


--
-- Name: posts__status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts__status_idx ON public.posts USING btree (_status);


--
-- Name: posts_audio_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_audio_idx ON public.posts USING btree (audio_id);


--
-- Name: posts_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_created_at_idx ON public.posts USING btree (created_at);


--
-- Name: posts_created_by_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_created_by_idx ON public.posts USING btree (created_by_id);


--
-- Name: posts_extras_key_figures_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_extras_key_figures_order_idx ON public.posts_extras_key_figures USING btree (_order);


--
-- Name: posts_extras_key_figures_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_extras_key_figures_parent_id_idx ON public.posts_extras_key_figures USING btree (_parent_id);


--
-- Name: posts_extras_quick_read_points_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_extras_quick_read_points_order_idx ON public.posts_extras_quick_read_points USING btree (_order);


--
-- Name: posts_extras_quick_read_points_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_extras_quick_read_points_parent_id_idx ON public.posts_extras_quick_read_points USING btree (_parent_id);


--
-- Name: posts_extras_sections_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_extras_sections_order_idx ON public.posts_extras_sections USING btree (_order);


--
-- Name: posts_extras_sections_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_extras_sections_parent_id_idx ON public.posts_extras_sections USING btree (_parent_id);


--
-- Name: posts_extras_toc_labels_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_extras_toc_labels_order_idx ON public.posts_extras_toc_labels USING btree (_order);


--
-- Name: posts_extras_toc_labels_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_extras_toc_labels_parent_id_idx ON public.posts_extras_toc_labels USING btree (_parent_id);


--
-- Name: posts_featured_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_featured_image_idx ON public.posts USING btree (featured_image_id);


--
-- Name: posts_is_editors_pick_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_is_editors_pick_idx ON public.posts USING btree (is_editors_pick);


--
-- Name: posts_is_featured_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_is_featured_idx ON public.posts USING btree (is_featured);


--
-- Name: posts_meta_meta_image_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_meta_meta_image_idx ON public.posts USING btree (meta_image_id);


--
-- Name: posts_primary_category_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_primary_category_idx ON public.posts USING btree (primary_category_id);


--
-- Name: posts_published_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_published_at_idx ON public.posts USING btree (published_at);


--
-- Name: posts_rels_authors_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_rels_authors_id_idx ON public.posts_rels USING btree (authors_id);


--
-- Name: posts_rels_categories_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_rels_categories_id_idx ON public.posts_rels USING btree (categories_id);


--
-- Name: posts_rels_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_rels_order_idx ON public.posts_rels USING btree ("order");


--
-- Name: posts_rels_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_rels_parent_idx ON public.posts_rels USING btree (parent_id);


--
-- Name: posts_rels_path_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_rels_path_idx ON public.posts_rels USING btree (path);


--
-- Name: posts_rels_posts_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_rels_posts_id_idx ON public.posts_rels USING btree (posts_id);


--
-- Name: posts_rels_tags_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_rels_tags_id_idx ON public.posts_rels USING btree (tags_id);


--
-- Name: posts_search_tsv_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_search_tsv_idx ON public.posts USING gin (public.sg_post_tsv((title)::text, (excerpt)::text, (legacy_html)::text, content));


--
-- Name: posts_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX posts_slug_idx ON public.posts USING btree (slug);


--
-- Name: posts_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX posts_updated_at_idx ON public.posts USING btree (updated_at);


--
-- Name: posts_wp_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX posts_wp_id_idx ON public.posts USING btree (wp_id);


--
-- Name: provinces_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_created_at_idx ON public.provinces USING btree (created_at);


--
-- Name: provinces_facts_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_facts_order_idx ON public.provinces_facts USING btree (_order);


--
-- Name: provinces_facts_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_facts_parent_id_idx ON public.provinces_facts USING btree (_parent_id);


--
-- Name: provinces_groups_links_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_groups_links_order_idx ON public.provinces_groups_links USING btree (_order);


--
-- Name: provinces_groups_links_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_groups_links_parent_id_idx ON public.provinces_groups_links USING btree (_parent_id);


--
-- Name: provinces_groups_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_groups_order_idx ON public.provinces_groups USING btree (_order);


--
-- Name: provinces_groups_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_groups_parent_id_idx ON public.provinces_groups USING btree (_parent_id);


--
-- Name: provinces_icon_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_icon_idx ON public.provinces USING btree (icon_id);


--
-- Name: provinces_industries_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_industries_order_idx ON public.provinces_industries USING btree (_order);


--
-- Name: provinces_industries_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_industries_parent_id_idx ON public.provinces_industries USING btree (_parent_id);


--
-- Name: provinces_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_order_idx ON public.provinces USING btree ("order");


--
-- Name: provinces_people_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_people_order_idx ON public.provinces_people USING btree (_order);


--
-- Name: provinces_people_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_people_parent_id_idx ON public.provinces_people USING btree (_parent_id);


--
-- Name: provinces_photo_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_photo_idx ON public.provinces USING btree (photo_id);


--
-- Name: provinces_programs_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_programs_order_idx ON public.provinces_programs USING btree (_order);


--
-- Name: provinces_programs_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_programs_parent_id_idx ON public.provinces_programs USING btree (_parent_id);


--
-- Name: provinces_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX provinces_slug_idx ON public.provinces USING btree (slug);


--
-- Name: provinces_stats_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_stats_order_idx ON public.provinces_stats USING btree (_order);


--
-- Name: provinces_stats_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_stats_parent_id_idx ON public.provinces_stats USING btree (_parent_id);


--
-- Name: provinces_steps_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_steps_order_idx ON public.provinces_steps USING btree (_order);


--
-- Name: provinces_steps_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_steps_parent_id_idx ON public.provinces_steps USING btree (_parent_id);


--
-- Name: provinces_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_updated_at_idx ON public.provinces USING btree (updated_at);


--
-- Name: provinces_watch_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_watch_order_idx ON public.provinces_watch USING btree (_order);


--
-- Name: provinces_watch_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX provinces_watch_parent_id_idx ON public.provinces_watch USING btree (_parent_id);


--
-- Name: redirects_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX redirects_created_at_idx ON public.redirects USING btree (created_at);


--
-- Name: redirects_from_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX redirects_from_idx ON public.redirects USING btree ("from");


--
-- Name: redirects_rels_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX redirects_rels_order_idx ON public.redirects_rels USING btree ("order");


--
-- Name: redirects_rels_pages_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX redirects_rels_pages_id_idx ON public.redirects_rels USING btree (pages_id);


--
-- Name: redirects_rels_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX redirects_rels_parent_idx ON public.redirects_rels USING btree (parent_id);


--
-- Name: redirects_rels_path_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX redirects_rels_path_idx ON public.redirects_rels USING btree (path);


--
-- Name: redirects_rels_posts_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX redirects_rels_posts_id_idx ON public.redirects_rels USING btree (posts_id);


--
-- Name: redirects_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX redirects_updated_at_idx ON public.redirects USING btree (updated_at);


--
-- Name: sections_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sections_created_at_idx ON public.sections USING btree (created_at);


--
-- Name: sections_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sections_order_idx ON public.sections USING btree ("order");


--
-- Name: sections_rels_categories_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sections_rels_categories_id_idx ON public.sections_rels USING btree (categories_id);


--
-- Name: sections_rels_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sections_rels_order_idx ON public.sections_rels USING btree ("order");


--
-- Name: sections_rels_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sections_rels_parent_idx ON public.sections_rels USING btree (parent_id);


--
-- Name: sections_rels_path_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sections_rels_path_idx ON public.sections_rels USING btree (path);


--
-- Name: sections_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX sections_slug_idx ON public.sections USING btree (slug);


--
-- Name: sections_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sections_updated_at_idx ON public.sections USING btree (updated_at);


--
-- Name: site_settings_story_banner_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX site_settings_story_banner_idx ON public.site_settings USING btree (story_banner_id);


--
-- Name: submissions_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX submissions_created_at_idx ON public.submissions USING btree (created_at);


--
-- Name: submissions_email_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX submissions_email_idx ON public.submissions USING btree (email);


--
-- Name: submissions_ip_hash_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX submissions_ip_hash_idx ON public.submissions USING btree (ip_hash);


--
-- Name: submissions_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX submissions_status_idx ON public.submissions USING btree (status);


--
-- Name: submissions_type_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX submissions_type_idx ON public.submissions USING btree (type);


--
-- Name: submissions_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX submissions_updated_at_idx ON public.submissions USING btree (updated_at);


--
-- Name: tags_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX tags_created_at_idx ON public.tags USING btree (created_at);


--
-- Name: tags_slug_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX tags_slug_idx ON public.tags USING btree (slug);


--
-- Name: tags_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX tags_updated_at_idx ON public.tags USING btree (updated_at);


--
-- Name: tags_wp_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX tags_wp_id_idx ON public.tags USING btree (wp_id);


--
-- Name: team_page_events_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX team_page_events_order_idx ON public.team_page_events USING btree (_order);


--
-- Name: team_page_events_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX team_page_events_parent_id_idx ON public.team_page_events USING btree (_parent_id);


--
-- Name: team_page_leader_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX team_page_leader_order_idx ON public.team_page_leader USING btree (_order);


--
-- Name: team_page_leader_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX team_page_leader_parent_id_idx ON public.team_page_leader USING btree (_parent_id);


--
-- Name: team_page_leader_photo_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX team_page_leader_photo_idx ON public.team_page_leader USING btree (photo_id);


--
-- Name: team_page_members_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX team_page_members_order_idx ON public.team_page_members USING btree (_order);


--
-- Name: team_page_members_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX team_page_members_parent_id_idx ON public.team_page_members USING btree (_parent_id);


--
-- Name: team_page_members_photo_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX team_page_members_photo_idx ON public.team_page_members USING btree (photo_id);


--
-- Name: team_page_routes_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX team_page_routes_order_idx ON public.team_page_routes USING btree (_order);


--
-- Name: team_page_routes_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX team_page_routes_parent_id_idx ON public.team_page_routes USING btree (_parent_id);


--
-- Name: users_author_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_author_idx ON public.users USING btree (author_id);


--
-- Name: users_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_created_at_idx ON public.users USING btree (created_at);


--
-- Name: users_email_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_email_idx ON public.users USING btree (email);


--
-- Name: users_roles_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_roles_order_idx ON public.users_roles USING btree ("order");


--
-- Name: users_roles_parent_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_roles_parent_idx ON public.users_roles USING btree (parent_id);


--
-- Name: users_sessions_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_sessions_order_idx ON public.users_sessions USING btree (_order);


--
-- Name: users_sessions_parent_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_sessions_parent_id_idx ON public.users_sessions USING btree (_parent_id);


--
-- Name: users_updated_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX users_updated_at_idx ON public.users USING btree (updated_at);


--
-- Name: _pages_v _pages_v_parent_id_pages_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._pages_v
    ADD CONSTRAINT _pages_v_parent_id_pages_id_fk FOREIGN KEY (parent_id) REFERENCES public.pages(id) ON DELETE SET NULL;


--
-- Name: _pages_v _pages_v_version_featured_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._pages_v
    ADD CONSTRAINT _pages_v_version_featured_image_id_media_id_fk FOREIGN KEY (version_featured_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: _pages_v _pages_v_version_meta_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._pages_v
    ADD CONSTRAINT _pages_v_version_meta_image_id_media_id_fk FOREIGN KEY (version_meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: _pages_v _pages_v_version_parent_id_pages_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._pages_v
    ADD CONSTRAINT _pages_v_version_parent_id_pages_id_fk FOREIGN KEY (version_parent_id) REFERENCES public.pages(id) ON DELETE SET NULL;


--
-- Name: _posts_v _posts_v_parent_id_posts_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_parent_id_posts_id_fk FOREIGN KEY (parent_id) REFERENCES public.posts(id) ON DELETE SET NULL;


--
-- Name: _posts_v_rels _posts_v_rels_authors_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_authors_fk FOREIGN KEY (authors_id) REFERENCES public.authors(id) ON DELETE CASCADE;


--
-- Name: _posts_v_rels _posts_v_rels_categories_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_categories_fk FOREIGN KEY (categories_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: _posts_v_rels _posts_v_rels_parent_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public._posts_v(id) ON DELETE CASCADE;


--
-- Name: _posts_v_rels _posts_v_rels_posts_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_posts_fk FOREIGN KEY (posts_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: _posts_v_rels _posts_v_rels_tags_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_tags_fk FOREIGN KEY (tags_id) REFERENCES public.tags(id) ON DELETE CASCADE;


--
-- Name: _posts_v _posts_v_version_audio_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_version_audio_id_media_id_fk FOREIGN KEY (version_audio_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: _posts_v _posts_v_version_created_by_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_version_created_by_id_users_id_fk FOREIGN KEY (version_created_by_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: _posts_v_version_extras_key_figures _posts_v_version_extras_key_figures_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_key_figures
    ADD CONSTRAINT _posts_v_version_extras_key_figures_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._posts_v(id) ON DELETE CASCADE;


--
-- Name: _posts_v_version_extras_quick_read_points _posts_v_version_extras_quick_read_points_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_quick_read_points
    ADD CONSTRAINT _posts_v_version_extras_quick_read_points_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._posts_v(id) ON DELETE CASCADE;


--
-- Name: _posts_v_version_extras_sections _posts_v_version_extras_sections_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_sections
    ADD CONSTRAINT _posts_v_version_extras_sections_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._posts_v(id) ON DELETE CASCADE;


--
-- Name: _posts_v_version_extras_toc_labels _posts_v_version_extras_toc_labels_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v_version_extras_toc_labels
    ADD CONSTRAINT _posts_v_version_extras_toc_labels_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._posts_v(id) ON DELETE CASCADE;


--
-- Name: _posts_v _posts_v_version_featured_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_version_featured_image_id_media_id_fk FOREIGN KEY (version_featured_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: _posts_v _posts_v_version_meta_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_version_meta_image_id_media_id_fk FOREIGN KEY (version_meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: _posts_v _posts_v_version_primary_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_version_primary_category_id_categories_id_fk FOREIGN KEY (version_primary_category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: about_page_audience about_page_audience_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page_audience
    ADD CONSTRAINT about_page_audience_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.about_page(id) ON DELETE CASCADE;


--
-- Name: about_page_channels about_page_channels_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page_channels
    ADD CONSTRAINT about_page_channels_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.about_page(id) ON DELETE CASCADE;


--
-- Name: about_page about_page_letter_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page
    ADD CONSTRAINT about_page_letter_image_id_media_id_fk FOREIGN KEY (letter_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: about_page_offer about_page_offer_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page_offer
    ADD CONSTRAINT about_page_offer_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.about_page(id) ON DELETE CASCADE;


--
-- Name: about_page_team about_page_team_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page_team
    ADD CONSTRAINT about_page_team_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.about_page(id) ON DELETE CASCADE;


--
-- Name: about_page_team about_page_team_photo_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page_team
    ADD CONSTRAINT about_page_team_photo_id_media_id_fk FOREIGN KEY (photo_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: about_page about_page_what_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.about_page
    ADD CONSTRAINT about_page_what_image_id_media_id_fk FOREIGN KEY (what_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: audit_logs audit_logs_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: authors authors_avatar_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.authors
    ADD CONSTRAINT authors_avatar_id_media_id_fk FOREIGN KEY (avatar_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: categories categories_meta_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_meta_image_id_media_id_fk FOREIGN KEY (meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: categories categories_parent_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_parent_id_categories_id_fk FOREIGN KEY (parent_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: contact_page_phones contact_page_phones_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_page_phones
    ADD CONSTRAINT contact_page_phones_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.contact_page(id) ON DELETE CASCADE;


--
-- Name: contact_page_rows contact_page_rows_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_page_rows
    ADD CONSTRAINT contact_page_rows_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.contact_page(id) ON DELETE CASCADE;


--
-- Name: founder_tools_changes founder_tools_changes_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.founder_tools_changes
    ADD CONSTRAINT founder_tools_changes_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.founder_tools(id) ON DELETE CASCADE;


--
-- Name: founder_tools_gst_rates founder_tools_gst_rates_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.founder_tools_gst_rates
    ADD CONSTRAINT founder_tools_gst_rates_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.founder_tools(id) ON DELETE CASCADE;


--
-- Name: founder_tools_help founder_tools_help_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.founder_tools_help
    ADD CONSTRAINT founder_tools_help_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.founder_tools(id) ON DELETE CASCADE;


--
-- Name: homepage homepage_interviews_section_id_sections_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage
    ADD CONSTRAINT homepage_interviews_section_id_sections_id_fk FOREIGN KEY (interviews_section_id) REFERENCES public.sections(id) ON DELETE SET NULL;


--
-- Name: homepage_magazine_points homepage_magazine_points_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_magazine_points
    ADD CONSTRAINT homepage_magazine_points_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.homepage(id) ON DELETE CASCADE;


--
-- Name: homepage_promos homepage_promos_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_promos
    ADD CONSTRAINT homepage_promos_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.homepage(id) ON DELETE CASCADE;


--
-- Name: homepage_rels homepage_rels_parent_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_rels
    ADD CONSTRAINT homepage_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.homepage(id) ON DELETE CASCADE;


--
-- Name: homepage_rels homepage_rels_posts_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_rels
    ADD CONSTRAINT homepage_rels_posts_fk FOREIGN KEY (posts_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: homepage_rels homepage_rels_sections_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_rels
    ADD CONSTRAINT homepage_rels_sections_fk FOREIGN KEY (sections_id) REFERENCES public.sections(id) ON DELETE CASCADE;


--
-- Name: homepage_slides homepage_slides_background_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_slides
    ADD CONSTRAINT homepage_slides_background_id_media_id_fk FOREIGN KEY (background_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: homepage_slides homepage_slides_cover_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_slides
    ADD CONSTRAINT homepage_slides_cover_id_media_id_fk FOREIGN KEY (cover_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: homepage_slides_eyebrow homepage_slides_eyebrow_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_slides_eyebrow
    ADD CONSTRAINT homepage_slides_eyebrow_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.homepage_slides(id) ON DELETE CASCADE;


--
-- Name: homepage_slides homepage_slides_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.homepage_slides
    ADD CONSTRAINT homepage_slides_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.homepage(id) ON DELETE CASCADE;


--
-- Name: media media_created_by_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_created_by_id_users_id_fk FOREIGN KEY (created_by_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: navigation_footer_links navigation_footer_links_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.navigation_footer_links
    ADD CONSTRAINT navigation_footer_links_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.navigation_footer(id) ON DELETE CASCADE;


--
-- Name: navigation_footer navigation_footer_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.navigation_footer
    ADD CONSTRAINT navigation_footer_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.navigation(id) ON DELETE CASCADE;


--
-- Name: navigation_items navigation_items_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.navigation_items
    ADD CONSTRAINT navigation_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.navigation(id) ON DELETE CASCADE;


--
-- Name: pages pages_featured_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pages
    ADD CONSTRAINT pages_featured_image_id_media_id_fk FOREIGN KEY (featured_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: pages pages_meta_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pages
    ADD CONSTRAINT pages_meta_image_id_media_id_fk FOREIGN KEY (meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: pages pages_parent_id_pages_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pages
    ADD CONSTRAINT pages_parent_id_pages_id_fk FOREIGN KEY (parent_id) REFERENCES public.pages(id) ON DELETE SET NULL;


--
-- Name: payload_jobs_log payload_jobs_log_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_jobs_log
    ADD CONSTRAINT payload_jobs_log_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.payload_jobs(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_audit_logs_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_audit_logs_fk FOREIGN KEY (audit_logs_id) REFERENCES public.audit_logs(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_authors_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_authors_fk FOREIGN KEY (authors_id) REFERENCES public.authors(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_categories_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_categories_fk FOREIGN KEY (categories_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_deadlines_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_deadlines_fk FOREIGN KEY (deadlines_id) REFERENCES public.deadlines(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_funding_programs_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_funding_programs_fk FOREIGN KEY (funding_programs_id) REFERENCES public.funding_programs(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_media_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_media_fk FOREIGN KEY (media_id) REFERENCES public.media(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_newsletter_subscribers_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_newsletter_subscribers_fk FOREIGN KEY (newsletter_subscribers_id) REFERENCES public.newsletter_subscribers(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_pages_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_pages_fk FOREIGN KEY (pages_id) REFERENCES public.pages(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_parent_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.payload_locked_documents(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_posts_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_posts_fk FOREIGN KEY (posts_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_provinces_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_provinces_fk FOREIGN KEY (provinces_id) REFERENCES public.provinces(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_redirects_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_redirects_fk FOREIGN KEY (redirects_id) REFERENCES public.redirects(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_sections_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_sections_fk FOREIGN KEY (sections_id) REFERENCES public.sections(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_submissions_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_submissions_fk FOREIGN KEY (submissions_id) REFERENCES public.submissions(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_tags_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_tags_fk FOREIGN KEY (tags_id) REFERENCES public.tags(id) ON DELETE CASCADE;


--
-- Name: payload_locked_documents_rels payload_locked_documents_rels_users_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_users_fk FOREIGN KEY (users_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: payload_preferences_rels payload_preferences_rels_parent_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_preferences_rels
    ADD CONSTRAINT payload_preferences_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.payload_preferences(id) ON DELETE CASCADE;


--
-- Name: payload_preferences_rels payload_preferences_rels_users_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payload_preferences_rels
    ADD CONSTRAINT payload_preferences_rels_users_fk FOREIGN KEY (users_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: podcast_page podcast_page_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.podcast_page
    ADD CONSTRAINT podcast_page_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: podcast_page podcast_page_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.podcast_page
    ADD CONSTRAINT podcast_page_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: podcast_page_videos podcast_page_videos_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.podcast_page_videos
    ADD CONSTRAINT podcast_page_videos_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.podcast_page(id) ON DELETE CASCADE;


--
-- Name: posts posts_audio_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_audio_id_media_id_fk FOREIGN KEY (audio_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: posts posts_created_by_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_created_by_id_users_id_fk FOREIGN KEY (created_by_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: posts_extras_key_figures posts_extras_key_figures_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_extras_key_figures
    ADD CONSTRAINT posts_extras_key_figures_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: posts_extras_quick_read_points posts_extras_quick_read_points_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_extras_quick_read_points
    ADD CONSTRAINT posts_extras_quick_read_points_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: posts_extras_sections posts_extras_sections_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_extras_sections
    ADD CONSTRAINT posts_extras_sections_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: posts_extras_toc_labels posts_extras_toc_labels_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_extras_toc_labels
    ADD CONSTRAINT posts_extras_toc_labels_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: posts posts_featured_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_featured_image_id_media_id_fk FOREIGN KEY (featured_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: posts posts_meta_image_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_meta_image_id_media_id_fk FOREIGN KEY (meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: posts posts_primary_category_id_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_primary_category_id_categories_id_fk FOREIGN KEY (primary_category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: posts_rels posts_rels_authors_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_authors_fk FOREIGN KEY (authors_id) REFERENCES public.authors(id) ON DELETE CASCADE;


--
-- Name: posts_rels posts_rels_categories_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_categories_fk FOREIGN KEY (categories_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: posts_rels posts_rels_parent_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: posts_rels posts_rels_posts_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_posts_fk FOREIGN KEY (posts_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: posts_rels posts_rels_tags_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_tags_fk FOREIGN KEY (tags_id) REFERENCES public.tags(id) ON DELETE CASCADE;


--
-- Name: provinces_facts provinces_facts_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_facts
    ADD CONSTRAINT provinces_facts_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.provinces(id) ON DELETE CASCADE;


--
-- Name: provinces_groups_links provinces_groups_links_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_groups_links
    ADD CONSTRAINT provinces_groups_links_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.provinces_groups(id) ON DELETE CASCADE;


--
-- Name: provinces_groups provinces_groups_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_groups
    ADD CONSTRAINT provinces_groups_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.provinces(id) ON DELETE CASCADE;


--
-- Name: provinces provinces_icon_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces
    ADD CONSTRAINT provinces_icon_id_media_id_fk FOREIGN KEY (icon_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: provinces_industries provinces_industries_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_industries
    ADD CONSTRAINT provinces_industries_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.provinces(id) ON DELETE CASCADE;


--
-- Name: provinces_people provinces_people_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_people
    ADD CONSTRAINT provinces_people_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.provinces(id) ON DELETE CASCADE;


--
-- Name: provinces provinces_photo_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces
    ADD CONSTRAINT provinces_photo_id_media_id_fk FOREIGN KEY (photo_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: provinces_programs provinces_programs_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_programs
    ADD CONSTRAINT provinces_programs_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.provinces(id) ON DELETE CASCADE;


--
-- Name: provinces_stats provinces_stats_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_stats
    ADD CONSTRAINT provinces_stats_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.provinces(id) ON DELETE CASCADE;


--
-- Name: provinces_steps provinces_steps_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_steps
    ADD CONSTRAINT provinces_steps_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.provinces(id) ON DELETE CASCADE;


--
-- Name: provinces_watch provinces_watch_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.provinces_watch
    ADD CONSTRAINT provinces_watch_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.provinces(id) ON DELETE CASCADE;


--
-- Name: redirects_rels redirects_rels_pages_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.redirects_rels
    ADD CONSTRAINT redirects_rels_pages_fk FOREIGN KEY (pages_id) REFERENCES public.pages(id) ON DELETE CASCADE;


--
-- Name: redirects_rels redirects_rels_parent_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.redirects_rels
    ADD CONSTRAINT redirects_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.redirects(id) ON DELETE CASCADE;


--
-- Name: redirects_rels redirects_rels_posts_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.redirects_rels
    ADD CONSTRAINT redirects_rels_posts_fk FOREIGN KEY (posts_id) REFERENCES public.posts(id) ON DELETE CASCADE;


--
-- Name: sections_rels sections_rels_categories_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sections_rels
    ADD CONSTRAINT sections_rels_categories_fk FOREIGN KEY (categories_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: sections_rels sections_rels_parent_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sections_rels
    ADD CONSTRAINT sections_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.sections(id) ON DELETE CASCADE;


--
-- Name: site_settings site_settings_story_banner_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_story_banner_id_media_id_fk FOREIGN KEY (story_banner_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: team_page_events team_page_events_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page_events
    ADD CONSTRAINT team_page_events_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.team_page(id) ON DELETE CASCADE;


--
-- Name: team_page_leader team_page_leader_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page_leader
    ADD CONSTRAINT team_page_leader_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.team_page(id) ON DELETE CASCADE;


--
-- Name: team_page_leader team_page_leader_photo_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page_leader
    ADD CONSTRAINT team_page_leader_photo_id_media_id_fk FOREIGN KEY (photo_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: team_page_members team_page_members_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page_members
    ADD CONSTRAINT team_page_members_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.team_page(id) ON DELETE CASCADE;


--
-- Name: team_page_members team_page_members_photo_id_media_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page_members
    ADD CONSTRAINT team_page_members_photo_id_media_id_fk FOREIGN KEY (photo_id) REFERENCES public.media(id) ON DELETE SET NULL;


--
-- Name: team_page_routes team_page_routes_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_page_routes
    ADD CONSTRAINT team_page_routes_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.team_page(id) ON DELETE CASCADE;


--
-- Name: users users_author_id_authors_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_author_id_authors_id_fk FOREIGN KEY (author_id) REFERENCES public.authors(id) ON DELETE SET NULL;


--
-- Name: users_roles users_roles_parent_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users_roles
    ADD CONSTRAINT users_roles_parent_fk FOREIGN KEY (parent_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: users_sessions users_sessions_parent_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users_sessions
    ADD CONSTRAINT users_sessions_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: _pages_v; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public._pages_v ENABLE ROW LEVEL SECURITY;

--
-- Name: _posts_v; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public._posts_v ENABLE ROW LEVEL SECURITY;

--
-- Name: _posts_v_rels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public._posts_v_rels ENABLE ROW LEVEL SECURITY;

--
-- Name: _posts_v_version_extras_key_figures; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public._posts_v_version_extras_key_figures ENABLE ROW LEVEL SECURITY;

--
-- Name: _posts_v_version_extras_quick_read_points; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public._posts_v_version_extras_quick_read_points ENABLE ROW LEVEL SECURITY;

--
-- Name: _posts_v_version_extras_sections; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public._posts_v_version_extras_sections ENABLE ROW LEVEL SECURITY;

--
-- Name: _posts_v_version_extras_toc_labels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public._posts_v_version_extras_toc_labels ENABLE ROW LEVEL SECURITY;

--
-- Name: about_page; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.about_page ENABLE ROW LEVEL SECURITY;

--
-- Name: about_page_audience; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.about_page_audience ENABLE ROW LEVEL SECURITY;

--
-- Name: about_page_channels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.about_page_channels ENABLE ROW LEVEL SECURITY;

--
-- Name: about_page_offer; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.about_page_offer ENABLE ROW LEVEL SECURITY;

--
-- Name: about_page_team; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.about_page_team ENABLE ROW LEVEL SECURITY;

--
-- Name: audit_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: authors; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;

--
-- Name: categories; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

--
-- Name: contact_page; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.contact_page ENABLE ROW LEVEL SECURITY;

--
-- Name: contact_page_phones; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.contact_page_phones ENABLE ROW LEVEL SECURITY;

--
-- Name: contact_page_rows; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.contact_page_rows ENABLE ROW LEVEL SECURITY;

--
-- Name: deadlines; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.deadlines ENABLE ROW LEVEL SECURITY;

--
-- Name: founder_tools; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.founder_tools ENABLE ROW LEVEL SECURITY;

--
-- Name: founder_tools_changes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.founder_tools_changes ENABLE ROW LEVEL SECURITY;

--
-- Name: founder_tools_gst_rates; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.founder_tools_gst_rates ENABLE ROW LEVEL SECURITY;

--
-- Name: founder_tools_help; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.founder_tools_help ENABLE ROW LEVEL SECURITY;

--
-- Name: funding_programs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.funding_programs ENABLE ROW LEVEL SECURITY;

--
-- Name: homepage; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.homepage ENABLE ROW LEVEL SECURITY;

--
-- Name: homepage_magazine_points; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.homepage_magazine_points ENABLE ROW LEVEL SECURITY;

--
-- Name: homepage_promos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.homepage_promos ENABLE ROW LEVEL SECURITY;

--
-- Name: homepage_rels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.homepage_rels ENABLE ROW LEVEL SECURITY;

--
-- Name: homepage_slides; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.homepage_slides ENABLE ROW LEVEL SECURITY;

--
-- Name: homepage_slides_eyebrow; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.homepage_slides_eyebrow ENABLE ROW LEVEL SECURITY;

--
-- Name: media; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;

--
-- Name: navigation; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.navigation ENABLE ROW LEVEL SECURITY;

--
-- Name: navigation_footer; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.navigation_footer ENABLE ROW LEVEL SECURITY;

--
-- Name: navigation_footer_links; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.navigation_footer_links ENABLE ROW LEVEL SECURITY;

--
-- Name: navigation_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;

--
-- Name: newsletter_subscribers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

--
-- Name: pages; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;

--
-- Name: payload_jobs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payload_jobs ENABLE ROW LEVEL SECURITY;

--
-- Name: payload_jobs_log; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payload_jobs_log ENABLE ROW LEVEL SECURITY;

--
-- Name: payload_kv; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payload_kv ENABLE ROW LEVEL SECURITY;

--
-- Name: payload_locked_documents; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payload_locked_documents ENABLE ROW LEVEL SECURITY;

--
-- Name: payload_locked_documents_rels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payload_locked_documents_rels ENABLE ROW LEVEL SECURITY;

--
-- Name: payload_migrations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payload_migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: payload_preferences; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payload_preferences ENABLE ROW LEVEL SECURITY;

--
-- Name: payload_preferences_rels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payload_preferences_rels ENABLE ROW LEVEL SECURITY;

--
-- Name: podcast_page; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.podcast_page ENABLE ROW LEVEL SECURITY;

--
-- Name: podcast_page_videos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.podcast_page_videos ENABLE ROW LEVEL SECURITY;

--
-- Name: posts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

--
-- Name: posts_extras_key_figures; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.posts_extras_key_figures ENABLE ROW LEVEL SECURITY;

--
-- Name: posts_extras_quick_read_points; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.posts_extras_quick_read_points ENABLE ROW LEVEL SECURITY;

--
-- Name: posts_extras_sections; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.posts_extras_sections ENABLE ROW LEVEL SECURITY;

--
-- Name: posts_extras_toc_labels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.posts_extras_toc_labels ENABLE ROW LEVEL SECURITY;

--
-- Name: posts_rels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.posts_rels ENABLE ROW LEVEL SECURITY;

--
-- Name: provinces; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.provinces ENABLE ROW LEVEL SECURITY;

--
-- Name: provinces_facts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.provinces_facts ENABLE ROW LEVEL SECURITY;

--
-- Name: provinces_groups; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.provinces_groups ENABLE ROW LEVEL SECURITY;

--
-- Name: provinces_groups_links; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.provinces_groups_links ENABLE ROW LEVEL SECURITY;

--
-- Name: provinces_industries; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.provinces_industries ENABLE ROW LEVEL SECURITY;

--
-- Name: provinces_people; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.provinces_people ENABLE ROW LEVEL SECURITY;

--
-- Name: provinces_programs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.provinces_programs ENABLE ROW LEVEL SECURITY;

--
-- Name: provinces_stats; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.provinces_stats ENABLE ROW LEVEL SECURITY;

--
-- Name: provinces_steps; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.provinces_steps ENABLE ROW LEVEL SECURITY;

--
-- Name: provinces_watch; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.provinces_watch ENABLE ROW LEVEL SECURITY;

--
-- Name: redirects; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.redirects ENABLE ROW LEVEL SECURITY;

--
-- Name: redirects_rels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.redirects_rels ENABLE ROW LEVEL SECURITY;

--
-- Name: sections; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;

--
-- Name: sections_rels; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.sections_rels ENABLE ROW LEVEL SECURITY;

--
-- Name: site_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: submissions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

--
-- Name: tags; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;

--
-- Name: team_page; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.team_page ENABLE ROW LEVEL SECURITY;

--
-- Name: team_page_events; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.team_page_events ENABLE ROW LEVEL SECURITY;

--
-- Name: team_page_leader; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.team_page_leader ENABLE ROW LEVEL SECURITY;

--
-- Name: team_page_members; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.team_page_members ENABLE ROW LEVEL SECURITY;

--
-- Name: team_page_routes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.team_page_routes ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

--
-- Name: users_roles; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.users_roles ENABLE ROW LEVEL SECURITY;

--
-- Name: users_sessions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.users_sessions ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--


