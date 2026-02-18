import { ServiceRecord, StockItem, ServiceStatus, StatusChange } from './types';

const AUTH_KEY = 'teknoservis_auth';
const DEMO_PASSWORD = 'admin123';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ─── Auth (hâlâ localStorage) ────────────────────────────────────────────────
export function checkAuth(): boolean {
  return localStorage.getItem(AUTH_KEY) === 'true';
}

export function login(password: string): boolean {
  if (password === DEMO_PASSWORD) {
    localStorage.setItem(AUTH_KEY, 'true');
    return true;
  }
  return false;
}

export function logout(): void {
  localStorage.removeItem(AUTH_KEY);
}

// ─── Yardımcı ────────────────────────────────────────────────────────────────
export function getLowStockItems(items: StockItem[]): StockItem[] {
  return items.filter(item => item.quantity <= item.criticalLevel);
}

// ─── Servis Kayıtları API ────────────────────────────────────────────────────
export async function fetchServiceRecords(): Promise<ServiceRecord[]> {
  const res = await fetch('/api/service-records');
  if (!res.ok) throw new Error('Kayıtlar alınamadı');
  return res.json();
}

export async function fetchServiceRecord(id: string): Promise<ServiceRecord | null> {
  const res = await fetch(`/api/service-records/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Kayıt alınamadı');
  return res.json();
}

export async function createServiceRecord(
  data: Omit<ServiceRecord, 'id' | 'statusHistory' | 'createdAt' | 'updatedAt'>
): Promise<ServiceRecord> {
  const now = new Date().toISOString();
  const payload = {
    ...data,
    statusHistory: [{ id: generateId(), status: data.status, timestamp: now }],
  };
  const res = await fetch('/api/service-records', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Kayıt oluşturulamadı');
  return res.json();
}

export async function updateServiceRecord(
  id: string,
  updates: Partial<ServiceRecord>
): Promise<ServiceRecord> {
  const res = await fetch(`/api/service-records/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...updates, updatedAt: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error('Kayıt güncellenemedi');
  return res.json();
}

export async function updateServiceStatus(
  id: string,
  status: ServiceStatus,
  note?: string
): Promise<ServiceRecord> {
  const current = await fetchServiceRecord(id);
  if (!current) throw new Error('Kayıt bulunamadı');
  const now = new Date().toISOString();
  const newChange: StatusChange = { id: generateId(), status, timestamp: now, note };
  const statusHistory = [...(current.statusHistory || []), newChange];
  return updateServiceRecord(id, { status, statusHistory });
}

export async function addNoteToRecord(id: string, note: string): Promise<ServiceRecord> {
  const current = await fetchServiceRecord(id);
  if (!current) throw new Error('Kayıt bulunamadı');
  const notes = [...(current.notes || []), note];
  return updateServiceRecord(id, { notes });
}

export async function deleteServiceRecordApi(id: string): Promise<void> {
  const res = await fetch(`/api/service-records/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Kayıt silinemedi');
}

// ─── Stok API ────────────────────────────────────────────────────────────────
export async function fetchStockItems(): Promise<StockItem[]> {
  const res = await fetch('/api/stock-items');
  if (!res.ok) throw new Error('Stok alınamadı');
  return res.json();
}

export async function createStockItem(
  data: Omit<StockItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<StockItem> {
  const res = await fetch('/api/stock-items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Stok eklenemedi');
  return res.json();
}

export async function updateStockItemApi(
  id: string,
  updates: Partial<StockItem>
): Promise<StockItem> {
  const res = await fetch(`/api/stock-items/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error('Stok güncellenemedi');
  return res.json();
}

export async function deleteStockItemApi(id: string): Promise<void> {
  const res = await fetch(`/api/stock-items/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Stok silinemedi');
}

// ─── Yedek / Geri Yükle ─────────────────────────────────────────────────────
export async function exportData(): Promise<string> {
  const [serviceRecords, stockItems] = await Promise.all([
    fetchServiceRecords(),
    fetchStockItems(),
  ]);
  return JSON.stringify({ serviceRecords, stockItems, lastUpdated: new Date().toISOString() }, null, 2);
}

export async function importData(json: string): Promise<boolean> {
  try {
    const data = JSON.parse(json);
    if (!data.serviceRecords || !data.stockItems) return false;

    await Promise.all(
      data.serviceRecords.map((r: ServiceRecord) =>
        fetch('/api/service-records', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(r),
        })
      )
    );
    await Promise.all(
      data.stockItems.map((s: StockItem) =>
        fetch('/api/stock-items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(s),
        })
      )
    );
    return true;
  } catch {
    return false;
  }
}
