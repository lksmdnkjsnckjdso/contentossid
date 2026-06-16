-- Add onboarding_data column to existing users table
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "onboarding_data" jsonb;
