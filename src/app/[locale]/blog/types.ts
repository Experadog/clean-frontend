export type Locale = "ru" | "ky" | "en";

export type BlogPost = {
  id: number;
  slug: string;
  title_ru?: string | null;
  title_ky?: string | null;
  title_en?: string | null;
  image?: string | null;
  content_ru?: string | null;
  content_ky?: string | null;
  content_en?: string | null;
  published_date?: string | null;
};

export type BlogListResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: BlogPost[];
};