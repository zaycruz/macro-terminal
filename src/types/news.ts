export interface NewsSource {
  id: string;
  name: string;
}

export enum NewsCategory {
  all = 'all',
  politics = 'politics',
  business = 'business',
  geopolitics = 'geopolitics',
  sanctions = 'sanctions'
}

export enum NewsRegion {
  global = 'global',
  us = 'us',
  europe = 'europe',
  asia = 'asia',
  middleEast = 'middle-east',
  africa = 'africa',
  americas = 'americas'
}

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  source: NewsSource;
  publishedAt: string;
  content: string | null;
  category: NewsCategory;
}

export interface NewsAPIResponse {
  status: string;
  totalResults: number;
  articles: NewsArticle[];
}
