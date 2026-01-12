// IndexedDB wrapper for offline data storage
const DB_NAME = 'storeflow-offline';
const DB_VERSION = 1;

interface OfflineStore {
  key: string;
  data: unknown;
  timestamp: number;
  expiresAt: number;
}

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      // Create stores for different data types
      if (!db.objectStoreNames.contains('dashboard')) {
        db.createObjectStore('dashboard', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('products')) {
        db.createObjectStore('products', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('orders')) {
        db.createObjectStore('orders', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    };
  });
};

export const saveOfflineData = async (
  storeName: 'dashboard' | 'products' | 'orders' | 'settings',
  key: string,
  data: unknown,
  ttlMinutes: number = 60
): Promise<void> => {
  try {
    const db = await openDB();
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    
    const item: OfflineStore = {
      key,
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttlMinutes * 60 * 1000,
    };
    
    store.put(item);
    
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    console.warn('Failed to save offline data:', error);
  }
};

export const getOfflineData = async <T>(
  storeName: 'dashboard' | 'products' | 'orders' | 'settings',
  key: string
): Promise<T | null> => {
  try {
    const db = await openDB();
    const transaction = db.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.get(key);
      
      request.onsuccess = () => {
        const result = request.result as OfflineStore | undefined;
        
        if (!result) {
          resolve(null);
          return;
        }
        
        // Check if expired
        if (result.expiresAt < Date.now()) {
          // Delete expired data
          const deleteTransaction = db.transaction(storeName, 'readwrite');
          deleteTransaction.objectStore(storeName).delete(key);
          resolve(null);
          return;
        }
        
        resolve(result.data as T);
      };
      
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.warn('Failed to get offline data:', error);
    return null;
  }
};

export const clearOfflineData = async (
  storeName?: 'dashboard' | 'products' | 'orders' | 'settings'
): Promise<void> => {
  try {
    const db = await openDB();
    
    if (storeName) {
      const transaction = db.transaction(storeName, 'readwrite');
      transaction.objectStore(storeName).clear();
    } else {
      // Clear all stores
      const stores: Array<'dashboard' | 'products' | 'orders' | 'settings'> = [
        'dashboard',
        'products',
        'orders',
        'settings',
      ];
      
      for (const store of stores) {
        const transaction = db.transaction(store, 'readwrite');
        transaction.objectStore(store).clear();
      }
    }
  } catch (error) {
    console.warn('Failed to clear offline data:', error);
  }
};

// Hook for using offline-first data fetching
export const useOfflineFirst = async <T>(
  storeName: 'dashboard' | 'products' | 'orders' | 'settings',
  key: string,
  fetchFn: () => Promise<T>,
  ttlMinutes: number = 60
): Promise<T | null> => {
  // Try to get fresh data from network
  if (navigator.onLine) {
    try {
      const freshData = await fetchFn();
      // Cache the fresh data
      await saveOfflineData(storeName, key, freshData, ttlMinutes);
      return freshData;
    } catch (error) {
      console.warn('Network fetch failed, falling back to cache:', error);
    }
  }
  
  // Fall back to cached data
  return getOfflineData<T>(storeName, key);
};
