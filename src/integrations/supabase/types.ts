export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      affiliate_clicks: {
        Row: {
          affiliate_link_id: string
          created_at: string
          id: string
          ip_address: string | null
          referrer: string | null
          user_agent: string | null
        }
        Insert: {
          affiliate_link_id: string
          created_at?: string
          id?: string
          ip_address?: string | null
          referrer?: string | null
          user_agent?: string | null
        }
        Update: {
          affiliate_link_id?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          referrer?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_clicks_affiliate_link_id_fkey"
            columns: ["affiliate_link_id"]
            isOneToOne: false
            referencedRelation: "affiliate_links"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_commissions: {
        Row: {
          affiliate_id: string
          affiliate_link_id: string | null
          commission_amount: number
          commission_rate: number
          created_at: string
          id: string
          order_id: string
          order_total: number
          paid_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          affiliate_id: string
          affiliate_link_id?: string | null
          commission_amount: number
          commission_rate: number
          created_at?: string
          id?: string
          order_id: string
          order_total: number
          paid_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          affiliate_id?: string
          affiliate_link_id?: string | null
          commission_amount?: number
          commission_rate?: number
          created_at?: string
          id?: string
          order_id?: string
          order_total?: number
          paid_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_commissions_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_commissions_affiliate_link_id_fkey"
            columns: ["affiliate_link_id"]
            isOneToOne: false
            referencedRelation: "affiliate_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_commissions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_links: {
        Row: {
          affiliate_id: string
          clicks: number
          conversions: number
          created_at: string
          id: string
          link_code: string
          product_id: string
        }
        Insert: {
          affiliate_id: string
          clicks?: number
          conversions?: number
          created_at?: string
          id?: string
          link_code: string
          product_id: string
        }
        Update: {
          affiliate_id?: string
          clicks?: number
          conversions?: number
          created_at?: string
          id?: string
          link_code?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_links_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "affiliate_links_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliates: {
        Row: {
          bank_details: Json | null
          commission_rate: number
          created_at: string
          id: string
          payout_threshold: number
          referral_code: string
          status: Database["public"]["Enums"]["affiliate_status"]
          total_clicks: number
          total_earnings: number
          total_orders: number
          updated_at: string
          user_id: string
        }
        Insert: {
          bank_details?: Json | null
          commission_rate?: number
          created_at?: string
          id?: string
          payout_threshold?: number
          referral_code: string
          status?: Database["public"]["Enums"]["affiliate_status"]
          total_clicks?: number
          total_earnings?: number
          total_orders?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          bank_details?: Json | null
          commission_rate?: number
          created_at?: string
          id?: string
          payout_threshold?: number
          referral_code?: string
          status?: Database["public"]["Enums"]["affiliate_status"]
          total_clicks?: number
          total_earnings?: number
          total_orders?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_usage: {
        Row: {
          created_at: string
          credits_used: number
          feature: string
          id: string
          message_preview: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          credits_used?: number
          feature?: string
          id?: string
          message_preview?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          credits_used?: number
          feature?: string
          id?: string
          message_preview?: string | null
          user_id?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: Json | null
          created_at: string
          email: string
          id: string
          last_order_at: string | null
          name: string
          notes: string | null
          phone: string | null
          store_id: string
          tags: string[] | null
          total_orders: number | null
          total_spent: number | null
          updated_at: string
        }
        Insert: {
          address?: Json | null
          created_at?: string
          email: string
          id?: string
          last_order_at?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          store_id: string
          tags?: string[] | null
          total_orders?: number | null
          total_spent?: number | null
          updated_at?: string
        }
        Update: {
          address?: Json | null
          created_at?: string
          email?: string
          id?: string
          last_order_at?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          store_id?: string
          tags?: string[] | null
          total_orders?: number | null
          total_spent?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customers_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_zones: {
        Row: {
          created_at: string
          delivery_fee: number | null
          estimated_days: number | null
          id: string
          is_active: boolean | null
          min_order_amount: number | null
          name: string
          pincode_ranges: string[] | null
          store_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          delivery_fee?: number | null
          estimated_days?: number | null
          id?: string
          is_active?: boolean | null
          min_order_amount?: number | null
          name: string
          pincode_ranges?: string[] | null
          store_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          delivery_fee?: number | null
          estimated_days?: number | null
          id?: string
          is_active?: boolean | null
          min_order_amount?: number | null
          name?: string
          pincode_ranges?: string[] | null
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "delivery_zones_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_zones_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      giveaway_entries: {
        Row: {
          admin_notes: string | null
          business_name: string
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string | null
          social_post_link: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          business_name: string
          created_at?: string
          email: string
          full_name: string
          id?: string
          phone?: string | null
          social_post_link: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          business_name?: string
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
          social_post_link?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          company: string | null
          created_at: string
          email: string | null
          id: string
          linkedin_url: string | null
          name: string
          notes: string | null
          source: string | null
          status: string
          store_id: string
          title: string | null
          updated_at: string
          website_url: string | null
        }
        Insert: {
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          linkedin_url?: string | null
          name: string
          notes?: string | null
          source?: string | null
          status?: string
          store_id: string
          title?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          linkedin_url?: string | null
          name?: string
          notes?: string | null
          source?: string | null
          status?: string
          store_id?: string
          title?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      live_stream_messages: {
        Row: {
          created_at: string
          id: string
          message: string
          sender_name: string
          stream_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          sender_name: string
          stream_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          sender_name?: string
          stream_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_stream_messages_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      live_stream_signals: {
        Row: {
          created_at: string
          id: string
          signal_data: Json
          signal_type: string
          stream_id: string
          viewer_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          signal_data: Json
          signal_type: string
          stream_id: string
          viewer_id: string
        }
        Update: {
          created_at?: string
          id?: string
          signal_data?: Json
          signal_type?: string
          stream_id?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_stream_signals_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      live_streams: {
        Row: {
          created_at: string
          ended_at: string | null
          id: string
          started_at: string
          status: string
          store_id: string
          title: string
          updated_at: string
          viewer_count: number | null
        }
        Insert: {
          created_at?: string
          ended_at?: string | null
          id?: string
          started_at?: string
          status?: string
          store_id: string
          title?: string
          updated_at?: string
          viewer_count?: number | null
        }
        Update: {
          created_at?: string
          ended_at?: string | null
          id?: string
          started_at?: string
          status?: string
          store_id?: string
          title?: string
          updated_at?: string
          viewer_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "live_streams_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_streams_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      migration_requests: {
        Row: {
          admin_notes: string | null
          created_at: string
          file_name: string | null
          file_url: string | null
          id: string
          payment_amount: number | null
          payment_status: string | null
          request_type: string
          source_url: string | null
          status: string
          store_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          file_name?: string | null
          file_url?: string | null
          id?: string
          payment_amount?: number | null
          payment_status?: string | null
          request_type: string
          source_url?: string | null
          status?: string
          store_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          file_name?: string | null
          file_url?: string | null
          id?: string
          payment_amount?: number | null
          payment_status?: string | null
          request_type?: string
          source_url?: string | null
          status?: string
          store_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "migration_requests_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "migration_requests_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          affiliate_id: string | null
          affiliate_link_id: string | null
          billing_address: Json | null
          created_at: string
          customer_email: string
          customer_id: string | null
          customer_name: string
          customer_phone: string | null
          delivered_at: string | null
          delivery_notes: string | null
          delivery_partner: string | null
          id: string
          invoice_generated_at: string | null
          invoice_number: string | null
          items: Json
          payment_status: string
          shipped_at: string | null
          shipping_address: Json | null
          status: string
          store_id: string
          stripe_payment_intent_id: string | null
          subtotal: number
          total: number
          tracking_number: string | null
          updated_at: string
        }
        Insert: {
          affiliate_id?: string | null
          affiliate_link_id?: string | null
          billing_address?: Json | null
          created_at?: string
          customer_email: string
          customer_id?: string | null
          customer_name: string
          customer_phone?: string | null
          delivered_at?: string | null
          delivery_notes?: string | null
          delivery_partner?: string | null
          id?: string
          invoice_generated_at?: string | null
          invoice_number?: string | null
          items?: Json
          payment_status?: string
          shipped_at?: string | null
          shipping_address?: Json | null
          status?: string
          store_id: string
          stripe_payment_intent_id?: string | null
          subtotal?: number
          total?: number
          tracking_number?: string | null
          updated_at?: string
        }
        Update: {
          affiliate_id?: string | null
          affiliate_link_id?: string | null
          billing_address?: Json | null
          created_at?: string
          customer_email?: string
          customer_id?: string | null
          customer_name?: string
          customer_phone?: string | null
          delivered_at?: string | null
          delivery_notes?: string | null
          delivery_partner?: string | null
          id?: string
          invoice_generated_at?: string | null
          invoice_number?: string | null
          items?: Json
          payment_status?: string
          shipped_at?: string | null
          shipping_address?: Json | null
          status?: string
          store_id?: string
          stripe_payment_intent_id?: string | null
          subtotal?: number
          total?: number
          tracking_number?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_affiliate_link_id_fkey"
            columns: ["affiliate_link_id"]
            isOneToOne: false
            referencedRelation: "affiliate_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category: string | null
          compare_at_price: number | null
          created_at: string
          description: string | null
          id: string
          images: string[] | null
          inventory_quantity: number
          is_active: boolean | null
          name: string
          price: number
          procurement_price: number | null
          sku: string | null
          store_id: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          images?: string[] | null
          inventory_quantity?: number
          is_active?: boolean | null
          name: string
          price?: number
          procurement_price?: number | null
          sku?: string | null
          store_id: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          compare_at_price?: number | null
          created_at?: string
          description?: string | null
          id?: string
          images?: string[] | null
          inventory_quantity?: number
          is_active?: boolean | null
          name?: string
          price?: number
          procurement_price?: number | null
          sku?: string | null
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reward_actions: {
        Row: {
          action_reference_id: string | null
          action_type: string
          blockchain_synced: boolean | null
          blockchain_tx_hash: string | null
          created_at: string
          id: string
          metadata: Json | null
          points_earned: number
          user_id: string
        }
        Insert: {
          action_reference_id?: string | null
          action_type: string
          blockchain_synced?: boolean | null
          blockchain_tx_hash?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          points_earned: number
          user_id: string
        }
        Update: {
          action_reference_id?: string | null
          action_type?: string
          blockchain_synced?: boolean | null
          blockchain_tx_hash?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          points_earned?: number
          user_id?: string
        }
        Relationships: []
      }
      scheduled_posts: {
        Row: {
          ad_account_id: string | null
          caption: string | null
          created_at: string
          error_message: string | null
          hashtags: string[] | null
          id: string
          platform: string
          platform_post_id: string | null
          posted_at: string | null
          scheduled_for: string
          status: string | null
          store_id: string | null
          updated_at: string
          user_id: string
          video_id: string | null
        }
        Insert: {
          ad_account_id?: string | null
          caption?: string | null
          created_at?: string
          error_message?: string | null
          hashtags?: string[] | null
          id?: string
          platform: string
          platform_post_id?: string | null
          posted_at?: string | null
          scheduled_for: string
          status?: string | null
          store_id?: string | null
          updated_at?: string
          user_id: string
          video_id?: string | null
        }
        Update: {
          ad_account_id?: string | null
          caption?: string | null
          created_at?: string
          error_message?: string | null
          hashtags?: string[] | null
          id?: string
          platform?: string
          platform_post_id?: string | null
          posted_at?: string | null
          scheduled_for?: string
          status?: string | null
          store_id?: string | null
          updated_at?: string
          user_id?: string
          video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_posts_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "social_ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_posts_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "social_content_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      settlements: {
        Row: {
          created_at: string
          id: string
          order_id: string
          order_total: number
          platform_commission: number
          platform_commission_rate: number
          seller_amount: number
          settled_at: string | null
          status: string
          store_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          order_total: number
          platform_commission: number
          platform_commission_rate?: number
          seller_amount: number
          settled_at?: string | null
          status?: string
          store_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          order_total?: number
          platform_commission?: number
          platform_commission_rate?: number
          seller_amount?: number
          settled_at?: string | null
          status?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "settlements_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlements_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlements_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      social_ad_accounts: {
        Row: {
          access_token: string
          account_id: string
          account_name: string | null
          created_at: string
          id: string
          is_active: boolean | null
          permissions: string[] | null
          platform: string
          refresh_token: string | null
          store_id: string | null
          token_expires_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_token: string
          account_id: string
          account_name?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          permissions?: string[] | null
          platform: string
          refresh_token?: string | null
          store_id?: string | null
          token_expires_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string
          account_id?: string
          account_name?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          permissions?: string[] | null
          platform?: string
          refresh_token?: string | null
          store_id?: string | null
          token_expires_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_ad_accounts_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_ad_accounts_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      social_ad_campaigns: {
        Row: {
          ad_account_id: string | null
          ad_creative: Json | null
          ai_generated_content: Json | null
          budget_amount: number | null
          budget_type: string | null
          created_at: string
          currency: string | null
          end_date: string | null
          id: string
          name: string
          objective: string
          performance_metrics: Json | null
          platform: string
          platform_ad_id: string | null
          platform_adset_id: string | null
          platform_campaign_id: string | null
          start_date: string | null
          status: string
          store_id: string | null
          targeting: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          ad_account_id?: string | null
          ad_creative?: Json | null
          ai_generated_content?: Json | null
          budget_amount?: number | null
          budget_type?: string | null
          created_at?: string
          currency?: string | null
          end_date?: string | null
          id?: string
          name: string
          objective: string
          performance_metrics?: Json | null
          platform: string
          platform_ad_id?: string | null
          platform_adset_id?: string | null
          platform_campaign_id?: string | null
          start_date?: string | null
          status?: string
          store_id?: string | null
          targeting?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ad_account_id?: string | null
          ad_creative?: Json | null
          ai_generated_content?: Json | null
          budget_amount?: number | null
          budget_type?: string | null
          created_at?: string
          currency?: string | null
          end_date?: string | null
          id?: string
          name?: string
          objective?: string
          performance_metrics?: Json | null
          platform?: string
          platform_ad_id?: string | null
          platform_adset_id?: string | null
          platform_campaign_id?: string | null
          start_date?: string | null
          status?: string
          store_id?: string | null
          targeting?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_ad_campaigns_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "social_ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_ad_campaigns_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_ad_campaigns_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      social_content_videos: {
        Row: {
          created_at: string
          credits_used: number | null
          description: string | null
          duration_seconds: number | null
          id: string
          product_id: string | null
          prompt_text: string | null
          status: string | null
          store_id: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          user_id: string
          video_url: string | null
        }
        Insert: {
          created_at?: string
          credits_used?: number | null
          description?: string | null
          duration_seconds?: number | null
          id?: string
          product_id?: string | null
          prompt_text?: string | null
          status?: string | null
          store_id?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          credits_used?: number | null
          description?: string | null
          duration_seconds?: number | null
          id?: string
          product_id?: string | null
          prompt_text?: string | null
          status?: string | null
          store_id?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_content_videos_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_content_videos_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_content_videos_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_reels: {
        Row: {
          created_at: string
          description: string | null
          duration_seconds: number | null
          id: string
          is_active: boolean | null
          like_count: number | null
          moderated_at: string | null
          moderation_notes: string | null
          moderation_status: string | null
          overall_score: number | null
          positivity_score: number | null
          product_ids: string[] | null
          quality_score: number | null
          rejection_reason: string | null
          safety_score: number | null
          store_id: string
          thumbnail_url: string | null
          title: string | null
          updated_at: string
          video_url: string
          view_count: number | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_active?: boolean | null
          like_count?: number | null
          moderated_at?: string | null
          moderation_notes?: string | null
          moderation_status?: string | null
          overall_score?: number | null
          positivity_score?: number | null
          product_ids?: string[] | null
          quality_score?: number | null
          rejection_reason?: string | null
          safety_score?: number | null
          store_id: string
          thumbnail_url?: string | null
          title?: string | null
          updated_at?: string
          video_url: string
          view_count?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          duration_seconds?: number | null
          id?: string
          is_active?: boolean | null
          like_count?: number | null
          moderated_at?: string | null
          moderation_notes?: string | null
          moderation_status?: string | null
          overall_score?: number | null
          positivity_score?: number | null
          product_ids?: string[] | null
          quality_score?: number | null
          rejection_reason?: string | null
          safety_score?: number | null
          store_id?: string
          thumbnail_url?: string | null
          title?: string | null
          updated_at?: string
          video_url?: string
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "store_reels_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_reels_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_reviews: {
        Row: {
          created_at: string
          id: string
          is_verified_purchase: boolean | null
          order_id: string | null
          rating: number
          review_text: string | null
          reviewer_email: string | null
          reviewer_name: string
          store_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_verified_purchase?: boolean | null
          order_id?: string | null
          rating: number
          review_text?: string | null
          reviewer_email?: string | null
          reviewer_name: string
          store_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_verified_purchase?: boolean | null
          order_id?: string | null
          rating?: number
          review_text?: string | null
          reviewer_email?: string | null
          reviewer_name?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_reviews_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_reviews_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          ai_generated_description: string | null
          ai_setup_completed: boolean | null
          average_rating: number | null
          business_city: string | null
          business_country: string | null
          business_latitude: number | null
          business_longitude: number | null
          business_postal_code: string | null
          business_registration_number: string | null
          business_registration_type: string | null
          business_state: string | null
          business_street_address: string | null
          business_type: string | null
          catalog_method: string | null
          city: string | null
          cod_enabled: boolean | null
          country: string | null
          created_at: string
          custom_domain: string | null
          delivery_partners: string[] | null
          delivery_zones: string[] | null
          description: string | null
          domain_verified: boolean | null
          facebook_page_id: string | null
          gst_number: string | null
          gst_registered: boolean | null
          hsn_codes: boolean | null
          id: string
          instagram_handle: string | null
          invoice_auto_generate: boolean | null
          invoice_footer: string | null
          invoice_prefix: string | null
          is_published: boolean | null
          latitude: number | null
          logo_url: string | null
          longitude: number | null
          marketplace_visible: boolean | null
          name: string
          niches: string[] | null
          onboarding_completed: boolean | null
          payment_methods: string[] | null
          primary_color: string | null
          self_delivery: boolean | null
          show_on_marketplace: boolean | null
          slug: string
          social_connections_configured: boolean | null
          stripe_connected: boolean | null
          tagline: string | null
          theme_config: Json | null
          total_reviews: number | null
          updated_at: string
          use_platform_payments: boolean | null
          user_id: string
          webhook_url: string | null
          whatsapp_community_link: string | null
        }
        Insert: {
          ai_generated_description?: string | null
          ai_setup_completed?: boolean | null
          average_rating?: number | null
          business_city?: string | null
          business_country?: string | null
          business_latitude?: number | null
          business_longitude?: number | null
          business_postal_code?: string | null
          business_registration_number?: string | null
          business_registration_type?: string | null
          business_state?: string | null
          business_street_address?: string | null
          business_type?: string | null
          catalog_method?: string | null
          city?: string | null
          cod_enabled?: boolean | null
          country?: string | null
          created_at?: string
          custom_domain?: string | null
          delivery_partners?: string[] | null
          delivery_zones?: string[] | null
          description?: string | null
          domain_verified?: boolean | null
          facebook_page_id?: string | null
          gst_number?: string | null
          gst_registered?: boolean | null
          hsn_codes?: boolean | null
          id?: string
          instagram_handle?: string | null
          invoice_auto_generate?: boolean | null
          invoice_footer?: string | null
          invoice_prefix?: string | null
          is_published?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          marketplace_visible?: boolean | null
          name: string
          niches?: string[] | null
          onboarding_completed?: boolean | null
          payment_methods?: string[] | null
          primary_color?: string | null
          self_delivery?: boolean | null
          show_on_marketplace?: boolean | null
          slug: string
          social_connections_configured?: boolean | null
          stripe_connected?: boolean | null
          tagline?: string | null
          theme_config?: Json | null
          total_reviews?: number | null
          updated_at?: string
          use_platform_payments?: boolean | null
          user_id: string
          webhook_url?: string | null
          whatsapp_community_link?: string | null
        }
        Update: {
          ai_generated_description?: string | null
          ai_setup_completed?: boolean | null
          average_rating?: number | null
          business_city?: string | null
          business_country?: string | null
          business_latitude?: number | null
          business_longitude?: number | null
          business_postal_code?: string | null
          business_registration_number?: string | null
          business_registration_type?: string | null
          business_state?: string | null
          business_street_address?: string | null
          business_type?: string | null
          catalog_method?: string | null
          city?: string | null
          cod_enabled?: boolean | null
          country?: string | null
          created_at?: string
          custom_domain?: string | null
          delivery_partners?: string[] | null
          delivery_zones?: string[] | null
          description?: string | null
          domain_verified?: boolean | null
          facebook_page_id?: string | null
          gst_number?: string | null
          gst_registered?: boolean | null
          hsn_codes?: boolean | null
          id?: string
          instagram_handle?: string | null
          invoice_auto_generate?: boolean | null
          invoice_footer?: string | null
          invoice_prefix?: string | null
          is_published?: boolean | null
          latitude?: number | null
          logo_url?: string | null
          longitude?: number | null
          marketplace_visible?: boolean | null
          name?: string
          niches?: string[] | null
          onboarding_completed?: boolean | null
          payment_methods?: string[] | null
          primary_color?: string | null
          self_delivery?: boolean | null
          show_on_marketplace?: boolean | null
          slug?: string
          social_connections_configured?: boolean | null
          stripe_connected?: boolean | null
          tagline?: string | null
          theme_config?: Json | null
          total_reviews?: number | null
          updated_at?: string
          use_platform_payments?: boolean | null
          user_id?: string
          webhook_url?: string | null
          whatsapp_community_link?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          current_period_end: string | null
          id: string
          plan: string
          product_limit: number
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_period_end?: string | null
          id?: string
          plan?: string
          product_limit?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_period_end?: string | null
          id?: string
          plan?: string
          product_limit?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          created_at: string
          id: string
          notification_email: string | null
          preferred_payment_gateway: string | null
          razorpay_key_id: string | null
          razorpay_key_secret: string | null
          resend_api_key: string | null
          runway_api_key: string | null
          salesforce_client_id: string | null
          salesforce_client_secret: string | null
          salesforce_connected: boolean | null
          salesforce_instance_url: string | null
          salesforce_refresh_token: string | null
          smtp_enabled: boolean | null
          smtp_from_email: string | null
          smtp_from_name: string | null
          smtp_host: string | null
          smtp_password: string | null
          smtp_port: number | null
          smtp_username: string | null
          stripe_publishable_key: string | null
          stripe_secret_key: string | null
          updated_at: string
          user_id: string
          whatsapp_api_key: string | null
          whatsapp_phone_number: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          notification_email?: string | null
          preferred_payment_gateway?: string | null
          razorpay_key_id?: string | null
          razorpay_key_secret?: string | null
          resend_api_key?: string | null
          runway_api_key?: string | null
          salesforce_client_id?: string | null
          salesforce_client_secret?: string | null
          salesforce_connected?: boolean | null
          salesforce_instance_url?: string | null
          salesforce_refresh_token?: string | null
          smtp_enabled?: boolean | null
          smtp_from_email?: string | null
          smtp_from_name?: string | null
          smtp_host?: string | null
          smtp_password?: string | null
          smtp_port?: number | null
          smtp_username?: string | null
          stripe_publishable_key?: string | null
          stripe_secret_key?: string | null
          updated_at?: string
          user_id: string
          whatsapp_api_key?: string | null
          whatsapp_phone_number?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          notification_email?: string | null
          preferred_payment_gateway?: string | null
          razorpay_key_id?: string | null
          razorpay_key_secret?: string | null
          resend_api_key?: string | null
          runway_api_key?: string | null
          salesforce_client_id?: string | null
          salesforce_client_secret?: string | null
          salesforce_connected?: boolean | null
          salesforce_instance_url?: string | null
          salesforce_refresh_token?: string | null
          smtp_enabled?: boolean | null
          smtp_from_email?: string | null
          smtp_from_name?: string | null
          smtp_host?: string | null
          smtp_password?: string | null
          smtp_port?: number | null
          smtp_username?: string | null
          stripe_publishable_key?: string | null
          stripe_secret_key?: string | null
          updated_at?: string
          user_id?: string
          whatsapp_api_key?: string | null
          whatsapp_phone_number?: string | null
        }
        Relationships: []
      }
      video_credit_usage: {
        Row: {
          action: string | null
          created_at: string
          credits_used: number | null
          id: string
          user_id: string
          video_id: string | null
        }
        Insert: {
          action?: string | null
          created_at?: string
          credits_used?: number | null
          id?: string
          user_id: string
          video_id?: string | null
        }
        Update: {
          action?: string | null
          created_at?: string
          credits_used?: number | null
          id?: string
          user_id?: string
          video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "video_credit_usage_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "social_content_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          created_at: string
          description: string
          id: string
          reference_id: string | null
          transaction_type: string
          wallet_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          description: string
          id?: string
          reference_id?: string | null
          transaction_type: string
          wallet_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string
          id?: string
          reference_id?: string | null
          transaction_type?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          ai_credits: number
          created_at: string
          gll_balance: number
          id: string
          total_earned: number
          updated_at: string
          user_id: string
          video_credits: number
        }
        Insert: {
          ai_credits?: number
          created_at?: string
          gll_balance?: number
          id?: string
          total_earned?: number
          updated_at?: string
          user_id: string
          video_credits?: number
        }
        Update: {
          ai_credits?: number
          created_at?: string
          gll_balance?: number
          id?: string
          total_earned?: number
          updated_at?: string
          user_id?: string
          video_credits?: number
        }
        Relationships: []
      }
      withdrawal_requests: {
        Row: {
          amount: number
          bank_account_name: string | null
          bank_account_number: string | null
          bank_ifsc_code: string | null
          bank_name: string | null
          created_at: string
          id: string
          notes: string | null
          processed_at: string | null
          processed_by: string | null
          status: string
          store_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_ifsc_code?: string | null
          bank_name?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          store_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_ifsc_code?: string | null
          bank_name?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          processed_at?: string | null
          processed_by?: string | null
          status?: string
          store_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "withdrawal_requests_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "public_store_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "withdrawal_requests_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_store_info: {
        Row: {
          description: string | null
          id: string | null
          is_published: boolean | null
          logo_url: string | null
          name: string | null
          primary_color: string | null
          slug: string | null
          tagline: string | null
          theme_config: Json | null
          user_id: string | null
        }
        Insert: {
          description?: string | null
          id?: string | null
          is_published?: boolean | null
          logo_url?: string | null
          name?: string | null
          primary_color?: string | null
          slug?: string | null
          tagline?: string | null
          theme_config?: Json | null
          user_id?: string | null
        }
        Update: {
          description?: string | null
          id?: string | null
          is_published?: boolean | null
          logo_url?: string | null
          name?: string | null
          primary_color?: string | null
          slug?: string | null
          tagline?: string | null
          theme_config?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_ai_credits: {
        Args: { p_credits: number; p_source?: string; p_user_id: string }
        Returns: Json
      }
      add_video_credits: {
        Args: { p_credits: number; p_source?: string; p_user_id: string }
        Returns: Json
      }
      award_gll_points: {
        Args: {
          p_action_type: string
          p_metadata?: Json
          p_points: number
          p_reference_id?: string
          p_user_id: string
        }
        Returns: Json
      }
      get_seller_whatsapp: { Args: { seller_user_id: string }; Returns: string }
      use_ai_credit: {
        Args: {
          p_feature?: string
          p_message_preview?: string
          p_user_id: string
        }
        Returns: Json
      }
      use_video_credits: {
        Args: { p_credits?: number; p_user_id: string; p_video_id?: string }
        Returns: Json
      }
    }
    Enums: {
      affiliate_status: "pending" | "approved" | "rejected" | "suspended"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      affiliate_status: ["pending", "approved", "rejected", "suspended"],
    },
  },
} as const
