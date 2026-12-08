-- Last-touch ad campaign (bx_cmp cookie: utm_* / gad_campaignid) on interaction
-- events, so /admin/quiz can show quiz conversion per campaign, not only per
-- channel. Safe to re-run.
ALTER TABLE "Event" ADD COLUMN IF NOT EXISTS "campaign" TEXT;
