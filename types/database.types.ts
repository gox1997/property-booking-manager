// Hand-written to match supabase/migrations/001_init.sql.
// Once the project is linked you can replace this with generated types:
// npx supabase gen types typescript --project-id <ref> > src/types/database.types.ts

export type BookingStatus =
    | "pending"
    | "confirmed"
    | "checked_in"
    | "checked_out"
    | "cancelled";

export const BOOKING_STATUSES = [
    "pending",
    "confirmed",
    "checked_in",
    "checked_out",
    "cancelled",
] as const satisfies readonly BookingStatus[];

export type Database = {
    public: {
        Tables: {
            properties: {
                Row: {
                    id: string;
                    user_id: string;
                    name: string;
                    address: string | null;
                    code: string | null;
                    nightly_rate: number;
                    max_guests: number;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id?: string; // defaults to auth.uid()
                    name: string;
                    address?: string | null;
                    code?: string | null;
                    nightly_rate?: number;
                    max_guests?: number;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    name?: string;
                    address?: string | null;
                    code?: string | null;
                    nightly_rate?: number;
                    max_guests?: number;
                    created_at?: string;
                    updated_at?: string;
                };
                Relationships: [];
            };
            guests: {
                Row: {
                    id: string;
                    user_id: string;
                    name: string;
                    email: string | null;
                    phone: string | null;
                    nationality: string | null;
                    document_id: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id?: string; // defaults to auth.uid()
                    name: string;
                    email?: string | null;
                    phone?: string | null;
                    nationality?: string | null;
                    document_id?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    name?: string;
                    email?: string | null;
                    phone?: string | null;
                    nationality?: string | null;
                    document_id?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Relationships: [];
            };
            bookings: {
                Row: {
                    id: string;
                    user_id: string;
                    property_id: string;
                    guest_id: string;
                    check_in: string; // 'YYYY-MM-DD'
                    check_out: string; // 'YYYY-MM-DD'
                    total_price: number;
                    status: BookingStatus;
                    notes: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: {
                    id?: string;
                    user_id?: string; // defaults to auth.uid()
                    property_id: string;
                    guest_id: string;
                    check_in: string;
                    check_out: string;
                    total_price?: number;
                    status?: BookingStatus;
                    notes?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: {
                    id?: string;
                    user_id?: string;
                    property_id?: string;
                    guest_id?: string;
                    check_in?: string;
                    check_out?: string;
                    total_price?: number;
                    status?: BookingStatus;
                    notes?: string | null;
                    created_at?: string;
                    updated_at?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "bookings_property_fk";
                        columns: ["property_id", "user_id"];
                        isOneToOne: false;
                        referencedRelation: "properties";
                        referencedColumns: ["id", "user_id"];
                    },
                    {
                        foreignKeyName: "bookings_guest_fk";
                        columns: ["guest_id", "user_id"];
                        isOneToOne: false;
                        referencedRelation: "guests";
                        referencedColumns: ["id", "user_id"];
                    },
                ];
            };
        };
        Views: { [_ in never]: never };
        Functions: { [_ in never]: never };
        Enums: { [_ in never]: never };
        CompositeTypes: { [_ in never]: never };
    };
};

type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
    PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
    PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
    PublicSchema["Tables"][T]["Update"];

export type Property = Tables<"properties">;
export type Guest = Tables<"guests">;
export type Booking = Tables<"bookings">;
