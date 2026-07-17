export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string
          full_name: string | null
          avatar_url: string | null
          role: string
          bio: string | null
          headline: string | null
          location: string | null
          website: string | null
          linkedin_url: string | null
          behance_url: string | null
          instagram_url: string | null
          years_of_experience: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          avatar_url?: string | null
          role?: string
          bio?: string | null
          headline?: string | null
          location?: string | null
          website?: string | null
          linkedin_url?: string | null
          behance_url?: string | null
          instagram_url?: string | null
          years_of_experience?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: string
          bio?: string | null
          headline?: string | null
          location?: string | null
          website?: string | null
          linkedin_url?: string | null
          behance_url?: string | null
          instagram_url?: string | null
          years_of_experience?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          title: string
          slug: string
          description: string | null
          short_description: string | null
          cover_image_url: string | null
          category: string
          status: 'draft' | 'published' | 'archived'
          is_featured: boolean
          client_name: string | null
          client_industry: string | null
          project_year: number | null
          duration: string | null
          challenge: string | null
          process: string | null
          solution: string | null
          outcome: string | null
          sort_order: number
          view_count: number
          seo_title: string | null
          seo_description: string | null
          og_image_url: string | null
          created_at: string
          updated_at: string
          published_at: string | null
        }
        Insert: {
          id?: string
          title: string
          slug: string
          description?: string | null
          short_description?: string | null
          cover_image_url?: string | null
          category: string
          status?: 'draft' | 'published' | 'archived'
          is_featured?: boolean
          client_name?: string | null
          client_industry?: string | null
          project_year?: number | null
          duration?: string | null
          challenge?: string | null
          process?: string | null
          solution?: string | null
          outcome?: string | null
          sort_order?: number
          view_count?: number
          seo_title?: string | null
          seo_description?: string | null
          og_image_url?: string | null
          created_at?: string
          updated_at?: string
          published_at?: string | null
        }
        Update: Partial<Database['public']['Tables']['projects']['Insert']>
      }
      project_gallery: {
        Row: {
          id: string
          project_id: string
          image_url: string
          caption: string | null
          alt_text: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          image_url: string
          caption?: string | null
          alt_text?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['project_gallery']['Insert']>
      }
      tags: {
        Row: {
          id: string
          name: string
          slug: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['tags']['Insert']>
      }
      project_tags: {
        Row: {
          project_id: string
          tag_id: string
        }
        Insert: {
          project_id: string
          tag_id: string
        }
        Update: {
          project_id?: string
          tag_id?: string
        }
      }
      software: {
        Row: {
          id: string
          name: string
          icon_url: string | null
          category: string | null
          proficiency: number | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          icon_url?: string | null
          category?: string | null
          proficiency?: number | null
          sort_order?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['software']['Insert']>
      }
      project_software: {
        Row: {
          project_id: string
          software_id: string
        }
        Insert: {
          project_id: string
          software_id: string
        }
        Update: {
          project_id?: string
          software_id?: string
        }
      }
      services: {
        Row: {
          id: string
          title: string
          slug: string
          description: string | null
          icon: string | null
          cover_image_url: string | null
          is_featured: boolean
          sort_order: number
          status: 'draft' | 'published'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          description?: string | null
          icon?: string | null
          cover_image_url?: string | null
          is_featured?: boolean
          sort_order?: number
          status?: 'draft' | 'published'
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['services']['Insert']>
      }
      service_faqs: {
        Row: {
          id: string
          service_id: string
          question: string
          answer: string
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          service_id: string
          question: string
          answer: string
          sort_order?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['service_faqs']['Insert']>
      }
      testimonials: {
        Row: {
          id: string
          client_name: string
          client_title: string | null
          client_company: string | null
          client_avatar_url: string | null
          content: string
          rating: number
          is_featured: boolean
          project_id: string | null
          service_id: string | null
          status: 'draft' | 'published'
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          client_name: string
          client_title?: string | null
          client_company?: string | null
          client_avatar_url?: string | null
          content: string
          rating?: number
          is_featured?: boolean
          project_id?: string | null
          service_id?: string | null
          status?: 'draft' | 'published'
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['testimonials']['Insert']>
      }
      resumes: {
        Row: {
          id: string
          file_name: string
          file_url: string
          file_size: number | null
          is_active: boolean
          version: number
          uploaded_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          file_name: string
          file_url: string
          file_size?: number | null
          is_active?: boolean
          version?: number
          uploaded_by?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['resumes']['Insert']>
      }
      contact_messages: {
        Row: {
          id: string
          name: string
          email: string
          phone: string | null
          company: string | null
          service_type: string | null
          budget: string | null
          timeline: string | null
          message: string
          attachment_url: string | null
          status: 'new' | 'read' | 'replied' | 'archived' | 'spam'
          priority: 'low' | 'medium' | 'high'
          internal_notes: string | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
          updated_at: string
          replied_at: string | null
        }
        Insert: {
          id?: string
          name: string
          email: string
          phone?: string | null
          company?: string | null
          service_type?: string | null
          budget?: string | null
          timeline?: string | null
          message: string
          attachment_url?: string | null
          status?: 'new' | 'read' | 'replied' | 'archived' | 'spam'
          priority?: 'low' | 'medium' | 'high'
          internal_notes?: string | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
          updated_at?: string
          replied_at?: string | null
        }
        Update: Partial<Database['public']['Tables']['contact_messages']['Insert']>
      }
      site_settings: {
        Row: {
          id: string
          key: string
          value: Json
          description: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          value: Json
          description?: string | null
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['site_settings']['Insert']>
      }
      smtp_settings: {
        Row: {
          id: string
          host: string
          port: number
          secure: boolean
          user_email: string
          app_password: string
          from_name: string
          to_email: string
          is_active: boolean
          last_tested_at: string | null
          last_test_status: 'success' | 'failed' | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          host?: string
          port?: number
          secure?: boolean
          user_email: string
          app_password: string
          from_name?: string
          to_email: string
          is_active?: boolean
          last_tested_at?: string | null
          last_test_status?: 'success' | 'failed' | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['smtp_settings']['Insert']>
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          resource_type: string
          resource_id: string | null
          metadata: Json | null
          ip_address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          resource_type: string
          resource_id?: string | null
          metadata?: Json | null
          ip_address?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['audit_logs']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
