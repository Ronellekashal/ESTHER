CREATE DATABASE IF NOT EXISTS wedding_elegance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wedding_elegance;

CREATE TABLE IF NOT EXISTS wedding_settings (
  id CHAR(36) PRIMARY KEY,
  groom_first_name VARCHAR(80) NOT NULL DEFAULT 'Hervé',
  bride_first_name VARCHAR(80) NOT NULL DEFAULT 'Esther',
  slogan VARCHAR(255) NOT NULL DEFAULT 'Deux cœurs, une histoire, une éternité.',
  hero_title VARCHAR(120) NOT NULL DEFAULT 'NOUS NOUS MARIONS !',
  wedding_date DATE NOT NULL DEFAULT '2027-02-19',
  wedding_datetime VARCHAR(40) NOT NULL DEFAULT '2027-02-19T09:00:00+02:00',
  rsvp_deadline VARCHAR(40) NOT NULL DEFAULT '2027-01-31T23:59:59+02:00',
  hero_image_url TEXT,
  invitation_quote TEXT,
  invitation_message TEXT,
  dress_code_evening VARCHAR(255) NOT NULL DEFAULT 'BLACK ELEGANCE — Tenue noire uniquement',
  contact_email VARCHAR(160),
  contact_phone VARCHAR(40),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id CHAR(36) PRIMARY KEY,
  event_type ENUM('civil', 'religious', 'evening') NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  subtitle VARCHAR(160),
  description TEXT,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  venue_name VARCHAR(160) NOT NULL,
  address VARCHAR(255) NOT NULL,
  city VARCHAR(100),
  google_maps_url TEXT,
  theme_name VARCHAR(200),
  dress_code VARCHAR(255),
  display_order INT NOT NULL DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS guest_categories (
  id CHAR(36) PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  label VARCHAR(100) NOT NULL UNIQUE,
  display_order INT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS guests (
  id CHAR(36) PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  couple_or_family_name VARCHAR(150),
  country_code VARCHAR(10) NOT NULL DEFAULT '+243',
  whatsapp_number VARCHAR(30) NOT NULL,
  whatsapp_e164 VARCHAR(35) NOT NULL UNIQUE,
  category_id CHAR(36),
  allocated_seats INT NOT NULL DEFAULT 1,
  rsvp_status ENUM('pending', 'confirmed', 'declined') NOT NULL DEFAULT 'pending',
  whatsapp_consent BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invitations (
  id CHAR(36) PRIMARY KEY,
  guest_id CHAR(36) NOT NULL UNIQUE,
  access_token VARCHAR(120) NOT NULL UNIQUE,
  checkin_code VARCHAR(60) NOT NULL UNIQUE,
  pdf_status ENUM('pending', 'generated', 'failed') NOT NULL DEFAULT 'pending',
  pdf_storage_path TEXT,
  is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rsvp (
  id CHAR(36) PRIMARY KEY,
  guest_id CHAR(36) NOT NULL UNIQUE,
  invitation_id CHAR(36) NOT NULL,
  attending BOOLEAN NOT NULL,
  confirmed_seats INT NOT NULL DEFAULT 0,
  dietary_notes TEXT,
  message TEXT,
  responded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS participants (
  id CHAR(36) PRIMARY KEY,
  rsvp_id CHAR(36) NOT NULL,
  guest_id CHAR(36) NOT NULL,
  invitation_id CHAR(36) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS drinks (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(40) NOT NULL DEFAULT 'Soft',
  description TEXT,
  image_url TEXT,
  is_alcoholic BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS guest_drink_preferences (
  id CHAR(36) PRIMARY KEY,
  participant_id CHAR(36) NOT NULL UNIQUE,
  guest_id CHAR(36) NOT NULL,
  drink_id CHAR(36) NOT NULL,
  selected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS guest_messages (
  id CHAR(36) PRIMARY KEY,
  guest_id CHAR(36),
  author_name VARCHAR(120) NOT NULL,
  message TEXT NOT NULL,
  emoji VARCHAR(16) DEFAULT '❤️',
  photo_url TEXT,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  couple_reply TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO guest_categories (id, slug, label, display_order) VALUES
  ('cat-famille-marie', 'famille-marie', 'Famille du marié', 1),
  ('cat-famille-mariee', 'famille-mariee', 'Famille de la mariée', 2),
  ('cat-eglise', 'eglise', 'Église', 3),
  ('cat-amis', 'amis', 'Amis', 4);
