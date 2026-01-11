import React from 'react';
import { ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { NewsArticle, NewsCategory } from '@/types/news';

interface NewsCardProps {
  article: NewsArticle;
}

function getCategoryBadgeVariant(category: NewsCategory): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (category) {
    case 'politics':
      return 'destructive';
    case 'business':
      return 'default';
    case 'geopolitics':
      return 'secondary';
    case 'sanctions':
      return 'destructive';
    default:
      return 'outline';
  }
}

function getCategoryColor(category: NewsCategory): string {
  switch (category) {
    case 'politics':
      return '#ff4444';
    case 'business':
      return '#00ff00';
    case 'geopolitics':
      return '#ffaa00';
    case 'sanctions':
      return '#ff4444';
    default:
      return '#888888';
  }
}

export function NewsCard({ article }: NewsCardProps) {
  const timeAgo = formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true });
  const categoryColor = getCategoryColor(article.category);

  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block group"
    >
      <div className="relative bg-[#1a1a1a] rounded-lg p-4 border border-[#333] hover:border-[#00ff00] hover:bg-[#222] transition-all duration-200">
        <div className="flex justify-between items-start mb-3 gap-3">
          <Badge variant={getCategoryBadgeVariant(article.category)} className="text-[10px] uppercase tracking-wider">
            {article.category}
          </Badge>
          <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-[#00ff00] transition-colors flex-shrink-0" />
        </div>

        <h3 className="text-sm font-medium text-white mb-2 line-clamp-2 group-hover:text-[#00ff00] transition-colors leading-snug">
          {article.title}
        </h3>

        <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">
          {article.description}
        </p>

        <div className="flex items-center justify-between pt-2 border-t border-[#333]">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">
              {article.source.name}
            </span>
          </div>
          <span className="text-[10px] text-gray-600 font-mono">
            {timeAgo}
          </span>
        </div>
      </div>
    </a>
  );
}
