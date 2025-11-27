import { createContext, useContext, useState, useCallback } from 'react';
import * as api from '../services/api';

const InventoryContext = createContext();

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within InventoryProvider');
  }
  return context;
};

export const InventoryProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Clear messages after a delay
  const clearMessages = useCallback(() => {
    setTimeout(() => {
      setError(null);
      setSuccessMessage(null);
    }, 5000);
  }, []);

  // Fetch all items
  const fetchAllItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAllItems();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      // Use enhanced error message from axios interceptor
      setError(err.userMessage || err.response?.data?.message || 'Failed to fetch items');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch low stock items
  const fetchLowStockItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getLowStockItems();
      return data;
    } catch (err) {
      setError(err.userMessage || err.response?.data?.message || 'Failed to fetch low stock items');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch out of stock items
  const fetchOutOfStockItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getOutOfStockItems();
      return data;
    } catch (err) {
      setError(err.userMessage || err.response?.data?.message || 'Failed to fetch out of stock items');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get item by ID
  const fetchItemById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getItemById(id);
      return data;
    } catch (err) {
      setError(err.userMessage || err.response?.data?.message || 'Failed to fetch item');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Search items by name
  const searchItems = useCallback(async (searchTerm) => {
    if (!searchTerm.trim()) {
      await fetchAllItems();
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.searchItemsByName(searchTerm);
      setItems(data);
    } catch (err) {
      setError(err.userMessage || err.response?.data?.message || 'Failed to search items');
    } finally {
      setLoading(false);
    }
  }, [fetchAllItems]);

  // Filter by category
  const filterByCategory = useCallback(async (category) => {
    if (!category) {
      await fetchAllItems();
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.getItemsByCategory(category);
      setItems(data);
    } catch (err) {
      setError(err.userMessage || err.response?.data?.message || 'Failed to filter items');
    } finally {
      setLoading(false);
    }
  }, [fetchAllItems]);

  // Filter by supplier
  const filterBySupplier = useCallback(async (supplier) => {
    if (!supplier) {
      await fetchAllItems();
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await api.getItemsBySupplier(supplier);
      setItems(data);
    } catch (err) {
      setError(err.userMessage || err.response?.data?.message || 'Failed to filter items');
    } finally {
      setLoading(false);
    }
  }, [fetchAllItems]);

  // Create new item
  const createItem = useCallback(async (itemData) => {
    setLoading(true);
    setError(null);
    try {
      const newItem = await api.createItem(itemData);
      setItems((prev) => [...prev, newItem]);
      setSuccessMessage('Item created successfully');
      clearMessages();
      return newItem;
    } catch (err) {
      const errorMsg = err.userMessage || err.response?.data?.message || 'Failed to create item';
      setError(errorMsg);
      clearMessages();
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  // Update item
  const updateItem = useCallback(async (id, itemData) => {
    setLoading(true);
    setError(null);
    try {
      const updatedItem = await api.updateItem(id, itemData);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? updatedItem : item))
      );
      setSuccessMessage('Item updated successfully');
      clearMessages();
      return updatedItem;
    } catch (err) {
      const errorMsg = err.userMessage || err.response?.data?.message || 'Failed to update item';
      setError(errorMsg);
      clearMessages();
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  // Update item quantity
  const updateItemQuantity = useCallback(async (id, quantity) => {
    setLoading(true);
    setError(null);
    try {
      const updatedItem = await api.updateItemQuantity(id, quantity);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? updatedItem : item))
      );
      setSuccessMessage('Quantity updated successfully');
      clearMessages();
      return updatedItem;
    } catch (err) {
      const errorMsg = err.userMessage || err.response?.data?.message || 'Failed to update quantity';
      setError(errorMsg);
      clearMessages();
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  // Delete item
  const deleteItem = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      await api.deleteItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setSuccessMessage('Item deleted successfully');
      clearMessages();
    } catch (err) {
      const errorMsg = err.userMessage || err.response?.data?.message || 'Failed to delete item';
      setError(errorMsg);
      clearMessages();
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [clearMessages]);

  // Get total count
  const getTotalCount = useCallback(async () => {
    try {
      const data = await api.getTotalItemCount();
      return data.totalItems || 0;
    } catch (err) {
      setError(err.userMessage || err.response?.data?.message || 'Failed to get count');
      return 0;
    }
  }, []);

  const value = {
    items,
    loading,
    error,
    successMessage,
    fetchAllItems,
    fetchLowStockItems,
    fetchOutOfStockItems,
    fetchItemById,
    searchItems,
    filterByCategory,
    filterBySupplier,
    createItem,
    updateItem,
    updateItemQuantity,
    deleteItem,
    getTotalCount,
    setError,
    setSuccessMessage,
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};
