export type Tag = "note" | "todo" | "idea" | "link" | "money" | "all" | "pinned";

export interface Note {
  id: number;
  text: string;
  tag: Tag;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface Stats {
  total: number;
  today: number;
  pinned: number;
  by_tag: Record<string, number>;
}

export interface AuthTokens {
  access: string;
  refresh: string;
  phone: string;
}
