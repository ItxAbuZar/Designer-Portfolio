-- ============================================================
-- Portfolio Platform – Initial Database Schema
-- Migration: 20260713000000_init_schema.sql
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE project_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE service_status AS ENUM ('draft', 'published');
CREATE TYPE message_status AS ENUM ('new', 'read', 'replied', 'archived', 'spam');
CREATE TYPE message_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE testimonial_status AS ENUM ('draft', 'published');
CREATE TYPE smtp_test_status AS ENUM ('success', 'failed');

-- ============================================================
-- USER PROFILES
-- ============================================================
CREATE TABLE public.user_profiles (
  id             UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name      TEXT,
  avatar_url     TEXT,
  role           TEXT NOT NULL DEFAULT 'admin',
  bio            TEXT,
  headline       TEXT,
  location       TEXT,
  website        TEXT,
  linkedin_url   TEXT,
  behance_url    TEXT,
  instagram_url  TEXT,
  years_of_experience INTEGER,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- PROJECTS
-- ============================================================
CREATE TABLE public.projects (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title              TEXT NOT NULL,
  slug               TEXT NOT NULL UNIQUE,
  description        TEXT,
  short_description  TEXT,
  cover_image_url    TEXT,
  category           TEXT NOT NULL,
  status             project_status NOT NULL DEFAULT 'draft',
  is_featured        BOOLEAN NOT NULL DEFAULT FALSE,
  client_name        TEXT,
  client_industry    TEXT,
  project_year       INTEGER,
  duration           TEXT,
  challenge          TEXT,
  process            TEXT,
  solution           TEXT,
  outcome            TEXT,
  sort_order         INTEGER NOT NULL DEFAULT 0,
  view_count         INTEGER NOT NULL DEFAULT 0,
  seo_title          TEXT,
  seo_description    TEXT,
  og_image_url       TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at       TIMESTAMPTZ
);

CREATE INDEX idx_projects_status   ON public.projects(status);
CREATE INDEX idx_projects_category ON public.projects(category);
CREATE INDEX idx_projects_slug     ON public.projects(slug);
CREATE INDEX idx_projects_featured ON public.projects(is_featured) WHERE is_featured = TRUE;
CREATE INDEX idx_projects_sort     ON public.projects(sort_order);

-- ============================================================
-- PROJECT GALLERY
-- ============================================================
CREATE TABLE public.project_gallery (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id  UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url   TEXT NOT NULL,
  caption     TEXT,
  alt_text    TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_project_gallery_project ON public.project_gallery(project_id);

-- ============================================================
-- TAGS
-- ============================================================
CREATE TABLE public.tags (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT NOT NULL,
  slug       TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.project_tags (
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  tag_id     UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, tag_id)
);

-- ============================================================
-- SOFTWARE / TOOLS
-- ============================================================
CREATE TABLE public.software (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  icon_url    TEXT,
  category    TEXT,
  proficiency INTEGER CHECK (proficiency BETWEEN 1 AND 100),
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.project_software (
  project_id  UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  software_id UUID NOT NULL REFERENCES public.software(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, software_id)
);

-- ============================================================
-- SERVICES
-- ============================================================
CREATE TABLE public.services (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title            TEXT NOT NULL,
  slug             TEXT NOT NULL UNIQUE,
  description      TEXT,
  icon             TEXT,
  cover_image_url  TEXT,
  is_featured      BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order       INTEGER NOT NULL DEFAULT 0,
  status           service_status NOT NULL DEFAULT 'draft',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.service_faqs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_id  UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  question    TEXT NOT NULL,
  answer      TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_services_status ON public.services(status);
CREATE INDEX idx_service_faqs_service ON public.service_faqs(service_id);

-- ============================================================
-- TESTIMONIALS
-- ============================================================
CREATE TABLE public.testimonials (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_name         TEXT NOT NULL,
  client_title        TEXT,
  client_company      TEXT,
  client_avatar_url   TEXT,
  content             TEXT NOT NULL,
  rating              INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  is_featured         BOOLEAN NOT NULL DEFAULT FALSE,
  project_id          UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  service_id          UUID REFERENCES public.services(id) ON DELETE SET NULL,
  status              testimonial_status NOT NULL DEFAULT 'draft',
  sort_order          INTEGER NOT NULL DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_testimonials_status   ON public.testimonials(status);
CREATE INDEX idx_testimonials_featured ON public.testimonials(is_featured) WHERE is_featured = TRUE;

-- ============================================================
-- RESUMES
-- ============================================================
CREATE TABLE public.resumes (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  file_name    TEXT NOT NULL,
  file_url     TEXT NOT NULL,
  file_size    BIGINT,
  is_active    BOOLEAN NOT NULL DEFAULT FALSE,
  version      INTEGER NOT NULL DEFAULT 1,
  uploaded_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_resumes_active ON public.resumes(is_active) WHERE is_active = TRUE;

-- ============================================================
-- CONTACT MESSAGES
-- ============================================================
CREATE TABLE public.contact_messages (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name           TEXT NOT NULL,
  email          TEXT NOT NULL,
  phone          TEXT,
  company        TEXT,
  service_type   TEXT,
  budget         TEXT,
  timeline       TEXT,
  message        TEXT NOT NULL,
  attachment_url TEXT,
  status         message_status NOT NULL DEFAULT 'new',
  priority       message_priority NOT NULL DEFAULT 'medium',
  internal_notes TEXT,
  ip_address     INET,
  user_agent     TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  replied_at     TIMESTAMPTZ
);

CREATE INDEX idx_contact_messages_status   ON public.contact_messages(status);
CREATE INDEX idx_contact_messages_priority ON public.contact_messages(priority);
CREATE INDEX idx_contact_messages_email    ON public.contact_messages(email);
CREATE INDEX idx_contact_messages_created  ON public.contact_messages(created_at DESC);

-- ============================================================
-- SITE SETTINGS (key-value store)
-- ============================================================
CREATE TABLE public.site_settings (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key         TEXT NOT NULL UNIQUE,
  value       JSONB NOT NULL DEFAULT '{}',
  description TEXT,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- SMTP SETTINGS
-- ============================================================
CREATE TABLE public.smtp_settings (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  host             TEXT NOT NULL DEFAULT 'smtp.gmail.com',
  port             INTEGER NOT NULL DEFAULT 587,
  secure           BOOLEAN NOT NULL DEFAULT FALSE,
  user_email       TEXT NOT NULL,
  app_password     TEXT NOT NULL,
  from_name        TEXT NOT NULL DEFAULT 'Portfolio Contact',
  to_email         TEXT NOT NULL,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  last_tested_at   TIMESTAMPTZ,
  last_test_status smtp_test_status,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- AUDIT LOGS
-- ============================================================
CREATE TABLE public.audit_logs (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action         TEXT NOT NULL,
  resource_type  TEXT NOT NULL,
  resource_id    UUID,
  metadata       JSONB,
  ip_address     INET,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user     ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_resource ON public.audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_created  ON public.audit_logs(created_at DESC);

-- ============================================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
CREATE TRIGGER trg_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_contact_messages_updated_at
  BEFORE UPDATE ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_smtp_settings_updated_at
  BEFORE UPDATE ON public.smtp_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- AUTO-PUBLISH TRIGGER: set published_at when status → published
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_project_published_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'published' AND OLD.status != 'published' THEN
    NEW.published_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_project_published_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_project_published_at();

-- ============================================================
-- AUTO-CREATE USER PROFILE ON SIGNUP
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.user_profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_gallery   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tags      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.software          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_software  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_faqs      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.smtp_settings     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs        ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ (projects, gallery, tags, software, services, testimonials, resumes)
CREATE POLICY "Public read published projects"
  ON public.projects FOR SELECT
  USING (status = 'published');

CREATE POLICY "Public read project gallery"
  ON public.project_gallery FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_id AND p.status = 'published'
  ));

CREATE POLICY "Public read tags"
  ON public.tags FOR SELECT USING (TRUE);

CREATE POLICY "Public read project_tags"
  ON public.project_tags FOR SELECT USING (TRUE);

CREATE POLICY "Public read software"
  ON public.software FOR SELECT USING (TRUE);

CREATE POLICY "Public read project_software"
  ON public.project_software FOR SELECT USING (TRUE);

CREATE POLICY "Public read published services"
  ON public.services FOR SELECT
  USING (status = 'published');

CREATE POLICY "Public read service_faqs"
  ON public.service_faqs FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.services s
    WHERE s.id = service_id AND s.status = 'published'
  ));

CREATE POLICY "Public read published testimonials"
  ON public.testimonials FOR SELECT
  USING (status = 'published');

CREATE POLICY "Public read active resume"
  ON public.resumes FOR SELECT
  USING (is_active = TRUE);

-- PUBLIC INSERT (contact messages only)
CREATE POLICY "Anyone can submit contact messages"
  ON public.contact_messages FOR INSERT
  WITH CHECK (TRUE);

-- ADMIN FULL ACCESS (authenticated users only — single admin portfolio)
CREATE POLICY "Admin full access to projects"
  ON public.projects FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to project_gallery"
  ON public.project_gallery FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to tags"
  ON public.tags FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to project_tags"
  ON public.project_tags FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to software"
  ON public.software FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to project_software"
  ON public.project_software FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to services"
  ON public.services FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to service_faqs"
  ON public.service_faqs FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to testimonials"
  ON public.testimonials FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to resumes"
  ON public.resumes FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin read contact_messages"
  ON public.contact_messages FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin update contact_messages"
  ON public.contact_messages FOR UPDATE
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin delete contact_messages"
  ON public.contact_messages FOR DELETE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to user_profiles"
  ON public.user_profiles FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admin full access to site_settings"
  ON public.site_settings FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to smtp_settings"
  ON public.smtp_settings FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin full access to audit_logs"
  ON public.audit_logs FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- ============================================================
-- STORAGE BUCKETS (run in Supabase dashboard or via API)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('project-images', 'project-images', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('service-images', 'service-images', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('attachments', 'attachments', false);
