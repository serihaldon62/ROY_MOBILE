import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface SocialContentVideo {
  id: string;
  user_id: string;
  store_id: string | null;
  product_id: string | null;
  title: string;
  description: string | null;
  video_url: string | null;
  thumbnail_url: string | null;
  duration_seconds: number;
  status: 'pending' | 'generating' | 'completed' | 'failed';
  credits_used: number;
  prompt_text: string | null;
  created_at: string;
  updated_at: string;
}

export interface ScheduledPost {
  id: string;
  user_id: string;
  store_id: string | null;
  video_id: string;
  platform: 'facebook' | 'instagram';
  ad_account_id: string | null;
  scheduled_for: string;
  caption: string | null;
  hashtags: string[] | null;
  status: 'scheduled' | 'posting' | 'posted' | 'failed' | 'cancelled';
  platform_post_id: string | null;
  error_message: string | null;
  posted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface VideoCredits {
  video_credits: number;
}

export function useSocialContent(storeId?: string) {
  const [videos, setVideos] = useState<SocialContentVideo[]>([]);
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);
  const [videoCredits, setVideoCredits] = useState<number>(0);
  const [creditUsage, setCreditUsage] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchVideoCredits = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('wallets')
        .select('video_credits')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      
      // If no wallet exists, user will get 100 credits when they first use the feature
      setVideoCredits((data as VideoCredits)?.video_credits || 100);
    } catch (error) {
      console.error('Error fetching video credits:', error);
      setVideoCredits(100); // Default to 100 for new users
    }
  }, []);

  const fetchVideos = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('social_content_videos')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setVideos((data || []) as SocialContentVideo[]);
    } catch (error) {
      console.error('Error fetching videos:', error);
    }
  }, []);

  const fetchScheduledPosts = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('scheduled_posts')
        .select('*')
        .eq('user_id', user.id)
        .order('scheduled_for', { ascending: true })
        .limit(50);

      if (error) throw error;
      setScheduledPosts((data || []) as ScheduledPost[]);
    } catch (error) {
      console.error('Error fetching scheduled posts:', error);
    }
  }, []);

  const fetchCreditUsage = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('video_credit_usage')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setCreditUsage(data || []);
    } catch (error) {
      console.error('Error fetching credit usage:', error);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      // Fetch credits first (fastest), then others in parallel
      await fetchVideoCredits();
      await Promise.all([
        fetchVideos(),
        fetchScheduledPosts(),
      ]);
      setIsLoading(false);
      // Fetch usage in background
      fetchCreditUsage();
    };
    loadData();
  }, [fetchVideoCredits, fetchVideos, fetchScheduledPosts, fetchCreditUsage]);

  const generateVideo = async (params: {
    productId?: string;
    productImageUrl: string;
    title: string;
    description?: string;
    promptText: string;
    duration?: number;
  }) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please sign in first');
        return null;
      }

      // Check credits first
      if (videoCredits < 20) {
        toast.error('Insufficient video credits. You need 20 credits to generate a video.');
        return null;
      }

      const toastId = toast.loading('🎬 Generating your video with AI... This takes about 30-60 seconds.');

      const { data, error } = await supabase.functions.invoke('generate-social-video', {
        body: {
          ...params,
          storeId: storeId,
          userId: user.id,
        },
      });

      toast.dismiss(toastId);

      if (error) {
        if (error.message?.includes('insufficient_credits')) {
          toast.error('Insufficient video credits. Please purchase more.');
        } else if (error.message?.includes('Rate limited')) {
          toast.error('Too many requests. Please wait a moment and try again.');
        } else {
          toast.error('Failed to generate video. Please try again.');
        }
        throw error;
      }

      toast.success('🎉 Video generated successfully!');
      
      // Refresh data
      await Promise.all([fetchVideoCredits(), fetchVideos()]);
      
      return data;
    } catch (error) {
      console.error('Error generating video:', error);
      return null;
    }
  };

  const schedulePost = async (params: {
    videoId: string;
    platform: 'facebook' | 'instagram';
    scheduledFor: string;
    caption?: string;
    hashtags?: string[];
    adAccountId?: string;
  }) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('Please sign in first');
        return null;
      }

      const { data, error } = await supabase
        .from('scheduled_posts')
        .insert({
          user_id: user.id,
          store_id: storeId || null,
          video_id: params.videoId,
          platform: params.platform,
          scheduled_for: params.scheduledFor,
          caption: params.caption || null,
          hashtags: params.hashtags || null,
          ad_account_id: params.adAccountId || null,
        })
        .select()
        .single();

      if (error) throw error;
      toast.success(`Post scheduled for ${params.platform}`);
      await fetchScheduledPosts();
      return data as ScheduledPost;
    } catch (error) {
      console.error('Error scheduling post:', error);
      toast.error('Failed to schedule post');
      return null;
    }
  };

  const cancelScheduledPost = async (postId: string) => {
    try {
      const { error } = await supabase
        .from('scheduled_posts')
        .update({ status: 'cancelled' })
        .eq('id', postId);

      if (error) throw error;
      toast.success('Scheduled post cancelled');
      await fetchScheduledPosts();
    } catch (error) {
      console.error('Error cancelling post:', error);
      toast.error('Failed to cancel post');
    }
  };

  const deleteVideo = async (videoId: string) => {
    try {
      const { error } = await supabase
        .from('social_content_videos')
        .delete()
        .eq('id', videoId);

      if (error) throw error;
      toast.success('Video deleted');
      await fetchVideos();
    } catch (error) {
      console.error('Error deleting video:', error);
      toast.error('Failed to delete video');
    }
  };

  const postNow = async (params: {
    videoId: string;
    platform: 'facebook' | 'instagram';
    caption?: string;
    hashtags?: string[];
    adAccountId: string;
  }) => {
    try {
      const { data, error } = await supabase.functions.invoke('post-social-content', {
        body: params,
      });

      if (error) throw error;
      toast.success(`Posted to ${params.platform}!`);
      return data;
    } catch (error) {
      console.error('Error posting content:', error);
      toast.error('Failed to post content');
      return null;
    }
  };

  return {
    videos,
    scheduledPosts,
    videoCredits,
    creditUsage,
    isLoading,
    generateVideo,
    schedulePost,
    cancelScheduledPost,
    deleteVideo,
    postNow,
    refetch: () => Promise.all([
      fetchVideoCredits(),
      fetchVideos(),
      fetchScheduledPosts(),
    ]),
  };
}
