import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { isAuthenticated } from "./replit_integrations/auth";
import { z } from "zod";
import multer from "multer";
import { parse } from "csv-parse/sync";
import OpenAI from "openai";

const upload = multer({ storage: multer.memoryStorage() });

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // TRANSACTIONS
  app.get(api.transactions.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const items = await storage.getTransactions(userId);
    res.json(items);
  });

  app.post(api.transactions.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.transactions.create.input.parse(req.body);
      const transaction = await storage.createTransaction({ ...input, userId });
      res.status(201).json(transaction);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.transactions.update.path, isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = api.transactions.update.input.parse(req.body);
      const transaction = await storage.updateTransaction(id, input);
      res.json(transaction);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.transactions.delete.path, isAuthenticated, async (req: any, res) => {
    const id = parseInt(req.params.id);
    await storage.deleteTransaction(id);
    res.status(204).send();
  });

  // CSV UPLOAD WITH AI CATEGORIZATION
  app.post(api.transactions.uploadCsv.path, isAuthenticated, upload.single("file"), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const records = parse(req.file.buffer, { columns: true, skip_empty_lines: true });
      let processedCount = 0;

      for (const record of records) {
        // Expected columns: Date, Description, Amount
        const date = new Date(record.Date || record.date);
        const description = record.Description || record.description || "Unknown";
        const amountStr = record.Amount || record.amount || "0";
        const amount = parseFloat(amountStr.replace(/[^0-9.-]+/g, ""));
        
        if (isNaN(amount) || isNaN(date.getTime())) continue;

        const transactionType = amount >= 0 ? "income" : "expense";
        const absAmount = Math.abs(amount).toString();

        // AI Categorization for expense
        let category = "Uncategorized";
        let aiConfidenceScore = 0;

        if (transactionType === "expense") {
          try {
            const aiResponse = await openai.chat.completions.create({
              model: "gpt-5.2",
              messages: [
                { role: "system", content: "You are a transaction categorizer. Return a JSON object with 'category' (string) and 'confidence' (number 0-100). Valid categories: Housing, Food, Transportation, Utilities, Insurance, Medical, Savings, Personal, Debt, Education, Entertainment, Other." },
                { role: "user", content: `Description: ${description}, Amount: ${absAmount}` }
              ],
              response_format: { type: "json_object" }
            });
            const result = JSON.parse(aiResponse.choices[0].message.content || "{}");
            category = result.category || "Uncategorized";
            aiConfidenceScore = result.confidence || 0;
          } catch (e) {
            console.error("AI categorization failed", e);
          }
        } else {
          category = "Income";
          aiConfidenceScore = 100;
        }

        await storage.createTransaction({
          userId,
          date,
          description,
          amount: absAmount,
          transactionType,
          category,
          aiConfidenceScore: aiConfidenceScore.toString(),
        });
        processedCount++;
      }

      res.json({ message: "Upload successful", count: processedCount });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // ANALYTICS
  app.get(api.analytics.healthScore.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const transactions = await storage.getTransactions(userId);
    
    // Simple health score logic
    const income = transactions.filter(t => t.transactionType === "income").reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);
    const expense = transactions.filter(t => t.transactionType === "expense").reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);
    
    let score = 50;
    let riskLevel = "Medium";
    let suggestions = [];

    if (income > 0) {
      const savingsRatio = (income - expense) / income;
      if (savingsRatio > 0.2) {
        score = 90;
        riskLevel = "Low";
        suggestions.push("Great job saving! Consider investing excess cash.");
      } else if (savingsRatio > 0) {
        score = 70;
        riskLevel = "Medium";
        suggestions.push("You are saving, but try to reach 20% savings ratio.");
      } else {
        score = 30;
        riskLevel = "High";
        suggestions.push("You are spending more than you earn. Review discretionary expenses immediately.");
      }
    } else {
      suggestions.push("Add income transactions to calculate health score accurately.");
    }

    res.json({ score, riskLevel, suggestions });
  });

  app.get(api.analytics.forecast.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const transactions = await storage.getTransactions(userId);
    
    // Calculate last 3 months average expense
    const expenses = transactions.filter(t => t.transactionType === "expense");
    const totalExp = expenses.reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);
    const avgExp = expenses.length > 0 ? totalExp / 3 : 0; // Simplified
    
    res.json({
      predictedExpense: avgExp,
      confidence: 85,
      chartData: [
        { month: "Current", amount: totalExp },
        { month: "Next (Forecast)", amount: avgExp, isForecast: true }
      ]
    });
  });

  // INSIGHTS
  app.get(api.insights.suggestions.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const items = await storage.getBudgetSuggestions(userId);
    res.json(items);
  });

  app.post(api.insights.generateSuggestions.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const txs = await storage.getTransactions(userId);
    
    const expenses = txs.filter(t => t.transactionType === "expense");
    const categories = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount.toString());
      return acc;
    }, {} as Record<string, number>);

    try {
      const aiResponse = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          { role: "system", content: "You are a financial advisor. Given this category spending data, provide 3 short actionable budget suggestions in a JSON array format: { suggestions: [{category: 'Food', suggestionText: '...'} ] }" },
          { role: "user", content: JSON.stringify(categories) }
        ],
        response_format: { type: "json_object" }
      });
      const result = JSON.parse(aiResponse.choices[0].message.content || "{}");
      const generated = result.suggestions || [];
      
      await storage.clearBudgetSuggestions(userId);
      const saved = [];
      for (const s of generated) {
        const sg = await storage.createBudgetSuggestion({
          userId,
          category: s.category || "General",
          suggestionText: s.suggestionText
        });
        saved.push(sg);
      }
      res.json(saved);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Failed to generate suggestions" });
    }
  });

  // REPORTS
  app.get(api.reports.monthly.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const items = await storage.getMonthlyReports(userId);
    res.json(items);
  });

  app.post(api.reports.generateMonthly.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const txs = await storage.getTransactions(userId);
    
    const month = new Date().toISOString().slice(0, 7); // YYYY-MM
    
    const income = txs.filter(t => t.transactionType === "income").reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);
    const expense = txs.filter(t => t.transactionType === "expense").reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0);

    const categories = txs.filter(t => t.transactionType === "expense").reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount.toString());
      return acc;
    }, {} as Record<string, number>);

    let biggestCat = Object.keys(categories).sort((a, b) => categories[b] - categories[a])[0] || "None";

    try {
      const aiResponse = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          { role: "system", content: "You are a financial analyst. Provide a 2-3 sentence narrative summary of this month's finances." },
          { role: "user", content: `Income: $${income}, Expense: $${expense}, Biggest Category: ${biggestCat} ($${categories[biggestCat]})` }
        ]
      });
      const aiSummary = aiResponse.choices[0].message.content || "Monthly review complete.";

      const report = await storage.createMonthlyReport({
        userId,
        month,
        totalIncome: income.toString(),
        totalExpense: expense.toString(),
        biggestCategory: biggestCat,
        aiSummary
      });

      res.json(report);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Failed to generate report" });
    }
  });

  return httpServer;
}
