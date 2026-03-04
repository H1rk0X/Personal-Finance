import { pgTable, serial, text, numeric, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users, sessions } from "./models/auth";

export { users, sessions };

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  category: text("category").notNull(),
  date: timestamp("date").notNull(),
  description: text("description").notNull(),
  transactionType: text("transaction_type").notNull(), // 'income' | 'expense'
  aiConfidenceScore: numeric("ai_confidence_score", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({ id: true, createdAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

export const budgetSuggestions = pgTable("budget_suggestions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  category: text("category"),
  suggestionText: text("suggestion_text").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBudgetSuggestionSchema = createInsertSchema(budgetSuggestions).omit({ id: true, createdAt: true });
export type InsertBudgetSuggestion = z.infer<typeof insertBudgetSuggestionSchema>;
export type BudgetSuggestion = typeof budgetSuggestions.$inferSelect;

export const monthlyReports = pgTable("monthly_reports", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  month: text("month").notNull(), // YYYY-MM
  totalIncome: numeric("total_income", { precision: 12, scale: 2 }).notNull(),
  totalExpense: numeric("total_expense", { precision: 12, scale: 2 }).notNull(),
  biggestCategory: text("biggest_category"),
  aiSummary: text("ai_summary").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMonthlyReportSchema = createInsertSchema(monthlyReports).omit({ id: true, createdAt: true });
export type InsertMonthlyReport = z.infer<typeof insertMonthlyReportSchema>;
export type MonthlyReport = typeof monthlyReports.$inferSelect;
