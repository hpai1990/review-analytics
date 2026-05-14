export interface ReviewMetrics {
  totalReviews: number;
  averageRating: number;
  positiveReviews: number;
  negativeReviews: number;
  neutralReviews: number;
}

export interface ReviewTrend {
  date: string;
  count: number;
  averageRating: number;
}

export interface CategoryBreakdown {
  category: string;
  count: number;
  percentage: number;
}

export interface RecentReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  sentiment: 'positive' | 'negative' | 'neutral';
}

export interface DashboardData {
  metrics: ReviewMetrics;
  trends: ReviewTrend[];
  categoryBreakdown: CategoryBreakdown[];
  recentReviews: RecentReview[];
}

// Made with Bob
