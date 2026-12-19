export type Idea = {
  id: number;
  text: string;
  tag: string | null;
  done: boolean;
  created_at: string;
};

export type PageStyle = "ruled" | "plain";

export type Page = {
  id: number;
  page_number: number;
  title: string;
  style: PageStyle;
  content: string;
  created_at: string;
  updated_at: string;
};
