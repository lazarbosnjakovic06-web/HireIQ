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
      bookmarks: {
        Row: {
          candidate_id: string
          created_at: string
          id: string
          job_post_id: string
        }
        Insert: {
          candidate_id: string
          created_at?: string
          id?: string
          job_post_id: string
        }
        Update: {
          candidate_id?: string
          created_at?: string
          id?: string
          job_post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmarks_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookmarks_job_post_id_fkey"
            columns: ["job_post_id"]
            isOneToOne: false
            referencedRelation: "job_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      candidate_languages: {
        Row: {
          candidate_id: string
          id: string
          language: string
          proficiency: string | null
        }
        Insert: {
          candidate_id: string
          id?: string
          language: string
          proficiency?: string | null
        }
        Update: {
          candidate_id?: string
          id?: string
          language?: string
          proficiency?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "candidate_languages_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      candidate_skills: {
        Row: {
          candidate_id: string
          id: string
          level: Database["public"]["Enums"]["skill_level"] | null
          skill: string
        }
        Insert: {
          candidate_id: string
          id?: string
          level?: Database["public"]["Enums"]["skill_level"] | null
          skill: string
        }
        Update: {
          candidate_id?: string
          id?: string
          level?: Database["public"]["Enums"]["skill_level"] | null
          skill?: string
        }
        Relationships: [
          {
            foreignKeyName: "candidate_skills_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          created_at: string
          description: string | null
          id: string
          industry: string | null
          location: string | null
          logo_url: string | null
          name: string
          website: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          name: string
          website?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          industry?: string | null
          location?: string | null
          logo_url?: string | null
          name?: string
          website?: string | null
        }
        Relationships: []
      }
      company_users: {
        Row: {
          company_id: string
          id: string
          user_id: string
        }
        Insert: {
          company_id: string
          id?: string
          user_id: string
        }
        Update: {
          company_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_users_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      job_posts: {
        Row: {
          company_id: string
          created_at: string
          description: string | null
          education: string | null
          id: string
          job_type: Database["public"]["Enums"]["job_type"] | null
          languages: Json | null
          location_city: string | null
          location_country: string | null
          location_type: Database["public"]["Enums"]["location_type"] | null
          nice_skills: Json | null
          required_skills: Json | null
          salary_max: number | null
          salary_min: number | null
          seniority: Database["public"]["Enums"]["seniority_level"] | null
          status: Database["public"]["Enums"]["job_status"] | null
          tags: Json | null
          technologies: Json | null
          title: string
          updated_at: string
          years_exp_min: number | null
        }
        Insert: {
          company_id: string
          created_at?: string
          description?: string | null
          education?: string | null
          id?: string
          job_type?: Database["public"]["Enums"]["job_type"] | null
          languages?: Json | null
          location_city?: string | null
          location_country?: string | null
          location_type?: Database["public"]["Enums"]["location_type"] | null
          nice_skills?: Json | null
          required_skills?: Json | null
          salary_max?: number | null
          salary_min?: number | null
          seniority?: Database["public"]["Enums"]["seniority_level"] | null
          status?: Database["public"]["Enums"]["job_status"] | null
          tags?: Json | null
          technologies?: Json | null
          title: string
          updated_at?: string
          years_exp_min?: number | null
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string | null
          education?: string | null
          id?: string
          job_type?: Database["public"]["Enums"]["job_type"] | null
          languages?: Json | null
          location_city?: string | null
          location_country?: string | null
          location_type?: Database["public"]["Enums"]["location_type"] | null
          nice_skills?: Json | null
          required_skills?: Json | null
          salary_max?: number | null
          salary_min?: number | null
          seniority?: Database["public"]["Enums"]["seniority_level"] | null
          status?: Database["public"]["Enums"]["job_status"] | null
          tags?: Json | null
          technologies?: Json | null
          title?: string
          updated_at?: string
          years_exp_min?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "job_posts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          about: string | null
          created_at: string
          cv_url: string | null
          desired_positions: string[] | null
          desired_tags: string[] | null
          education: string | null
          email: string
          full_name: string
          github: string | null
          id: string
          job_type_pref: Database["public"]["Enums"]["job_type"] | null
          linkedin: string | null
          location: string | null
          min_salary: number | null
          portfolio: string | null
          relocation: boolean | null
          remote_pref: Database["public"]["Enums"]["location_type"] | null
          seniority: Database["public"]["Enums"]["seniority_level"] | null
          updated_at: string
          years_experience: number | null
        }
        Insert: {
          about?: string | null
          created_at?: string
          cv_url?: string | null
          desired_positions?: string[] | null
          desired_tags?: string[] | null
          education?: string | null
          email?: string
          full_name?: string
          github?: string | null
          id: string
          job_type_pref?: Database["public"]["Enums"]["job_type"] | null
          linkedin?: string | null
          location?: string | null
          min_salary?: number | null
          portfolio?: string | null
          relocation?: boolean | null
          remote_pref?: Database["public"]["Enums"]["location_type"] | null
          seniority?: Database["public"]["Enums"]["seniority_level"] | null
          updated_at?: string
          years_experience?: number | null
        }
        Update: {
          about?: string | null
          created_at?: string
          cv_url?: string | null
          desired_positions?: string[] | null
          desired_tags?: string[] | null
          education?: string | null
          email?: string
          full_name?: string
          github?: string | null
          id?: string
          job_type_pref?: Database["public"]["Enums"]["job_type"] | null
          linkedin?: string | null
          location?: string | null
          min_salary?: number | null
          portfolio?: string | null
          relocation?: boolean | null
          remote_pref?: Database["public"]["Enums"]["location_type"] | null
          seniority?: Database["public"]["Enums"]["seniority_level"] | null
          updated_at?: string
          years_experience?: number | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "candidate" | "company"
      job_status: "active" | "closed"
      job_type: "full-time" | "part-time" | "internship"
      location_type: "onsite" | "hybrid" | "remote"
      seniority_level: "junior" | "mid" | "senior"
      skill_level: "beginner" | "intermediate" | "advanced"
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
      app_role: ["candidate", "company"],
      job_status: ["active", "closed"],
      job_type: ["full-time", "part-time", "internship"],
      location_type: ["onsite", "hybrid", "remote"],
      seniority_level: ["junior", "mid", "senior"],
      skill_level: ["beginner", "intermediate", "advanced"],
    },
  },
} as const
