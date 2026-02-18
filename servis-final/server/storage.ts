import { 
  type User, type InsertUser, users,
  type ServiceRecord, type InsertServiceRecord, serviceRecords,
  type StockItem, type InsertStockItem, stockItems
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Service Record operations
  getServiceRecords(): Promise<ServiceRecord[]>;
  getServiceRecord(id: string): Promise<ServiceRecord | undefined>;
  createServiceRecord(record: InsertServiceRecord): Promise<ServiceRecord>;
  updateServiceRecord(id: string, updates: Partial<ServiceRecord>): Promise<ServiceRecord | undefined>;
  deleteServiceRecord(id: string): Promise<boolean>;

  // Stock Item operations
  getStockItems(): Promise<StockItem[]>;
  getStockItem(id: string): Promise<StockItem | undefined>;
  createStockItem(item: InsertStockItem): Promise<StockItem>;
  updateStockItem(id: string, updates: Partial<StockItem>): Promise<StockItem | undefined>;
  deleteStockItem(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Service Record operations
  async getServiceRecords(): Promise<ServiceRecord[]> {
    return await db.select().from(serviceRecords);
  }

  async getServiceRecord(id: string): Promise<ServiceRecord | undefined> {
    const [record] = await db.select().from(serviceRecords).where(eq(serviceRecords.id, id));
    return record;
  }

  async createServiceRecord(record: InsertServiceRecord): Promise<ServiceRecord> {
    const [newRecord] = await db.insert(serviceRecords).values(record as any).returning();
    return newRecord;
  }

  async updateServiceRecord(id: string, updates: Partial<ServiceRecord>): Promise<ServiceRecord | undefined> {
    const [updatedRecord] = await db.update(serviceRecords).set({ ...updates, updatedAt: new Date() } as any).where(eq(serviceRecords.id, id)).returning();
    return updatedRecord;
  }

  async deleteServiceRecord(id: string): Promise<boolean> {
    const result = await db.delete(serviceRecords).where(eq(serviceRecords.id, id)).returning();
    return result.length > 0;
  }

  // Stock Item operations
  async getStockItems(): Promise<StockItem[]> {
    return await db.select().from(stockItems);
  }

  async getStockItem(id: string): Promise<StockItem | undefined> {
    const [item] = await db.select().from(stockItems).where(eq(stockItems.id, id));
    return item;
  }

  async createStockItem(item: InsertStockItem): Promise<StockItem> {
    const [newItem] = await db.insert(stockItems).values(item).returning();
    return newItem;
  }

  async updateStockItem(id: string, updates: Partial<StockItem>): Promise<StockItem | undefined> {
    const [updatedItem] = await db.update(stockItems).set({ ...updates, updatedAt: new Date() } as any).where(eq(stockItems.id, id)).returning();
    return updatedItem;
  }

  async deleteStockItem(id: string): Promise<boolean> {
    const result = await db.delete(stockItems).where(eq(stockItems.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
