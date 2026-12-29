export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  pantry: {
    Tables: {
      basket: {
        Row: {
          user_id: string;
          dish_id: string;
          quantity: number;
          added_at: string;
        };
        Insert: {
          user_id: string;
          dish_id: string;
          quantity: number;
          added_at?: string;
        };
        Update: {
          user_id?: string;
          dish_id?: string;
          quantity?: number;
          added_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'basket_dish_id_fkey';
            columns: ['dish_id'];
            isOneToOne: false;
            referencedRelation: 'dishes';
            referencedColumns: ['id'];
          },
        ];
      };
      dishes: {
        Row: {
          id: string;
          kitchen: string;
          position: number;
          name: string;
          name_ar: string;
          text: string;
          text_ar: string;
          price: number;
          look: string;
          colors: string[];
          is_green: boolean;
        };
        Insert: {
          id?: string;
          kitchen: string;
          position: number;
          name: string;
          name_ar: string;
          text: string;
          text_ar: string;
          price: number;
          look: string;
          colors: string[];
          is_green: boolean;
        };
        Update: {
          id?: string;
          kitchen?: string;
          position?: number;
          name?: string;
          name_ar?: string;
          text?: string;
          text_ar?: string;
          price?: number;
          look?: string;
          colors?: string[];
          is_green?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'dishes_kitchen_fkey';
            columns: ['kitchen'];
            isOneToOne: false;
            referencedRelation: 'kitchens';
            referencedColumns: ['slug'];
          },
        ];
      };
      kitchens: {
        Row: {
          slug: string;
          position: number;
          name: string;
          name_ar: string;
          kind: 'levant' | 'pizza' | 'noodles' | 'egyptian' | 'curry' | 'bakery';
          line: string;
          line_ar: string;
          color: string;
          ink: string;
          cook: number;
          ride: number;
          fee: number;
        };
        Insert: {
          slug: string;
          position: number;
          name: string;
          name_ar: string;
          kind: 'levant' | 'pizza' | 'noodles' | 'egyptian' | 'curry' | 'bakery';
          line: string;
          line_ar: string;
          color: string;
          ink: string;
          cook: number;
          ride: number;
          fee: number;
        };
        Update: {
          slug?: string;
          position?: number;
          name?: string;
          name_ar?: string;
          kind?: 'levant' | 'pizza' | 'noodles' | 'egyptian' | 'curry' | 'bakery';
          line?: string;
          line_ar?: string;
          color?: string;
          ink?: string;
          cook?: number;
          ride?: number;
          fee?: number;
        };
        Relationships: [];
      };
      lines: {
        Row: {
          order_id: string;
          dish_id: string;
          price: number;
          quantity: number;
        };
        Insert: {
          order_id: string;
          dish_id: string;
          price: number;
          quantity: number;
        };
        Update: {
          order_id?: string;
          dish_id?: string;
          price?: number;
          quantity?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'lines_dish_id_fkey';
            columns: ['dish_id'];
            isOneToOne: false;
            referencedRelation: 'dishes';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lines_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          code: string;
          user_id: string;
          kitchen: string;
          name: string;
          address: string;
          note: string;
          food: number;
          fee: number;
          tip: number;
          cook: number;
          ride: number;
          placed_at: string;
          stars: number | null;
        };
        Insert: {
          id?: string;
          code?: string;
          user_id: string;
          kitchen: string;
          name: string;
          address: string;
          note?: string;
          food: number;
          fee: number;
          tip: number;
          cook: number;
          ride: number;
          placed_at?: string;
          stars?: number | null;
        };
        Update: {
          id?: string;
          code?: string;
          user_id?: string;
          kitchen?: string;
          name?: string;
          address?: string;
          note?: string;
          food?: number;
          fee?: number;
          tip?: number;
          cook?: number;
          ride?: number;
          placed_at?: string;
          stars?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'orders_kitchen_fkey';
            columns: ['kitchen'];
            isOneToOne: false;
            referencedRelation: 'kitchens';
            referencedColumns: ['slug'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      again: {
        Args: { order_code: string };
        Returns: undefined;
      };
      place: {
        Args: { name: string; address: string; note: string; tip: number };
        Returns: string;
      };
      put: {
        Args: { dish: string; quantity: number; start_again?: boolean };
        Returns: undefined;
      };
      rate: {
        Args: { order_code: string; stars: number };
        Returns: boolean;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
