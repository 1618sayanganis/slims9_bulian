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
      articles: {
        Row: {
          author: string | null
          category: string | null
          content: string | null
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          published_at: string | null
          slug: string
          title: string
          updated_at: string
          wp_id: number
        }
        Insert: {
          author?: string | null
          category?: string | null
          content?: string | null
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string
          wp_id: number
        }
        Update: {
          author?: string | null
          category?: string | null
          content?: string | null
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string
          wp_id?: number
        }
        Relationships: []
      }
      authors: {
        Row: {
          author_name: string
          author_year: string | null
          created_at: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          author_name: string
          author_year?: string | null
          created_at?: string | null
          id?: string
          updated_at?: string | null
        }
        Update: {
          author_name?: string
          author_year?: string | null
          created_at?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      badges: {
        Row: {
          code: string
          created_at: string
          description: string | null
          icon: string
          id: string
          name: string
          points_reward: number
          requirement_type: string
          requirement_value: number
        }
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          icon?: string
          id?: string
          name: string
          points_reward?: number
          requirement_type: string
          requirement_value?: number
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          icon?: string
          id?: string
          name?: string
          points_reward?: number
          requirement_type?: string
          requirement_value?: number
        }
        Relationships: []
      }
      book_donations: {
        Row: {
          book_count: number
          book_titles: string
          created_at: string
          donor_email: string | null
          donor_name: string
          donor_phone: string | null
          id: string
          notes: string | null
          status: string
        }
        Insert: {
          book_count?: number
          book_titles: string
          created_at?: string
          donor_email?: string | null
          donor_name: string
          donor_phone?: string | null
          id?: string
          notes?: string | null
          status?: string
        }
        Update: {
          book_count?: number
          book_titles?: string
          created_at?: string
          donor_email?: string | null
          donor_name?: string
          donor_phone?: string | null
          id?: string
          notes?: string | null
          status?: string
        }
        Relationships: []
      }
      book_loans: {
        Row: {
          book_id: string
          borrowed_at: string
          created_at: string
          due_date: string
          id: string
          member_id: string
          returned_at: string | null
          status: Database["public"]["Enums"]["loan_status"]
          updated_at: string
        }
        Insert: {
          book_id: string
          borrowed_at?: string
          created_at?: string
          due_date?: string
          id?: string
          member_id: string
          returned_at?: string | null
          status?: Database["public"]["Enums"]["loan_status"]
          updated_at?: string
        }
        Update: {
          book_id?: string
          borrowed_at?: string
          created_at?: string
          due_date?: string
          id?: string
          member_id?: string
          returned_at?: string | null
          status?: Database["public"]["Enums"]["loan_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "book_loans_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "book_loans_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      books: {
        Row: {
          author: string
          author_id: string | null
          call_number: string | null
          category: string
          classification: string | null
          cover_url: string | null
          created_at: string
          edition: string | null
          gmd_id: string | null
          id: string
          isbn: string | null
          item_code: string | null
          location_id: string | null
          publisher: string | null
          publisher_id: string | null
          stock: number
          subject_id: string | null
          synopsis: string | null
          title: string
          updated_at: string
          year_published: number | null
        }
        Insert: {
          author: string
          author_id?: string | null
          call_number?: string | null
          category?: string
          classification?: string | null
          cover_url?: string | null
          created_at?: string
          edition?: string | null
          gmd_id?: string | null
          id?: string
          isbn?: string | null
          item_code?: string | null
          location_id?: string | null
          publisher?: string | null
          publisher_id?: string | null
          stock?: number
          subject_id?: string | null
          synopsis?: string | null
          title: string
          updated_at?: string
          year_published?: number | null
        }
        Update: {
          author?: string
          author_id?: string | null
          call_number?: string | null
          category?: string
          classification?: string | null
          cover_url?: string | null
          created_at?: string
          edition?: string | null
          gmd_id?: string | null
          id?: string
          isbn?: string | null
          item_code?: string | null
          location_id?: string | null
          publisher?: string | null
          publisher_id?: string | null
          stock?: number
          subject_id?: string | null
          synopsis?: string | null
          title?: string
          updated_at?: string
          year_published?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "books_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "authors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "books_gmd_id_fkey"
            columns: ["gmd_id"]
            isOneToOne: false
            referencedRelation: "gmd"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "books_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "books_publisher_id_fkey"
            columns: ["publisher_id"]
            isOneToOne: false
            referencedRelation: "publishers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "books_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      event_registrations: {
        Row: {
          created_at: string
          email: string
          event_id: string
          full_name: string
          id: string
          notes: string | null
          phone: string | null
          status: string
        }
        Insert: {
          created_at?: string
          email: string
          event_id: string
          full_name: string
          id?: string
          notes?: string | null
          phone?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          event_id?: string
          full_name?: string
          id?: string
          notes?: string | null
          phone?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: string | null
          created_at: string
          description: string | null
          end_date: string
          full_description: string | null
          gallery: string[] | null
          id: string
          image_url: string | null
          location: string | null
          registration_deadline: string | null
          registration_link: string | null
          slug: string
          start_date: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          capacity?: string | null
          created_at?: string
          description?: string | null
          end_date: string
          full_description?: string | null
          gallery?: string[] | null
          id?: string
          image_url?: string | null
          location?: string | null
          registration_deadline?: string | null
          registration_link?: string | null
          slug: string
          start_date: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          capacity?: string | null
          created_at?: string
          description?: string | null
          end_date?: string
          full_description?: string | null
          gallery?: string[] | null
          id?: string
          image_url?: string | null
          location?: string | null
          registration_deadline?: string | null
          registration_link?: string | null
          slug?: string
          start_date?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      facilities: {
        Row: {
          amenities: string[] | null
          bookable: boolean
          capacity: string | null
          category: string
          created_at: string
          description: string | null
          gallery: string[] | null
          hours: string | null
          id: string
          image_url: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          amenities?: string[] | null
          bookable?: boolean
          capacity?: string | null
          category?: string
          created_at?: string
          description?: string | null
          gallery?: string[] | null
          hours?: string | null
          id?: string
          image_url?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          amenities?: string[] | null
          bookable?: boolean
          capacity?: string | null
          category?: string
          created_at?: string
          description?: string | null
          gallery?: string[] | null
          hours?: string | null
          id?: string
          image_url?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      facility_bookings: {
        Row: {
          booker_email: string
          booker_name: string
          booker_phone: string
          booking_date: string
          created_at: string
          duration_hours: number
          facility_id: string
          id: string
          notes: string | null
          organization_name: string | null
          purpose: string
          start_time: string
          status: string
          updated_at: string
        }
        Insert: {
          booker_email: string
          booker_name: string
          booker_phone: string
          booking_date: string
          created_at?: string
          duration_hours?: number
          facility_id: string
          id?: string
          notes?: string | null
          organization_name?: string | null
          purpose: string
          start_time: string
          status?: string
          updated_at?: string
        }
        Update: {
          booker_email?: string
          booker_name?: string
          booker_phone?: string
          booking_date?: string
          created_at?: string
          duration_hours?: number
          facility_id?: string
          id?: string
          notes?: string | null
          organization_name?: string | null
          purpose?: string
          start_time?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "facility_bookings_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "facilities"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          status: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          status?: string
        }
        Relationships: []
      }
      gmd: {
        Row: {
          created_at: string | null
          gmd_code: string
          gmd_name: string
          id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          gmd_code: string
          gmd_name: string
          id?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          gmd_code?: string
          gmd_name?: string
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      locations: {
        Row: {
          created_at: string | null
          id: string
          location_code: string | null
          location_name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          location_code?: string | null
          location_name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          location_code?: string | null
          location_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      member_badges: {
        Row: {
          badge_code: string
          earned_at: string
          id: string
          member_id: string
        }
        Insert: {
          badge_code: string
          earned_at?: string
          id?: string
          member_id: string
        }
        Update: {
          badge_code?: string
          earned_at?: string
          id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_badges_badge_code_fkey"
            columns: ["badge_code"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "member_badges_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      member_points: {
        Row: {
          created_at: string
          current_points: number
          id: string
          last_checkin_date: string | null
          level: Database["public"]["Enums"]["member_level"]
          member_id: string
          streak_days: number
          total_points: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_points?: number
          id?: string
          last_checkin_date?: string | null
          level?: Database["public"]["Enums"]["member_level"]
          member_id: string
          streak_days?: number
          total_points?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_points?: number
          id?: string
          last_checkin_date?: string | null
          level?: Database["public"]["Enums"]["member_level"]
          member_id?: string
          streak_days?: number
          total_points?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_points_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          address: string | null
          birth_date: string | null
          created_at: string
          email: string
          expires_at: string
          full_name: string
          id: string
          joined_at: string
          member_id: string
          phone: string | null
          photo_url: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          address?: string | null
          birth_date?: string | null
          created_at?: string
          email: string
          expires_at?: string
          full_name: string
          id?: string
          joined_at?: string
          member_id: string
          phone?: string | null
          photo_url?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          address?: string | null
          birth_date?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          full_name?: string
          id?: string
          joined_at?: string
          member_id?: string
          phone?: string | null
          photo_url?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      point_transactions: {
        Row: {
          created_at: string
          description: string | null
          id: string
          member_id: string
          points: number
          reference_id: string | null
          transaction_type: Database["public"]["Enums"]["point_transaction_type"]
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          member_id: string
          points: number
          reference_id?: string | null
          transaction_type: Database["public"]["Enums"]["point_transaction_type"]
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          member_id?: string
          points?: number
          reference_id?: string | null
          transaction_type?: Database["public"]["Enums"]["point_transaction_type"]
        }
        Relationships: [
          {
            foreignKeyName: "point_transactions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      programs: {
        Row: {
          capacity: string | null
          created_at: string
          description: string | null
          facilitator: string | null
          full_description: string | null
          gallery: string[] | null
          id: string
          image_url: string | null
          location: string | null
          schedule: string | null
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          capacity?: string | null
          created_at?: string
          description?: string | null
          facilitator?: string | null
          full_description?: string | null
          gallery?: string[] | null
          id?: string
          image_url?: string | null
          location?: string | null
          schedule?: string | null
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          capacity?: string | null
          created_at?: string
          description?: string | null
          facilitator?: string | null
          full_description?: string | null
          gallery?: string[] | null
          id?: string
          image_url?: string | null
          location?: string | null
          schedule?: string | null
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      publishers: {
        Row: {
          created_at: string | null
          id: string
          publisher_name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          publisher_name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          publisher_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      subjects: {
        Row: {
          created_at: string | null
          id: string
          subject_name: string
          subject_type: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          subject_name: string
          subject_type?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          subject_name?: string
          subject_type?: string | null
          updated_at?: string | null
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
      volunteers: {
        Row: {
          created_at: string
          cv_url: string | null
          email: string
          id: string
          member_id: string | null
          name: string
          status: string
          whatsapp: string
        }
        Insert: {
          created_at?: string
          cv_url?: string | null
          email: string
          id?: string
          member_id?: string | null
          name: string
          status?: string
          whatsapp: string
        }
        Update: {
          created_at?: string
          cv_url?: string | null
          email?: string
          id?: string
          member_id?: string | null
          name?: string
          status?: string
          whatsapp?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_points: {
        Args: {
          _description?: string
          _member_id: string
          _points: number
          _reference_id?: string
          _type: Database["public"]["Enums"]["point_transaction_type"]
        }
        Returns: undefined
      }
      calculate_member_level: {
        Args: { total_pts: number }
        Returns: Database["public"]["Enums"]["member_level"]
      }
      check_and_award_badges: {
        Args: { _member_id: string }
        Returns: undefined
      }
      daily_checkin: {
        Args: { _member_id: string }
        Returns: {
          message: string
          new_streak: number
          points_earned: number
          success: boolean
        }[]
      }
      generate_slug: { Args: { title: string }; Returns: string }
      get_member_stats: {
        Args: never
        Returns: {
          active_members: number
          recent_joins: string[]
          total_members: number
        }[]
      }
      get_user_role: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_operator: { Args: never; Returns: boolean }
      is_super_admin: { Args: never; Returns: boolean }
      lookup_member_by_code: {
        Args: { _member_id: string }
        Returns: {
          full_name: string
          status: string
        }[]
      }
      lookup_member_card: {
        Args: { _email: string }
        Returns: {
          email: string
          expires_at: string
          full_name: string
          id: string
          joined_at: string
          member_id: string
          photo_url: string
          status: string
        }[]
      }
      register_member: {
        Args: {
          _address: string
          _birth_date: string
          _email: string
          _full_name: string
          _phone: string
        }
        Returns: {
          email: string
          expires_at: string
          full_name: string
          id: string
          joined_at: string
          member_id: string
          photo_url: string
          status: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user" | "super_admin" | "operator"
      loan_status: "borrowed" | "returned" | "overdue"
      member_level: "bronze" | "silver" | "gold" | "platinum"
      point_transaction_type:
        | "checkin"
        | "borrow"
        | "return_ontime"
        | "donate"
        | "referral"
        | "membership_bonus"
        | "badge_reward"
        | "admin_adjustment"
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
      app_role: ["admin", "user", "super_admin", "operator"],
      loan_status: ["borrowed", "returned", "overdue"],
      member_level: ["bronze", "silver", "gold", "platinum"],
      point_transaction_type: [
        "checkin",
        "borrow",
        "return_ontime",
        "donate",
        "referral",
        "membership_bonus",
        "badge_reward",
        "admin_adjustment",
      ],
    },
  },
} as const
