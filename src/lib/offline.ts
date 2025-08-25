import { openDB } from 'idb';

export interface OfflineAction {
  id: string;
  type: 'CREATE_PAYMENT' | 'UPDATE_PAYMENT' | 'DELETE_PAYMENT';
  data: any;
  timestamp: number;
  retries: number;
}

export interface OfflineData {
  payments: any[];
  lastSyncTimestamp: number;
}

const DB_NAME = 'PaymentAppOfflineDB';
const DB_VERSION = 1;
const OFFLINE_STORE = 'offline';
const DATA_STORE = 'data';

export class OfflineManager {
  private db: any = null;

  async init() {
    this.db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Store para acciones pendientes
        if (!db.objectStoreNames.contains(OFFLINE_STORE)) {
          const offlineStore = db.createObjectStore(OFFLINE_STORE, {
            keyPath: 'id'
          });
          offlineStore.createIndex('timestamp', 'timestamp');
        }

        // Store para datos cacheados
        if (!db.objectStoreNames.contains(DATA_STORE)) {
          const dataStore = db.createObjectStore(DATA_STORE, {
            keyPath: 'key'
          });
        }
      },
    });
  }

  // Gestión de acciones offline
  async addOfflineAction(action: Omit<OfflineAction, 'id' | 'timestamp' | 'retries'>) {
    if (!this.db) await this.init();

    const offlineAction: OfflineAction = {
      ...action,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      retries: 0
    };

    await this.db.add(OFFLINE_STORE, offlineAction);
    return offlineAction;
  }

  async getOfflineActions(): Promise<OfflineAction[]> {
    if (!this.db) await this.init();
    return await this.db.getAll(OFFLINE_STORE);
  }

  async removeOfflineAction(id: string) {
    if (!this.db) await this.init();
    await this.db.delete(OFFLINE_STORE, id);
  }

  async updateOfflineActionRetries(id: string, retries: number) {
    if (!this.db) await this.init();
    const action = await this.db.get(OFFLINE_STORE, id);
    if (action) {
      action.retries = retries;
      await this.db.put(OFFLINE_STORE, action);
    }
  }

  // Gestión de datos cacheados
  async cacheData(key: string, data: any) {
    if (!this.db) await this.init();
    await this.db.put(DATA_STORE, {
      key,
      data,
      timestamp: Date.now()
    });
  }

  async getCachedData(key: string) {
    if (!this.db) await this.init();
    const cached = await this.db.get(DATA_STORE, key);
    return cached ? cached.data : null;
  }

  async clearCache() {
    if (!this.db) await this.init();
    await this.db.clear(DATA_STORE);
  }

  // Sincronización
  async sync() {
    if (!navigator.onLine) {
      console.log('Offline - sync postponed');
      return;
    }

    const actions = await this.getOfflineActions();
    
    for (const action of actions) {
      try {
        await this.executeAction(action);
        await this.removeOfflineAction(action.id);
      } catch (error) {
        console.error('Error syncing action:', error);
        
        // Incrementar reintentos
        const newRetries = action.retries + 1;
        if (newRetries < 3) {
          await this.updateOfflineActionRetries(action.id, newRetries);
        } else {
          // Eliminar después de 3 intentos fallidos
          await this.removeOfflineAction(action.id);
          console.error('Action removed after 3 failed attempts:', action);
        }
      }
    }
  }

  private async executeAction(action: OfflineAction) {
    switch (action.type) {
      case 'CREATE_PAYMENT':
        return await this.createPayment(action.data);
      case 'UPDATE_PAYMENT':
        return await this.updatePayment(action.data);
      case 'DELETE_PAYMENT':
        return await this.deletePayment(action.data);
      default:
        throw new Error(`Unknown action type: ${action.type}`);
    }
  }

  private async createPayment(data: any) {
    const response = await fetch('/api/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  private async updatePayment(data: any) {
    const response = await fetch(`/api/payments/${data.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  private async deletePayment(data: any) {
    const response = await fetch(`/api/payments/${data.id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }
}

export const offlineManager = new OfflineManager();