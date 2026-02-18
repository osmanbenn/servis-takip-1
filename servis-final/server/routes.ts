import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertServiceRecordSchema, insertStockItemSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Service Records
  app.get("/api/service-records", async (_req, res) => {
    const records = await storage.getServiceRecords();
    res.json(records);
  });

  app.get("/api/service-records/:id", async (req, res) => {
    const record = await storage.getServiceRecord(req.params.id);
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json(record);
  });

  app.post("/api/service-records", async (req, res) => {
    const parsed = insertServiceRecordSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid data" });
    const record = await storage.createServiceRecord(parsed.data);
    res.status(201).json(record);
  });

  app.patch("/api/service-records/:id", async (req, res) => {
    const record = await storage.updateServiceRecord(req.params.id, req.body);
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json(record);
  });

  app.delete("/api/service-records/:id", async (req, res) => {
    const success = await storage.deleteServiceRecord(req.params.id);
    if (!success) return res.status(404).json({ message: "Record not found" });
    res.status(204).send();
  });

  // Stock Items
  app.get("/api/stock-items", async (_req, res) => {
    const items = await storage.getStockItems();
    res.json(items);
  });

  app.post("/api/stock-items", async (req, res) => {
    const parsed = insertStockItemSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid data" });
    const item = await storage.createStockItem(parsed.data);
    res.status(201).json(item);
  });

  app.patch("/api/stock-items/:id", async (req, res) => {
    const item = await storage.updateStockItem(req.params.id, req.body);
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  });

  app.delete("/api/stock-items/:id", async (req, res) => {
    const success = await storage.deleteStockItem(req.params.id);
    if (!success) return res.status(404).json({ message: "Item not found" });
    res.status(204).send();
  });

  return httpServer;
}
