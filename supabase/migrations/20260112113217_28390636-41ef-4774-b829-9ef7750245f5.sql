-- Add moderation fields to store_reels table
ALTER TABLE public.store_reels 
ADD COLUMN IF NOT EXISTS moderation_status TEXT DEFAULT 'pending' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'under_review')),
ADD COLUMN IF NOT EXISTS quality_score INTEGER DEFAULT 0 CHECK (quality_score >= 0 AND quality_score <= 100),
ADD COLUMN IF NOT EXISTS safety_score INTEGER DEFAULT 0 CHECK (safety_score >= 0 AND safety_score <= 100),
ADD COLUMN IF NOT EXISTS positivity_score INTEGER DEFAULT 0 CHECK (positivity_score >= 0 AND positivity_score <= 100),
ADD COLUMN IF NOT EXISTS overall_score INTEGER DEFAULT 0 CHECK (overall_score >= 0 AND overall_score <= 100),
ADD COLUMN IF NOT EXISTS moderation_notes TEXT,
ADD COLUMN IF NOT EXISTS moderated_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- Create index for faster filtering of approved reels
CREATE INDEX IF NOT EXISTS idx_store_reels_moderation_status ON public.store_reels(moderation_status);
CREATE INDEX IF NOT EXISTS idx_store_reels_overall_score ON public.store_reels(overall_score DESC);

-- Comment on columns for clarity
COMMENT ON COLUMN public.store_reels.moderation_status IS 'Content moderation status: pending, approved, rejected, under_review';
COMMENT ON COLUMN public.store_reels.quality_score IS 'AI-assessed video quality score (0-100)';
COMMENT ON COLUMN public.store_reels.safety_score IS 'AI-assessed safety score - no harmful/illegal content (0-100)';
COMMENT ON COLUMN public.store_reels.positivity_score IS 'AI-assessed positivity/compassion score (0-100)';
COMMENT ON COLUMN public.store_reels.overall_score IS 'Combined weighted score for ranking (0-100)';