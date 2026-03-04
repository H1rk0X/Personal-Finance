import { z } from 'zod';
import { insertTransactionSchema, transactions, budgetSuggestions, monthlyReports } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  transactions: {
    list: {
      method: 'GET' as const,
      path: '/api/transactions' as const,
      responses: {
        200: z.array(z.custom<typeof transactions.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/transactions' as const,
      input: insertTransactionSchema.omit({ userId: true }),
      responses: {
        201: z.custom<typeof transactions.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/transactions/:id' as const,
      input: insertTransactionSchema.partial().omit({ userId: true }),
      responses: {
        200: z.custom<typeof transactions.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/transactions/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
      },
    },
    uploadCsv: {
      method: 'POST' as const,
      path: '/api/transactions/upload' as const,
      // Input is FormData, handled in frontend
      responses: {
        200: z.object({ message: z.string(), count: z.number() }),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    }
  },
  analytics: {
    healthScore: {
      method: 'GET' as const,
      path: '/api/analytics/health-score' as const,
      responses: {
        200: z.object({
          score: z.number(),
          riskLevel: z.string(),
          suggestions: z.array(z.string()),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    forecast: {
      method: 'GET' as const,
      path: '/api/analytics/forecast' as const,
      responses: {
        200: z.object({
          predictedExpense: z.number(),
          confidence: z.number(),
          chartData: z.array(z.object({
            month: z.string(),
            amount: z.number(),
            isForecast: z.boolean().optional(),
          })),
        }),
        401: errorSchemas.unauthorized,
      },
    },
  },
  insights: {
    suggestions: {
      method: 'GET' as const,
      path: '/api/insights/suggestions' as const,
      responses: {
        200: z.array(z.custom<typeof budgetSuggestions.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    generateSuggestions: {
      method: 'POST' as const,
      path: '/api/insights/suggestions/generate' as const,
      responses: {
        200: z.array(z.custom<typeof budgetSuggestions.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
  },
  reports: {
    monthly: {
      method: 'GET' as const,
      path: '/api/reports/monthly' as const,
      responses: {
        200: z.array(z.custom<typeof monthlyReports.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    generateMonthly: {
      method: 'POST' as const,
      path: '/api/reports/monthly/generate' as const,
      responses: {
        200: z.custom<typeof monthlyReports.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type TransactionResponse = z.infer<typeof api.transactions.create.responses[201]>;
export type TransactionListResponse = z.infer<typeof api.transactions.list.responses[200]>;
export type HealthScoreResponse = z.infer<typeof api.analytics.healthScore.responses[200]>;
export type ForecastResponse = z.infer<typeof api.analytics.forecast.responses[200]>;
export type SuggestionsResponse = z.infer<typeof api.insights.suggestions.responses[200]>;
export type MonthlyReportsResponse = z.infer<typeof api.reports.monthly.responses[200]>;
