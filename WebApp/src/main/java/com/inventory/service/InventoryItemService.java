package com.inventory.service;

import com.inventory.model.InventoryItem;
import com.inventory.repository.InventoryItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class InventoryItemService {

    private final InventoryItemRepository repository;

    @Transactional(readOnly = true)
    public List<InventoryItem> getAllItems() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<InventoryItem> getItemById(Long id) {
        return repository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<InventoryItem> getItemBySku(String sku) {
        return repository.findBySku(sku);
    }

    @Transactional(readOnly = true)
    public List<InventoryItem> getItemsByCategory(String category) {
        return repository.findByCategory(category);
    }

    @Transactional(readOnly = true)
    public List<InventoryItem> getItemsBySupplier(String supplier) {
        return repository.findBySupplier(supplier);
    }

    @Transactional(readOnly = true)
    public List<InventoryItem> getItemsBelowReorderLevel() {
        return repository.findItemsBelowReorderLevel();
    }

    @Transactional(readOnly = true)
    public List<InventoryItem> getOutOfStockItems() {
        return repository.findOutOfStockItems();
    }

    @Transactional(readOnly = true)
    public List<InventoryItem> searchItemsByName(String name) {
        return repository.findByNameContainingIgnoreCase(name);
    }

    @Transactional
    public InventoryItem createItem(InventoryItem item) {
        return repository.save(item);
    }

    @Transactional
    public InventoryItem updateItem(Long id, InventoryItem updatedItem) {
        return repository.findById(id)
                .map(existingItem -> {
                    existingItem.setName(updatedItem.getName());
                    existingItem.setDescription(updatedItem.getDescription());
                    existingItem.setSku(updatedItem.getSku());
                    existingItem.setQuantity(updatedItem.getQuantity());
                    existingItem.setPrice(updatedItem.getPrice());
                    existingItem.setCategory(updatedItem.getCategory());
                    existingItem.setSupplier(updatedItem.getSupplier());
                    existingItem.setReorderLevel(updatedItem.getReorderLevel());
                    existingItem.setImageUrl(updatedItem.getImageUrl());
                    existingItem.setActiveForShop(updatedItem.getActiveForShop());
                    return repository.save(existingItem);
                })
                .orElseThrow(() -> new RuntimeException("Item not found with id: " + id));
    }

    @Transactional
    public InventoryItem updateQuantity(Long id, Integer quantity) {
        return repository.findById(id)
                .map(item -> {
                    item.setQuantity(quantity);
                    return repository.save(item);
                })
                .orElseThrow(() -> new RuntimeException("Item not found with id: " + id));
    }

    @Transactional
    public void deleteItem(Long id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Item not found with id: " + id);
        }
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public long getTotalItemCount() {
        return repository.count();
    }
}
