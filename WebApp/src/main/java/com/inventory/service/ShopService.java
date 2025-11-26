package com.inventory.service;

import com.inventory.dto.ShopProductDto;
import com.inventory.dto.ShopProductListDto;
import com.inventory.model.InventoryItem;
import com.inventory.repository.InventoryItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ShopService {

    private final InventoryItemRepository inventoryItemRepository;

    @Transactional(readOnly = true)
    public Page<ShopProductListDto> getActiveProducts(Pageable pageable) {
        return inventoryItemRepository.findByActiveForShopTrue(pageable)
                .map(ShopProductListDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<ShopProductListDto> getProductsByCategory(String category, Pageable pageable) {
        return inventoryItemRepository.findByActiveForShopTrueAndCategoryIgnoreCase(category, pageable)
                .map(ShopProductListDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<ShopProductListDto> searchProducts(String query, Pageable pageable) {
        return inventoryItemRepository.searchActiveProducts(query, pageable)
                .map(ShopProductListDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Optional<ShopProductDto> getProductById(Long id) {
        return inventoryItemRepository.findByIdWithSpecificationsForShop(id)
                .map(ShopProductDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public List<String> getCategories() {
        return inventoryItemRepository.findDistinctCategoriesForShop();
    }

    @Transactional(readOnly = true)
    public boolean isProductAvailable(Long productId, int quantity) {
        return inventoryItemRepository.findById(productId)
                .map(item -> item.getActiveForShop() && item.getQuantity() >= quantity)
                .orElse(false);
    }

    @Transactional(readOnly = true)
    public Optional<InventoryItem> getInventoryItem(Long id) {
        return inventoryItemRepository.findById(id);
    }
}
