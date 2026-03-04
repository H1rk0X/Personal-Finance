import { db } from "./db";
import {
  transactions,
  budgetSuggestions,
  monthlyReports,
  type Transaction,
  type InsertTransaction,
  type BudgetSuggestion,
  type InsertBudgetSuggestion,
  type MonthlyReport,
  type InsertMonthlyReport,
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Transactions
  getTransactions(userId: string): Promise<Transaction[]>;
  getTransaction(id: number): Promise<Transaction | undefined>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: number, updates: Partial<InsertTransaction>): Promise<Transaction>;
  deleteTransaction(id: number): Promise<void>;
  
  // Budget Suggestions
  getBudgetSuggestions(userId: string): Promise<BudgetSuggestion[]>;
  createBudgetSuggestion(suggestion: InsertBudgetSuggestion): Promise<BudgetSuggestion>;
  clearBudgetSuggestions(userId: string): Promise<void>;

  // Monthly Reports
  getMonthlyReports(userId: string): Promise<MonthlyReport[]>;
  createMonthlyReport(report: InsertMonthlyReport): Promise<MonthlyReport>;
}

export class DatabaseStorage implements IStorage {
  async getTransactions(userId: string): Promise<Transaction[]> {
    return await db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.date));
  }

  async getTransaction(id: number): Promise<Transaction | undefined> {
    const [t] = await db.select().from(transactions).where(eq(transactions.id, id));
    return t;
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [t] = await db.insert(transactions).values(transaction).returning();
    return t;
  }

  async updateTransaction(id: number, updates: Partial<InsertTransaction>): Promise<Transaction> {
    const [t] = await db.update(transactions).set(updates).where(eq(transactions.id, id)).returning();
    return t;
  }

  async deleteTransaction(id: number): Promise<void> {
    await db.delete(transactions).where(eq(transactions.id, id));
  }

  async getBudgetSuggestions(userId: string): Promise<BudgetSuggestion[]> {
    return await db.select().from(budgetSuggestions).where(eq(budgetSuggestions.userId, userId)).orderBy(desc(budgetSuggestions.createdAt));
  }

  async createBudgetSuggestion(suggestion: InsertBudgetSuggestion): Promise<BudgetSuggestion> {
    const [s] = await db.insert(budgetSuggestions).values(suggestion).returning();
    return s;
  }

  async clearBudgetSuggestions(userId: string): Promise<void> {
    await db.delete(budgetSuggestions).where(eq(budgetSuggestions.userId, userId));
  }

  async getMonthlyReports(userId: string): Promise<MonthlyReport[]> {
    return await db.select().from(monthlyReports).where(eq(monthlyReports.userId, userId)).orderBy(desc(monthlyReports.month));
  }

  async createMonthlyReport(report: InsertMonthlyReport): Promise<MonthlyReport> {
    const [r] = await db.insert(monthlyReports).values(report).returning();
    return r;
  }
}

export const storage = new DatabaseStorage();
