/**
 * Analytics and Data Processing Utilities
 * Comprehensive analytics functions for learning management system
 */

import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval, subDays, subWeeks, subMonths, differenceInDays, differenceInHours, differenceInMinutes } from 'date-fns';

// ============================================================================
// TYPES
// ============================================================================

export interface TimeSeriesDataPoint {
  date: Date;
  value: number;
  label?: string;
  metadata?: Record<string, any>;
}

export interface AnalyticsMetric {
  value: number;
  change: number;
  changePercentage: number;
  trend: 'up' | 'down' | 'stable';
  history: TimeSeriesDataPoint[];
}

export interface CourseAnalytics {
  courseId: string;
  courseName: string;
  totalEnrollments: number;
  activeStudents: number;
  completionRate: number;
  averageProgress: number;
  averageScore: number;
  totalRevenue: number;
  rating: number;
  reviewCount: number;
  engagement: {
    totalViews: number;
    totalTimeSpent: number;
    averageSessionDuration: number;
    lessonCompletion: Record<string, number>;
    assessmentAttempts: number;
    discussionPosts: number;
  };
  performance: {
    passRate: number;
    averageAttempts: number;
    commonMistakes: Array<{
      question: string;
      incorrectRate: number;
    }>;
  };
}

export interface StudentAnalytics {
  studentId: string;
  studentName: string;
  enrollments: number;
  completedCourses: number;
  inProgressCourses: number;
  totalTimeSpent: number;
  averageScore: number;
  streakDays: number;
  badges: number;
  skillsAcquired: string[];
  learningVelocity: number; // lessons per week
  engagement: {
    loginDays: number;
    sessionsPerWeek: number;
    averageSessionDuration: number;
    lastActive: Date;
  };
  performance: {
    quizAccuracy: number;
    assignmentSubmissionRate: number;
    onTimeSubmissionRate: number;
    improvementRate: number;
  };
}

export interface InstructorAnalytics {
  instructorId: string;
  instructorName: string;
  totalCourses: number;
  activeCourses: number;
  totalStudents: number;
  averageRating: number;
  totalRevenue: number;
  coursePerformance: Array<{
    courseId: string;
    courseName: string;
    enrollments: number;
    completionRate: number;
    rating: number;
    revenue: number;
  }>;
  engagement: {
    responsiveRate: number; // response rate to student questions
    averageResponseTime: number; // in hours
    discussionParticipation: number;
    contentUpdates: number;
  };
}

export interface PlatformAnalytics {
  totalUsers: number;
  totalCourses: number;
  totalEnrollments: number;
  activeUsers: number;
  revenue: AnalyticsMetric;
  enrollments: AnalyticsMetric;
  completions: AnalyticsMetric;
  engagement: AnalyticsMetric;
  demographics: {
    ageDistribution: Record<string, number>;
    locationDistribution: Record<string, number>;
    deviceDistribution: Record<string, number>;
  };
  topCourses: Array<{
    id: string;
    name: string;
    enrollments: number;
    revenue: number;
  }>;
  topInstructors: Array<{
    id: string;
    name: string;
    students: number;
    rating: number;
  }>;
}

export interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
    fill?: boolean;
  }>;
}

export interface StatisticalSummary {
  mean: number;
  median: number;
  mode: number;
  min: number;
  max: number;
  range: number;
  variance: number;
  standardDeviation: number;
  quartiles: {
    q1: number;
    q2: number;
    q3: number;
  };
  outliers: number[];
}

// ============================================================================
// TIME SERIES ANALYSIS
// ============================================================================

/**
 * Generate time series data for a date range
 */
export const generateTimeSeries = (
  startDate: Date,
  endDate: Date,
  getValue: (date: Date) => number,
  interval: 'day' | 'week' | 'month' = 'day'
): TimeSeriesDataPoint[] => {
  let dates: Date[];

  switch (interval) {
    case 'week':
      dates = eachWeekOfInterval({ start: startDate, end: endDate });
      break;
    case 'month':
      dates = eachMonthOfInterval({ start: startDate, end: endDate });
      break;
    case 'day':
    default:
      dates = eachDayOfInterval({ start: startDate, end: endDate });
  }

  return dates.map(date => ({
    date,
    value: getValue(date),
    label: formatDateForChart(date, interval),
  }));
};

/**
 * Calculate moving average for time series
 */
export const calculateMovingAverage = (
  data: TimeSeriesDataPoint[],
  windowSize: number
): TimeSeriesDataPoint[] => {
  return data.map((point, index) => {
    const start = Math.max(0, index - windowSize + 1);
    const window = data.slice(start, index + 1);
    const average = window.reduce((sum, p) => sum + p.value, 0) / window.length;

    return {
      ...point,
      value: average,
    };
  });
};

/**
 * Calculate trend for time series
 */
export const calculateTrend = (data: TimeSeriesDataPoint[]): 'up' | 'down' | 'stable' => {
  if (data.length < 2) return 'stable';

  const halfPoint = Math.floor(data.length / 2);
  const firstHalf = data.slice(0, halfPoint);
  const secondHalf = data.slice(halfPoint);

  const firstAverage = firstHalf.reduce((sum, p) => sum + p.value, 0) / firstHalf.length;
  const secondAverage = secondHalf.reduce((sum, p) => sum + p.value, 0) / secondHalf.length;

  const change = ((secondAverage - firstAverage) / firstAverage) * 100;

  if (Math.abs(change) < 5) return 'stable';
  return change > 0 ? 'up' : 'down';
};

/**
 * Detect anomalies in time series using z-score
 */
export const detectAnomalies = (
  data: TimeSeriesDataPoint[],
  threshold: number = 2
): TimeSeriesDataPoint[] => {
  const values = data.map(p => p.value);
  const mean = calculateMean(values);
  const stdDev = calculateStandardDeviation(values);

  return data.filter(point => {
    const zScore = Math.abs((point.value - mean) / stdDev);
    return zScore > threshold;
  });
};

/**
 * Smooth time series data using exponential smoothing
 */
export const exponentialSmoothing = (
  data: TimeSeriesDataPoint[],
  alpha: number = 0.3
): TimeSeriesDataPoint[] => {
  if (data.length === 0) return [];

  const result: TimeSeriesDataPoint[] = [data[0]];

  for (let i = 1; i < data.length; i++) {
    const smoothed = alpha * data[i].value + (1 - alpha) * result[i - 1].value;
    result.push({
      ...data[i],
      value: smoothed,
    });
  }

  return result;
};

/**
 * Forecast future values using simple linear regression
 */
export const forecastLinear = (
  data: TimeSeriesDataPoint[],
  periodsAhead: number
): TimeSeriesDataPoint[] => {
  if (data.length < 2) return [];

  // Calculate linear regression
  const n = data.length;
  const xValues = Array.from({ length: n }, (_, i) => i);
  const yValues = data.map(p => p.value);

  const sumX = xValues.reduce((a, b) => a + b, 0);
  const sumY = yValues.reduce((a, b) => a + b, 0);
  const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
  const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // Generate forecasts
  const lastDate = data[data.length - 1].date;
  const forecasts: TimeSeriesDataPoint[] = [];

  for (let i = 1; i <= periodsAhead; i++) {
    const x = n + i - 1;
    const value = slope * x + intercept;
    const date = new Date(lastDate);
    date.setDate(date.getDate() + i);

    forecasts.push({
      date,
      value: Math.max(0, value), // Ensure non-negative
      label: format(date, 'MMM dd'),
    });
  }

  return forecasts;
};

// ============================================================================
// STATISTICAL FUNCTIONS
// ============================================================================

/**
 * Calculate mean (average)
 */
export const calculateMean = (values: number[]): number => {
  if (values.length === 0) return 0;
  return values.reduce((sum, val) => sum + val, 0) / values.length;
};

/**
 * Calculate median
 */
export const calculateMedian = (values: number[]): number => {
  if (values.length === 0) return 0;

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }

  return sorted[middle];
};

/**
 * Calculate mode (most frequent value)
 */
export const calculateMode = (values: number[]): number => {
  if (values.length === 0) return 0;

  const frequency: Record<number, number> = {};
  let maxFreq = 0;
  let mode = values[0];

  values.forEach(val => {
    frequency[val] = (frequency[val] || 0) + 1;
    if (frequency[val] > maxFreq) {
      maxFreq = frequency[val];
      mode = val;
    }
  });

  return mode;
};

/**
 * Calculate variance
 */
export const calculateVariance = (values: number[]): number => {
  if (values.length === 0) return 0;

  const mean = calculateMean(values);
  const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
  return calculateMean(squaredDiffs);
};

/**
 * Calculate standard deviation
 */
export const calculateStandardDeviation = (values: number[]): number => {
  return Math.sqrt(calculateVariance(values));
};

/**
 * Calculate percentile
 */
export const calculatePercentile = (values: number[], percentile: number): number => {
  if (values.length === 0) return 0;

  const sorted = [...values].sort((a, b) => a - b);
  const index = (percentile / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;

  if (lower === upper) return sorted[lower];

  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
};

/**
 * Calculate quartiles
 */
export const calculateQuartiles = (values: number[]) => {
  return {
    q1: calculatePercentile(values, 25),
    q2: calculatePercentile(values, 50), // median
    q3: calculatePercentile(values, 75),
  };
};

/**
 * Detect outliers using IQR method
 */
export const detectOutliers = (values: number[]): number[] => {
  const quartiles = calculateQuartiles(values);
  const iqr = quartiles.q3 - quartiles.q1;
  const lowerBound = quartiles.q1 - 1.5 * iqr;
  const upperBound = quartiles.q3 + 1.5 * iqr;

  return values.filter(val => val < lowerBound || val > upperBound);
};

/**
 * Generate statistical summary
 */
export const generateStatisticalSummary = (values: number[]): StatisticalSummary => {
  const sorted = [...values].sort((a, b) => a - b);
  const quartiles = calculateQuartiles(values);

  return {
    mean: calculateMean(values),
    median: calculateMedian(values),
    mode: calculateMode(values),
    min: sorted[0] || 0,
    max: sorted[sorted.length - 1] || 0,
    range: (sorted[sorted.length - 1] || 0) - (sorted[0] || 0),
    variance: calculateVariance(values),
    standardDeviation: calculateStandardDeviation(values),
    quartiles,
    outliers: detectOutliers(values),
  };
};

/**
 * Calculate correlation coefficient between two datasets
 */
export const calculateCorrelation = (x: number[], y: number[]): number => {
  if (x.length !== y.length || x.length === 0) return 0;

  const n = x.length;
  const meanX = calculateMean(x);
  const meanY = calculateMean(y);

  let numerator = 0;
  let sumXSquared = 0;
  let sumYSquared = 0;

  for (let i = 0; i < n; i++) {
    const diffX = x[i] - meanX;
    const diffY = y[i] - meanY;
    numerator += diffX * diffY;
    sumXSquared += diffX * diffX;
    sumYSquared += diffY * diffY;
  }

  const denominator = Math.sqrt(sumXSquared * sumYSquared);
  return denominator === 0 ? 0 : numerator / denominator;
};

// ============================================================================
// ENGAGEMENT METRICS
// ============================================================================

/**
 * Calculate engagement score (0-100)
 */
export const calculateEngagementScore = (metrics: {
  loginDays: number;
  lessonsCompleted: number;
  assessmentsCompleted: number;
  discussionPosts: number;
  timeSpent: number; // in minutes
  periodDays: number; // analysis period
}): number => {
  const {
    loginDays,
    lessonsCompleted,
    assessmentsCompleted,
    discussionPosts,
    timeSpent,
    periodDays,
  } = metrics;

  // Weights for different engagement factors
  const loginScore = Math.min((loginDays / periodDays) * 100, 100) * 0.3;
  const contentScore = Math.min(lessonsCompleted * 2, 100) * 0.3;
  const assessmentScore = Math.min(assessmentsCompleted * 5, 100) * 0.2;
  const discussionScore = Math.min(discussionPosts * 10, 100) * 0.1;
  const timeScore = Math.min((timeSpent / (periodDays * 60)) * 100, 100) * 0.1;

  return Math.round(loginScore + contentScore + assessmentScore + discussionScore + timeScore);
};

/**
 * Calculate retention rate
 */
export const calculateRetentionRate = (
  initialUsers: number,
  returnedUsers: number
): number => {
  if (initialUsers === 0) return 0;
  return (returnedUsers / initialUsers) * 100;
};

/**
 * Calculate churn rate
 */
export const calculateChurnRate = (
  initialUsers: number,
  churnedUsers: number
): number => {
  if (initialUsers === 0) return 0;
  return (churnedUsers / initialUsers) * 100;
};

/**
 * Calculate Net Promoter Score (NPS)
 */
export const calculateNPS = (scores: number[]): number => {
  if (scores.length === 0) return 0;

  const promoters = scores.filter(score => score >= 9).length;
  const detractors = scores.filter(score => score <= 6).length;
  const total = scores.length;

  return ((promoters - detractors) / total) * 100;
};

/**
 * Calculate Customer Lifetime Value (CLV)
 */
export const calculateCLV = (
  averageRevenue: number,
  averageLifespan: number,
  churnRate: number
): number => {
  if (churnRate === 0) return averageRevenue * averageLifespan;
  return (averageRevenue * averageLifespan) / (1 + churnRate / 100);
};

// ============================================================================
// LEARNING ANALYTICS
// ============================================================================

/**
 * Calculate learning velocity (progress per time unit)
 */
export const calculateLearningVelocity = (
  lessonsCompleted: number,
  timeSpent: number // in hours
): number => {
  if (timeSpent === 0) return 0;
  return lessonsCompleted / timeSpent;
};

/**
 * Calculate knowledge retention score
 */
export const calculateRetentionScore = (
  initialScore: number,
  followUpScore: number
): number => {
  if (initialScore === 0) return 0;
  return (followUpScore / initialScore) * 100;
};

/**
 * Predict completion time based on current progress
 */
export const predictCompletionTime = (
  currentProgress: number, // 0-100
  timeElapsed: number, // in days
  targetProgress: number = 100
): number => {
  if (currentProgress === 0) return Infinity;
  const rate = currentProgress / timeElapsed;
  const remainingProgress = targetProgress - currentProgress;
  return remainingProgress / rate;
};

/**
 * Calculate skill proficiency level
 */
export const calculateProficiencyLevel = (
  assessmentScores: number[], // 0-100
  practiceCount: number,
  timeSpent: number // in hours
): {
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  score: number;
} => {
  const averageScore = calculateMean(assessmentScores);
  const consistency = 100 - calculateStandardDeviation(assessmentScores);
  const practice = Math.min((practiceCount / 50) * 100, 100);
  const time = Math.min((timeSpent / 20) * 100, 100);

  const proficiencyScore = (
    averageScore * 0.5 +
    consistency * 0.2 +
    practice * 0.2 +
    time * 0.1
  );

  let level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  if (proficiencyScore >= 85) level = 'expert';
  else if (proficiencyScore >= 70) level = 'advanced';
  else if (proficiencyScore >= 50) level = 'intermediate';
  else level = 'beginner';

  return { level, score: Math.round(proficiencyScore) };
};

/**
 * Analyze learning patterns
 */
export const analyzeLearningPatterns = (sessions: Array<{
  date: Date;
  duration: number; // minutes
  lessonsCompleted: number;
  score?: number;
}>): {
  preferredDays: string[];
  preferredTimeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  averageSessionDuration: number;
  consistencyScore: number;
  peakPerformanceTime: string;
} => {
  // Day preference
  const dayCount: Record<string, number> = {};
  sessions.forEach(session => {
    const day = format(session.date, 'EEEE');
    dayCount[day] = (dayCount[day] || 0) + 1;
  });
  const preferredDays = Object.entries(dayCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 2)
    .map(([day]) => day);

  // Time of day preference
  const timeCount = { morning: 0, afternoon: 0, evening: 0, night: 0 };
  sessions.forEach(session => {
    const hour = session.date.getHours();
    if (hour >= 6 && hour < 12) timeCount.morning++;
    else if (hour >= 12 && hour < 17) timeCount.afternoon++;
    else if (hour >= 17 && hour < 21) timeCount.evening++;
    else timeCount.night++;
  });
  const preferredTimeOfDay = Object.entries(timeCount)
    .sort(([, a], [, b]) => b - a)[0][0] as any;

  // Average session duration
  const averageSessionDuration = calculateMean(sessions.map(s => s.duration));

  // Consistency score (based on regular study pattern)
  const dates = sessions.map(s => s.date).sort((a, b) => a.getTime() - b.getTime());
  const gaps = dates.slice(1).map((date, i) => differenceInDays(date, dates[i]));
  const averageGap = calculateMean(gaps);
  const gapVariance = calculateVariance(gaps);
  const consistencyScore = Math.max(0, 100 - gapVariance * 10);

  // Peak performance time
  const timeScores: Record<string, number[]> = {
    morning: [],
    afternoon: [],
    evening: [],
    night: [],
  };
  sessions.forEach(session => {
    if (session.score !== undefined) {
      const hour = session.date.getHours();
      if (hour >= 6 && hour < 12) timeScores.morning.push(session.score);
      else if (hour >= 12 && hour < 17) timeScores.afternoon.push(session.score);
      else if (hour >= 17 && hour < 21) timeScores.evening.push(session.score);
      else timeScores.night.push(session.score);
    }
  });
  const peakPerformanceTime = Object.entries(timeScores)
    .filter(([, scores]) => scores.length > 0)
    .map(([time, scores]) => ({ time, avgScore: calculateMean(scores) }))
    .sort((a, b) => b.avgScore - a.avgScore)[0]?.time || 'morning';

  return {
    preferredDays,
    preferredTimeOfDay,
    averageSessionDuration: Math.round(averageSessionDuration),
    consistencyScore: Math.round(consistencyScore),
    peakPerformanceTime,
  };
};

// ============================================================================
// COHORT ANALYSIS
// ============================================================================

/**
 * Perform cohort analysis
 */
export const performCohortAnalysis = (
  users: Array<{
    id: string;
    joinDate: Date;
    lastActive: Date;
    revenue: number;
  }>,
  periodType: 'week' | 'month' = 'month'
): Array<{
  cohort: string;
  size: number;
  retention: Record<number, number>;
  revenue: Record<number, number>;
}> => {
  // Group users by cohort
  const cohorts: Record<string, typeof users> = {};

  users.forEach(user => {
    const cohortKey =
      periodType === 'week'
        ? format(startOfWeek(user.joinDate), 'yyyy-MM-dd')
        : format(startOfMonth(user.joinDate), 'yyyy-MM');

    if (!cohorts[cohortKey]) {
      cohorts[cohortKey] = [];
    }
    cohorts[cohortKey].push(user);
  });

  // Calculate retention and revenue for each cohort
  return Object.entries(cohorts).map(([cohort, cohortUsers]) => {
    const cohortStart = new Date(cohort);
    const retention: Record<number, number> = {};
    const revenue: Record<number, number> = {};

    // Calculate for each period
    for (let period = 0; period <= 12; period++) {
      const periodStart =
        periodType === 'week'
          ? new Date(cohortStart.getTime() + period * 7 * 24 * 60 * 60 * 1000)
          : new Date(cohortStart.getFullYear(), cohortStart.getMonth() + period, 1);

      const periodEnd =
        periodType === 'week'
          ? new Date(periodStart.getTime() + 7 * 24 * 60 * 60 * 1000)
          : new Date(cohortStart.getFullYear(), cohortStart.getMonth() + period + 1, 0);

      const activeUsers = cohortUsers.filter(
        user => user.lastActive >= periodStart && user.lastActive <= periodEnd
      );

      retention[period] = (activeUsers.length / cohortUsers.length) * 100;
      revenue[period] = activeUsers.reduce((sum, user) => sum + user.revenue, 0);
    }

    return {
      cohort,
      size: cohortUsers.length,
      retention,
      revenue,
    };
  });
};

// ============================================================================
// FUNNEL ANALYSIS
// ============================================================================

/**
 * Analyze conversion funnel
 */
export const analyzeFunnel = (stages: Array<{
  name: string;
  count: number;
}>): Array<{
  stage: string;
  count: number;
  conversionRate: number;
  dropoffRate: number;
}> => {
  if (stages.length === 0) return [];

  const initialCount = stages[0].count;

  return stages.map((stage, index) => {
    const previousCount = index > 0 ? stages[index - 1].count : initialCount;
    const conversionRate = (stage.count / initialCount) * 100;
    const dropoffRate = index > 0 ? ((previousCount - stage.count) / previousCount) * 100 : 0;

    return {
      stage: stage.name,
      count: stage.count,
      conversionRate,
      dropoffRate,
    };
  });
};

// ============================================================================
// CHART DATA FORMATTERS
// ============================================================================

/**
 * Format date for chart labels
 */
export const formatDateForChart = (
  date: Date,
  interval: 'day' | 'week' | 'month'
): string => {
  switch (interval) {
    case 'week':
      return format(date, 'MMM dd');
    case 'month':
      return format(date, 'MMM yyyy');
    case 'day':
    default:
      return format(date, 'MMM dd');
  }
};

/**
 * Convert time series to chart data
 */
export const timeSeriesTo ChartData = (
  series: TimeSeriesDataPoint[],
  label: string = 'Value',
  options?: {
    backgroundColor?: string;
    borderColor?: string;
    fill?: boolean;
  }
): ChartData => {
  return {
    labels: series.map(point => point.label || formatDateForChart(point.date, 'day')),
    datasets: [
      {
        label,
        data: series.map(point => point.value),
        backgroundColor: options?.backgroundColor || 'rgba(59, 130, 246, 0.1)',
        borderColor: options?.borderColor || 'rgb(59, 130, 246)',
        borderWidth: 2,
        fill: options?.fill !== undefined ? options.fill : true,
      },
    ],
  };
};

/**
 * Convert distribution data to chart data
 */
export const distributionToChartData = (
  distribution: Record<string, number>,
  label: string = 'Distribution'
): ChartData => {
  const entries = Object.entries(distribution).sort(([, a], [, b]) => b - a);

  return {
    labels: entries.map(([key]) => key),
    datasets: [
      {
        label,
        data: entries.map(([, value]) => value),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(234, 179, 8, 0.8)',
        ],
      },
    ],
  };
};

/**
 * Compare multiple time series
 */
export const compareTimeSeries = (
  series: Array<{
    label: string;
    data: TimeSeriesDataPoint[];
    color?: string;
  }>
): ChartData => {
  // Get all unique dates
  const allDates = new Set<string>();
  series.forEach(s => {
    s.data.forEach(point => {
      allDates.add(point.date.toISOString());
    });
  });

  const sortedDates = Array.from(allDates).sort();
  const labels = sortedDates.map(dateStr => format(new Date(dateStr), 'MMM dd'));

  const colors = [
    'rgb(59, 130, 246)',
    'rgb(16, 185, 129)',
    'rgb(249, 115, 22)',
    'rgb(236, 72, 153)',
    'rgb(139, 92, 246)',
  ];

  const datasets = series.map((s, index) => {
    const dataMap = new Map(
      s.data.map(point => [point.date.toISOString(), point.value])
    );

    return {
      label: s.label,
      data: sortedDates.map(dateStr => dataMap.get(dateStr) || 0),
      borderColor: s.color || colors[index % colors.length],
      backgroundColor: s.color || colors[index % colors.length],
      fill: false,
      borderWidth: 2,
    };
  });

  return { labels, datasets };
};

// ============================================================================
// PERFORMANCE SCORING
// ============================================================================

/**
 * Calculate overall performance score
 */
export const calculatePerformanceScore = (metrics: {
  averageGrade: number; // 0-100
  completionRate: number; // 0-100
  timelySubmission: number; // 0-100
  participation: number; // 0-100
  improvement: number; // -100 to 100
}): {
  score: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';
  feedback: string;
} => {
  const { averageGrade, completionRate, timelySubmission, participation, improvement } = metrics;

  // Weighted score
  const score =
    averageGrade * 0.4 +
    completionRate * 0.25 +
    timelySubmission * 0.15 +
    participation * 0.1 +
    Math.max(0, improvement) * 0.1;

  let grade: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';
  let feedback: string;

  if (score >= 97) {
    grade = 'A+';
    feedback = 'Outstanding performance! Keep up the excellent work.';
  } else if (score >= 93) {
    grade = 'A';
    feedback = 'Excellent performance! You are excelling in this course.';
  } else if (score >= 87) {
    grade = 'B+';
    feedback = 'Very good performance. Continue your strong effort.';
  } else if (score >= 83) {
    grade = 'B';
    feedback = 'Good performance. Consider reviewing challenging topics.';
  } else if (score >= 77) {
    grade = 'C+';
    feedback = 'Satisfactory performance. Focus on improving weaker areas.';
  } else if (score >= 70) {
    grade = 'C';
    feedback = 'Adequate performance. Additional study recommended.';
  } else if (score >= 60) {
    grade = 'D';
    feedback = 'Below expectations. Seek help and dedicate more time to study.';
  } else {
    grade = 'F';
    feedback = 'Unsatisfactory performance. Immediate intervention needed.';
  }

  return {
    score: Math.round(score),
    grade,
    feedback,
  };
};

// ============================================================================
// RECOMMENDATION ENGINE
// ============================================================================

/**
 * Generate personalized course recommendations
 */
export const generateRecommendations = (
  studentProfile: {
    completedCourses: string[];
    interests: string[];
    skillLevel: Record<string, number>; // skill -> proficiency (0-100)
    learningGoals: string[];
  },
  availableCourses: Array<{
    id: string;
    name: string;
    category: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    skills: string[];
    prerequisites: string[];
    rating: number;
    enrollments: number;
  }>,
  limit: number = 5
): Array<{
  courseId: string;
  courseName: string;
  relevanceScore: number;
  reasons: string[];
}> => {
  const recommendations = availableCourses
    .filter(course => !studentProfile.completedCourses.includes(course.id))
    .map(course => {
      let score = 0;
      const reasons: string[] = [];

      // Interest match
      if (studentProfile.interests.includes(course.category)) {
        score += 30;
        reasons.push(`Matches your interest in ${course.category}`);
      }

      // Skill level match
      const relevantSkills = course.skills.filter(skill =>
        Object.keys(studentProfile.skillLevel).includes(skill)
      );
      if (relevantSkills.length > 0) {
        const avgSkillLevel =
          relevantSkills.reduce((sum, skill) => sum + studentProfile.skillLevel[skill], 0) /
          relevantSkills.length;

        const difficultyLevel =
          course.difficulty === 'beginner' ? 30 : course.difficulty === 'intermediate' ? 60 : 90;
        const skillMatch = 100 - Math.abs(avgSkillLevel - difficultyLevel);
        score += skillMatch * 0.3;

        if (skillMatch > 70) {
          reasons.push('Appropriate difficulty for your skill level');
        }
      }

      // Prerequisites met
      const hasPrerequisites = course.prerequisites.every(prereq =>
        studentProfile.completedCourses.includes(prereq)
      );
      if (hasPrerequisites) {
        score += 20;
        if (course.prerequisites.length > 0) {
          reasons.push('You have completed all prerequisites');
        }
      } else {
        score -= 50; // Heavily penalize if prerequisites not met
      }

      // Quality indicators
      if (course.rating >= 4.5) {
        score += 10;
        reasons.push('Highly rated by students');
      }
      if (course.enrollments > 1000) {
        score += 5;
        reasons.push('Popular course');
      }

      return {
        courseId: course.id,
        courseName: course.name,
        relevanceScore: Math.max(0, Math.min(100, score)),
        reasons,
      };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, limit);

  return recommendations;
};

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  // Time Series
  generateTimeSeries,
  calculateMovingAverage,
  calculateTrend,
  detectAnomalies,
  exponentialSmoothing,
  forecastLinear,

  // Statistics
  calculateMean,
  calculateMedian,
  calculateMode,
  calculateVariance,
  calculateStandardDeviation,
  calculatePercentile,
  calculateQuartiles,
  detectOutliers,
  generateStatisticalSummary,
  calculateCorrelation,

  // Engagement
  calculateEngagementScore,
  calculateRetentionRate,
  calculateChurnRate,
  calculateNPS,
  calculateCLV,

  // Learning
  calculateLearningVelocity,
  calculateRetentionScore,
  predictCompletionTime,
  calculateProficiencyLevel,
  analyzeLearningPatterns,

  // Analysis
  performCohortAnalysis,
  analyzeFunnel,

  // Charts
  formatDateForChart,
  timeSeriesToChartData,
  distributionToChartData,
  compareTimeSeries,

  // Performance
  calculatePerformanceScore,

  // Recommendations
  generateRecommendations,
};
