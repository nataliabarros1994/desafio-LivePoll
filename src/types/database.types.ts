/**
 * Auto-generated Supabase types.
 *
 * Regenerate with:
 *   pnpm supabase:types
 *
 * Hand-written until the Supabase project is provisioned. Shape mirrors the
 * SQL in supabase/migrations/0001_init.sql.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      polls: {
        Row: {
          id: string;
          title: string;
          start_date: string;
          end_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          start_date: string;
          end_date: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          start_date?: string;
          end_date?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      poll_options: {
        Row: {
          id: string;
          poll_id: string;
          text: string;
          votes: number;
        };
        Insert: {
          id?: string;
          poll_id: string;
          text: string;
          votes?: number;
        };
        Update: {
          id?: string;
          poll_id?: string;
          text?: string;
          votes?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'poll_options_poll_id_fkey';
            columns: ['poll_id'];
            referencedRelation: 'polls';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      register_vote: {
        Args: { p_option_id: string };
        Returns: {
          id: string;
          poll_id: string;
          text: string;
          votes: number;
        };
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
