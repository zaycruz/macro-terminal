import axios from 'axios';
import { NewsArticle, NewsCategory, NewsAPIResponse } from '../../types/news';

const NEWS_API_BASE_URL = 'https://newsapi.org/v2/everything';
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CacheEntry {
  data: NewsArticle[];
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();

function getCacheKey(params: Record<string, any>): string {
  return Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('&');
}

function getCachedData(key: string): NewsArticle[] | null {
  const entry = cache.get(key);
  if (!entry) return null;

  const now = Date.now();
  if (now - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }

  return entry.data;
}

function setCachedData(key: string, data: NewsArticle[]): void {
  cache.set(key, {
    data,
    timestamp: Date.now()
  });
}

function mapNewsAPIArticle(data: any, category: NewsCategory): NewsArticle {
  return {
    id: data.url || Date.now().toString() + Math.random().toString(36).substr(2, 9),
    title: data.title || '',
    description: data.description || '',
    url: data.url || '',
    source: {
      id: data.source?.id || 'unknown',
      name: data.source?.name || 'Unknown'
    },
    publishedAt: data.publishedAt || new Date().toISOString(),
    content: data.content || null,
    category
  };
}

export async function fetchNews(options: {
  category?: string;
  keywords?: string;
  region?: string;
  language?: string;
}): Promise<NewsArticle[]> {
  const {
    category = 'business',
    keywords = '',
    region = '',
    language = 'en'
  } = options;

  const params: Record<string, string> = {
    apiKey: process.env.NEWS_API_KEY || '',
    language,
    sortBy: 'publishedAt'
  };

  if (keywords) {
    params.q = keywords;
  }

  if (category && category !== 'all') {
    const categoryKeywords: Record<string, string> = {
      politics: 'politics government election',
      business: 'business economy finance market'
    };
    const baseQuery = keywords || categoryKeywords[category] || '';
    params.q = baseQuery;
  }

  if (region) {
    const regionQuery: Record<string, string> = {
      'us': 'USA United States',
      'europe': 'Europe EU European',
      'asia': 'Asia Asian',
      'middle-east': 'Middle East',
      'africa': 'Africa African',
      'americas': 'Americas'
    };
    if (regionQuery[region]) {
      params.q = `${params.q || ''} ${regionQuery[region]}`.trim();
    }
  }

  const cacheKey = getCacheKey(params);
  const cached = getCachedData(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const response = await axios.get<NewsAPIResponse>(NEWS_API_BASE_URL, {
      headers: {
        'X-Api-Key': process.env.NEWS_API_KEY || ''
      },
      params
    });

    if (response.data.status !== 'ok') {
      throw new Error(`NewsAPI returned status: ${response.data.status}`);
    }

    const newsCategory = category as NewsCategory || NewsCategory.business;
    const articles: NewsArticle[] = response.data.articles.map(
      article => mapNewsAPIArticle(article, newsCategory)
    );

    setCachedData(cacheKey, articles);
    return articles;

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('NewsAPI request failed:', error.response?.data || error.message);
      throw new Error(`Failed to fetch news: ${error.response?.data?.message || error.message}`);
    }
    console.error('Unexpected error fetching news:', error);
    throw new Error('Failed to fetch news due to an unexpected error');
  }
}

export async function fetchRecentHeadlines(count: number = 10): Promise<NewsArticle[]> {
  const cacheKey = `headlines:${count}`;
  const cached = getCachedData(cacheKey);
  if (cached) {
    return cached.slice(0, count);
  }

  try {
    const params: Record<string, string> = {
      apiKey: process.env.NEWS_API_KEY || '',
      language: 'en',
      sortBy: 'publishedAt',
      pageSize: count.toString()
    };

    const response = await axios.get<NewsAPIResponse>(NEWS_API_BASE_URL, {
      headers: {
        'X-Api-Key': process.env.NEWS_API_KEY || ''
      },
      params
    });

    if (response.data.status !== 'ok') {
      throw new Error(`NewsAPI returned status: ${response.data.status}`);
    }

    const articles: NewsArticle[] = response.data.articles.map(
      article => mapNewsAPIArticle(article, NewsCategory.all)
    );

    setCachedData(cacheKey, articles);
    return articles.slice(0, count);

  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Failed to fetch recent headlines:', error.response?.data || error.message);
      throw new Error(`Failed to fetch headlines: ${error.response?.data?.message || error.message}`);
    }
    console.error('Unexpected error fetching headlines:', error);
    throw new Error('Failed to fetch headlines due to an unexpected error');
  }
}
