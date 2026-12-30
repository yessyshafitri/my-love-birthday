CREATE TABLE "content" (
  "id" INTEGER NOT NULL DEFAULT 1,
  "greeting_title" TEXT,
  "greeting_body" TEXT,
  "letter_title" TEXT,
  "letter_body" TEXT,
  "letter_signature" TEXT,
  "gift_card_text" TEXT,
  "music_title" TEXT,
  "music_path" TEXT,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "content_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "moments" (
  "id" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "media_path" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "moments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "login_attempts" (
  "id" TEXT NOT NULL,
  "ip_hash" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "login_attempts_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "login_attempts_ip_hash_created_at_idx" ON "login_attempts"("ip_hash", "created_at");
CREATE INDEX "login_attempts_created_at_idx" ON "login_attempts"("created_at");

-- PENTING: aktifkan RLS tanpa policy, supaya tabel tidak bisa dibaca lewat API publik Supabase.
-- Aplikasi tetap bisa mengakses karena terhubung sebagai pemilik tabel.
ALTER TABLE "content" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "moments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "login_attempts" ENABLE ROW LEVEL SECURITY;
