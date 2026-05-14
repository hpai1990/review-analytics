import { DashboardData } from '../types/dashboard.types';

export const mockDashboardData: DashboardData = {
  metrics: {
    totalReviews: 1247,
    averageRating: 4.2,
    positiveReviews: 892,
    negativeReviews: 178,
    neutralReviews: 177,
  },
  trends: [
    { date: '2026-05-06', count: 45, averageRating: 4.1 },
    { date: '2026-05-07', count: 52, averageRating: 4.3 },
    { date: '2026-05-08', count: 48, averageRating: 4.0 },
    { date: '2026-05-09', count: 61, averageRating: 4.4 },
    { date: '2026-05-10', count: 55, averageRating: 4.2 },
    { date: '2026-05-11', count: 58, averageRating: 4.5 },
    { date: '2026-05-12', count: 63, averageRating: 4.3 },
  ],
  categoryBreakdown: [
    { category: 'Product Quality', count: 423, percentage: 33.9 },
    { category: 'Customer Service', count: 312, percentage: 25.0 },
    { category: 'Delivery', count: 267, percentage: 21.4 },
    { category: 'Pricing', count: 156, percentage: 12.5 },
    { category: 'Other', count: 89, percentage: 7.2 },
  ],
  recentReviews: [
    {
      id: '1',
      author: 'John Doe',
      rating: 5,
      comment: 'Excellent product! Exceeded my expectations.',
      date: '2026-05-13T10:30:00Z',
      sentiment: 'positive',
    },
    {
      id: '2',
      author: 'Jane Smith',
      rating: 4,
      comment: 'Good quality, fast delivery. Would recommend.',
      date: '2026-05-13T09:15:00Z',
      sentiment: 'positive',
    },
    {
      id: '3',
      author: 'Mike Johnson',
      rating: 2,
      comment: 'Product arrived damaged. Customer service was slow to respond.',
      date: '2026-05-13T08:45:00Z',
      sentiment: 'negative',
    },
    {
      id: '4',
      author: 'Sarah Williams',
      rating: 3,
      comment: 'Average product. Nothing special but does the job.',
      date: '2026-05-12T18:20:00Z',
      sentiment: 'neutral',
    },
    {
      id: '5',
      author: 'David Brown',
      rating: 5,
      comment: 'Amazing! Best purchase I\'ve made this year.',
      date: '2026-05-12T16:10:00Z',
      sentiment: 'positive',
    },
  ],
};

export const fetchDashboardData = async (): Promise<DashboardData> => {
  // Simulate API call delay
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(mockDashboardData);
    }, 500);
  });
};

// Made with Bob
