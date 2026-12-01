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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      affiliate_clicks: {
        Row: {
          affiliate_id: string
          created_at: string
          id: string
          ip_address: string | null
          referrer_url: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          created_at?: string
          id?: string
          ip_address?: string | null
          referrer_url?: string | null
          user_agent?: string | null
        }
        Update: {
          affiliate_id?: string
          created_at?: string
          id?: string
          ip_address?: string | null
          referrer_url?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_clicks_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliates: {
        Row: {
          commission_rate: number
          created_at: string
          email: string | null
          id: string
          name: string | null
          referral_code: string
          referral_url: string | null
          referred_by: string | null
          status: string
          total_clicks: number
          total_commission: number
          total_conversions: number
          total_sales: number
          total_signups: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          commission_rate?: number
          created_at?: string
          email?: string | null
          id?: string
          name?: string | null
          referral_code: string
          referral_url?: string | null
          referred_by?: string | null
          status?: string
          total_clicks?: number
          total_commission?: number
          total_conversions?: number
          total_sales?: number
          total_signups?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          commission_rate?: number
          created_at?: string
          email?: string | null
          id?: string
          name?: string | null
          referral_code?: string
          referral_url?: string | null
          referred_by?: string | null
          status?: string
          total_clicks?: number
          total_commission?: number
          total_conversions?: number
          total_sales?: number
          total_signups?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliates_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      blog_post_categories: {
        Row: {
          category_id: string
          created_at: string
          id: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          id?: string
          post_id: string
        }
        Update: {
          category_id?: string
          created_at?: string
          id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_post_categories_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_faqs: {
        Row: {
          answer: string
          created_at: string
          display_order: number
          id: string
          post_id: string
          question: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          display_order?: number
          id?: string
          post_id: string
          question: string
        }
        Update: {
          answer?: string
          created_at?: string
          display_order?: number
          id?: string
          post_id?: string
          question?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_faqs_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_products: {
        Row: {
          created_at: string
          id: string
          post_id: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          product_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_products_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_post_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_quiz_options: {
        Row: {
          created_at: string
          display_order: number
          id: string
          label: string
          post_id: string
          product_id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          label: string
          post_id: string
          product_id: string
          reason?: string | null
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          label?: string
          post_id?: string
          product_id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_quiz_options_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_post_quiz_options_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author_id: string | null
          content: string | null
          content_type: string
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          is_featured: boolean
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          scheduled_at: string | null
          slug: string
          status: string
          title: string
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          content?: string | null
          content_type?: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          is_featured?: boolean
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          scheduled_at?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          author_id?: string | null
          content?: string | null
          content_type?: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          is_featured?: boolean
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          scheduled_at?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      business_registrations: {
        Row: {
          agreement_accepted: boolean
          approved_at: string | null
          approved_by: string | null
          assigned_sponsor_id: string | null
          county_city: string
          created_at: string
          email: string | null
          entry_fee: number
          full_name: string
          has_sponsor: boolean
          id: string
          phone: string
          rejection_reason: string | null
          sponsor_membership_id: string | null
          sponsor_name: string | null
          sponsor_phone: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agreement_accepted?: boolean
          approved_at?: string | null
          approved_by?: string | null
          assigned_sponsor_id?: string | null
          county_city: string
          created_at?: string
          email?: string | null
          entry_fee?: number
          full_name: string
          has_sponsor?: boolean
          id?: string
          phone: string
          rejection_reason?: string | null
          sponsor_membership_id?: string | null
          sponsor_name?: string | null
          sponsor_phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          agreement_accepted?: boolean
          approved_at?: string | null
          approved_by?: string | null
          assigned_sponsor_id?: string | null
          county_city?: string
          created_at?: string
          email?: string | null
          entry_fee?: number
          full_name?: string
          has_sponsor?: boolean
          id?: string
          phone?: string
          rejection_reason?: string | null
          sponsor_membership_id?: string | null
          sponsor_name?: string | null
          sponsor_phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_registrations_assigned_sponsor_id_fkey"
            columns: ["assigned_sponsor_id"]
            isOneToOne: false
            referencedRelation: "business_registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          display_order: number | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      consultations: {
        Row: {
          client_email: string | null
          client_name: string
          client_phone: string
          created_at: string
          id: string
          notes: string | null
          preferred_date: string | null
          preferred_time: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_email?: string | null
          client_name: string
          client_phone: string
          created_at?: string
          id?: string
          notes?: string | null
          preferred_date?: string | null
          preferred_time?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          client_email?: string | null
          client_name?: string
          client_phone?: string
          created_at?: string
          id?: string
          notes?: string | null
          preferred_date?: string | null
          preferred_time?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_media: {
        Row: {
          alt_text: string
          before_alt_text: string | null
          before_media_url: string | null
          caption: string | null
          content_id: string
          content_type: string
          created_at: string
          display_order: number
          focal_position: string
          heading: string | null
          id: string
          media_type: string
          media_url: string
          overlay_level: string
          slot_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alt_text: string
          before_alt_text?: string | null
          before_media_url?: string | null
          caption?: string | null
          content_id: string
          content_type: string
          created_at?: string
          display_order?: number
          focal_position?: string
          heading?: string | null
          id?: string
          media_type: string
          media_url: string
          overlay_level?: string
          slot_key: string
          updated_at?: string
        }
        Update: {
          alt_text?: string
          before_alt_text?: string | null
          before_media_url?: string | null
          caption?: string | null
          content_id?: string
          content_type?: string
          created_at?: string
          display_order?: number
          focal_position?: string
          heading?: string | null
          id?: string
          media_type?: string
          media_url?: string
          overlay_level?: string
          slot_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      distributor_pv_logs: {
        Row: {
          created_at: string
          distributor_id: string
          id: string
          order_id: string | null
          product_id: string | null
          pv_value: number
          referral_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          distributor_id: string
          id?: string
          order_id?: string | null
          product_id?: string | null
          pv_value?: number
          referral_type?: string
        }
        Update: {
          created_at?: string
          distributor_id?: string
          id?: string
          order_id?: string | null
          product_id?: string | null
          pv_value?: number
          referral_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "distributor_pv_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distributor_pv_logs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string | null
          source: string
          subscribed: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          name?: string | null
          source?: string
          subscribed?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string | null
          source?: string
          subscribed?: boolean
        }
        Relationships: []
      }
      location_pages: {
        Row: {
          canonical_url: string | null
          city_slug: string
          created_at: string
          faqs: NonNullable<Json>
          hero_description: string | null
          hero_title: string | null
          id: string
          is_published: boolean
          main_content_html: string | null
          meta_description: string | null
          meta_title: string | null
          og_description: string | null
          og_image_url: string | null
          og_title: string | null
          seo_keywords: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          canonical_url?: string | null
          city_slug: string
          created_at?: string
          faqs?: NonNullable<Json>
          hero_description?: string | null
          hero_title?: string | null
          id?: string
          is_published?: boolean
          main_content_html?: string | null
          meta_description?: string | null
          meta_title?: string | null
          og_description?: string | null
          og_image_url?: string | null
          og_title?: string | null
          seo_keywords?: string[] | null
          updated_at?: string
        }
        Update: {
          canonical_url?: string | null
          city_slug?: string
          created_at?: string
          faqs?: NonNullable<Json>
          hero_description?: string | null
          hero_title?: string | null
          id?: string
          is_published?: boolean
          main_content_html?: string | null
          meta_description?: string | null
          meta_title?: string | null
          og_description?: string | null
          og_image_url?: string | null
          og_title?: string | null
          seo_keywords?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      location_products: {
        Row: {
          city_slug: string
          created_at: string
          id: string
          position: number
          product_id: string
          reason: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city_slug: string
          created_at?: string
          id?: string
          position?: number
          product_id: string
          reason?: string | null
          updated_at?: string
        }
        Update: {
          city_slug?: string
          created_at?: string
          id?: string
          position?: number
          product_id?: string
          reason?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "location_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          email: string
          id: string
          is_active: boolean
          name: string | null
          subscribed_at: string
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          is_active?: boolean
          name?: string | null
          subscribed_at?: string
        }
        Update: {
          email?: string
          id?: string
          is_active?: boolean
          name?: string | null
          subscribed_at?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_id: string | null
          product_name: string
          product_price: number
          quantity: number
          subtotal: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_id?: string | null
          product_name: string
          product_price: number
          quantity?: number
          subtotal: number
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_id?: string | null
          product_name?: string
          product_price?: number
          quantity?: number
          subtotal?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          affiliate_id: string | null
          agent_code: string | null
          confirmation_email_sent_at: string | null
          created_at: string
          currency: string
          customer_email: string | null
          customer_name: string
          customer_phone: string
          delivery_location: string | null
          discount_amount: number
          id: string
          notes: string | null
          payment_method: string
          payment_status: string
          paypal_transaction_id: string | null
          promotion_code: string | null
          referral_source: string | null
          shipping_address: string | null
          shipping_fee: number
          status: string
          subtotal: number
          total_amount: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          affiliate_id?: string | null
          agent_code?: string | null
          confirmation_email_sent_at?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name: string
          customer_phone: string
          delivery_location?: string | null
          discount_amount?: number
          id?: string
          notes?: string | null
          payment_method?: string
          payment_status?: string
          paypal_transaction_id?: string | null
          promotion_code?: string | null
          referral_source?: string | null
          shipping_address?: string | null
          shipping_fee?: number
          status?: string
          subtotal?: number
          total_amount?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          affiliate_id?: string | null
          agent_code?: string | null
          confirmation_email_sent_at?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string
          delivery_location?: string | null
          discount_amount?: number
          id?: string
          notes?: string | null
          payment_method?: string
          payment_status?: string
          paypal_transaction_id?: string | null
          promotion_code?: string | null
          referral_source?: string | null
          shipping_address?: string | null
          shipping_fee?: number
          status?: string
          subtotal?: number
          total_amount?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
        ]
      }
      product_affiliate_links: {
        Row: {
          affiliate_id: string | null
          agent_code: string
          assigned_to: string | null
          click_count: number
          created_at: string
          id: string
          is_active: boolean
          product_id: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id?: string | null
          agent_code: string
          assigned_to?: string | null
          click_count?: number
          created_at?: string
          id?: string
          is_active?: boolean
          product_id: string
          slug: string
          updated_at?: string
        }
        Update: {
          affiliate_id?: string | null
          agent_code?: string
          assigned_to?: string | null
          click_count?: number
          created_at?: string
          id?: string
          is_active?: boolean
          product_id?: string
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_affiliate_links_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_affiliate_links_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          category_id: string
          created_at: string
          id: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          id?: string
          product_id: string
        }
        Update: {
          category_id?: string
          created_at?: string
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          created_at: string
          display_order: number
          id: string
          image_url: string
          is_primary: boolean
          product_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          image_url: string
          is_primary?: boolean
          product_id: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          is_primary?: boolean
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_keywords: {
        Row: {
          created_at: string
          id: string
          keyword: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          keyword: string
          product_id: string
        }
        Update: {
          created_at?: string
          id?: string
          keyword?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_keywords_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reviews: {
        Row: {
          created_at: string
          id: string
          is_verified_purchase: boolean
          product_id: string
          rating: number
          review_text: string | null
          reviewer_email: string | null
          reviewer_name: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_verified_purchase?: boolean
          product_id: string
          rating: number
          review_text?: string | null
          reviewer_email?: string | null
          reviewer_name: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_verified_purchase?: boolean
          product_id?: string
          rating?: number
          review_text?: string | null
          reviewer_email?: string | null
          reviewer_name?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          benefit: string | null
          category_id: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          low_stock_threshold: number
          name: string
          price: number
          pv_value: number
          sku: string | null
          slug: string
          stock_quantity: number
          track_inventory: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          benefit?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          low_stock_threshold?: number
          name: string
          price: number
          pv_value?: number
          sku?: string | null
          slug: string
          stock_quantity?: number
          track_inventory?: boolean
          updated_at?: string
        }
        Update: {
          benefit?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          low_stock_threshold?: number
          name?: string
          price?: number
          pv_value?: number
          sku?: string | null
          slug?: string
          stock_quantity?: number
          track_inventory?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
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
        ComputedFields: never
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
      promotion_products: {
        Row: {
          created_at: string
          id: string
          product_id: string
          promotion_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          promotion_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          promotion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "promotion_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotion_products_promotion_id_fkey"
            columns: ["promotion_id"]
            isOneToOne: false
            referencedRelation: "promotions"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          code: string
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          end_date: string | null
          id: string
          is_active: boolean
          max_discount_amount: number | null
          min_order_amount: number | null
          name: string
          start_date: string | null
          updated_at: string
          usage_count: number
          usage_limit: number | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value: number
          end_date?: string | null
          id?: string
          is_active?: boolean
          max_discount_amount?: number | null
          min_order_amount?: number | null
          name: string
          start_date?: string | null
          updated_at?: string
          usage_count?: number
          usage_limit?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          end_date?: string | null
          id?: string
          is_active?: boolean
          max_discount_amount?: number | null
          min_order_amount?: number | null
          name?: string
          start_date?: string | null
          updated_at?: string
          usage_count?: number
          usage_limit?: number | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          affiliate_id: string
          commission_amount: number
          created_at: string
          id: string
          order_id: string | null
          referral_type: string
          referred_user_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affiliate_id: string
          commission_amount?: number
          created_at?: string
          id?: string
          order_id?: string | null
          referral_type?: string
          referred_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          affiliate_id?: string
          commission_amount?: number
          created_at?: string
          id?: string
          order_id?: string | null
          referral_type?: string
          referred_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_affiliate_id_fkey"
            columns: ["affiliate_id"]
            isOneToOne: false
            referencedRelation: "affiliates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      site_content: {
        Row: {
          content: string | null
          id: string
          image_url: string | null
          section_key: string
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          id?: string
          image_url?: string | null
          section_key: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          content?: string | null
          id?: string
          image_url?: string | null
          section_key?: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      social_posts: {
        Row: {
          author_avatar_url: string | null
          author_handle: string | null
          author_name: string
          content: string | null
          content_category: string
          created_at: string
          display_order: number | null
          hashtags: string[] | null
          id: string
          image_url: string | null
          is_approved: boolean | null
          is_featured: boolean | null
          likes_count: number | null
          platform: string
          post_url: string | null
          updated_at: string
          video_description: string | null
          video_orientation: string
          video_thumbnail_url: string | null
          video_title: string | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          author_avatar_url?: string | null
          author_handle?: string | null
          author_name: string
          content?: string | null
          content_category?: string
          created_at?: string
          display_order?: number | null
          hashtags?: string[] | null
          id?: string
          image_url?: string | null
          is_approved?: boolean | null
          is_featured?: boolean | null
          likes_count?: number | null
          platform?: string
          post_url?: string | null
          updated_at?: string
          video_description?: string | null
          video_orientation?: string
          video_thumbnail_url?: string | null
          video_title?: string | null
          video_url?: string | null
        }
        Update: {
          author_avatar_url?: string | null
          author_handle?: string | null
          author_name?: string
          content?: string | null
          content_category?: string
          created_at?: string
          display_order?: number | null
          hashtags?: string[] | null
          id?: string
          image_url?: string | null
          is_approved?: boolean | null
          is_featured?: boolean | null
          likes_count?: number | null
          platform?: string
          post_url?: string | null
          updated_at?: string
          video_description?: string | null
          video_orientation?: string
          video_thumbnail_url?: string | null
          video_title?: string | null
          video_url?: string | null
        }
        Relationships: []
      }
      team_members: {
        Row: {
          created_at: string
          email: string | null
          id: string
          joined_date: string
          name: string
          notes: string | null
          phone: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          joined_date?: string
          name: string
          notes?: string | null
          phone: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          joined_date?: string
          name?: string
          notes?: string | null
          phone?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_profiles: {
        Row: {
          bio: string | null
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          name: string
          photo_url: string | null
          profile_group: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          name: string
          photo_url?: string | null
          profile_group?: string
          role: string
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          name?: string
          photo_url?: string | null
          profile_group?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wellness_hub_articles: {
        Row: {
          blog_post_id: string
          created_at: string
          hub_id: string
          id: string
          position: number
        }
        ComputedFields: never
        Insert: {
          blog_post_id: string
          created_at?: string
          hub_id: string
          id?: string
          position?: number
        }
        Update: {
          blog_post_id?: string
          created_at?: string
          hub_id?: string
          id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "wellness_hub_articles_hub_id_fkey"
            columns: ["hub_id"]
            isOneToOne: false
            referencedRelation: "wellness_hubs"
            referencedColumns: ["id"]
          },
        ]
      }
      wellness_hub_products: {
        Row: {
          created_at: string
          hub_id: string
          id: string
          position: number
          product_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hub_id: string
          id?: string
          position?: number
          product_id: string
        }
        Update: {
          created_at?: string
          hub_id?: string
          id?: string
          position?: number
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wellness_hub_products_hub_id_fkey"
            columns: ["hub_id"]
            isOneToOne: false
            referencedRelation: "wellness_hubs"
            referencedColumns: ["id"]
          },
        ]
      }
      wellness_hubs: {
        Row: {
          created_at: string
          display_order: number
          faq: NonNullable<Json>
          hero_description: string
          hero_title: string
          id: string
          intro_html: string | null
          is_active: boolean
          meta_description: string | null
          meta_title: string | null
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          faq?: NonNullable<Json>
          hero_description: string
          hero_title: string
          id?: string
          intro_html?: string | null
          is_active?: boolean
          meta_description?: string | null
          meta_title?: string | null
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          faq?: NonNullable<Json>
          hero_description?: string
          hero_title?: string
          id?: string
          intro_html?: string | null
          is_active?: boolean
          meta_description?: string | null
          meta_title?: string | null
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      wishlist_items: {
        Row: {
          created_at: string
          id: string
          lead_email: string | null
          lead_phone: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lead_email?: string | null
          lead_phone: string
          product_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lead_email?: string | null
          lead_phone?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      decrement_stock: {
        Args: { p_product_id: string; p_quantity: number }
        Returns: boolean
      }
      generate_next_agent_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_affiliate_product_link: {
        Args: { p_slug: string }
        Returns: {
          product_id: string
          slug: string
        }[]
      }
      get_approved_product_reviews: {
        Args: { p_product_id: string }
        Returns: {
          created_at: string
          id: string
          is_verified_purchase: boolean
          rating: number
          review_text: string
          reviewer_name: string
        }[]
      }
      get_category_product_count: {
        Args: { p_category_id: string }
        Returns: number
      }
      get_category_product_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          category_id: string
          product_count: number
        }[]
      }
      get_distributor_pv_summary: {
        Args: { p_distributor_id: string }
        Returns: {
          total_conversions: number
          total_pv: number
        }[]
      }
      get_product_ratings: {
        Args: { p_product_id: string }
        Returns: {
          average_rating: number
          review_count: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_affiliate_clicks: {
        Args: { affiliate_code: string }
        Returns: undefined
      }
      increment_affiliate_link_clicks: {
        Args: { link_slug: string }
        Returns: undefined
      }
      is_admin_or_editor: { Args: { _user_id: string }; Returns: boolean }
      is_super_admin: { Args: { _user_id: string }; Returns: boolean }
      is_team_member: { Args: { _user_id: string }; Returns: boolean }
      record_affiliate_conversion: {
        Args: {
          p_order_id: string
          p_order_total: number
          p_referral_code: string
        }
        Returns: undefined
      }
      record_distributor_pv: {
        Args: {
          p_distributor_user_id: string
          p_order_id?: string
          p_product_id: string
          p_pv_value: number
          p_referral_type?: string
        }
        Returns: undefined
      }
      track_affiliate_click: {
        Args: { p_code: string; p_referrer_url?: string; p_user_agent?: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "editor" | "viewer" | "distributor"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "editor", "viewer", "distributor"],
    },
  },
} as const
