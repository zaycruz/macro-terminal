'use client';

import { RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { NewsCard } from './news-card';
import type { NewsArticle } from '@/types/news';

interface NewsFeedProps {
  articles: NewsArticle[];
  loading?: boolean;
  onRefresh: () => void;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="space-y-2 p-3 border border-gray-800 rounded">
          <Skeleton className="h-4 w-3/4 bg-gray-800" />
          <Skeleton className="h-3 w-full bg-gray-800" />
          <Skeleton className="h-3 w-1/2 bg-gray-800" />
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
      <p className="text-sm">No articles found</p>
    </div>
  );
}

export function NewsFeed({ articles, loading = false, onRefresh }: NewsFeedProps) {
  return (
    <Card className="bg-gray-900 border-gray-800 h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white text-base font-medium">
            News Feed
          </CardTitle>
          <div className="flex items-center gap-3">
            {!loading && articles.length > 0 && (
              <span className="text-xs text-gray-500 font-mono">
                {articles.length} article{articles.length !== 1 ? 's' : ''}
              </span>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onRefresh}
              disabled={loading}
              className="h-8 w-8 p-0 text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <ScrollArea className="h-[500px] pr-3">
          {loading ? (
            <LoadingSkeleton />
          ) : articles.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-3">
              {articles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
