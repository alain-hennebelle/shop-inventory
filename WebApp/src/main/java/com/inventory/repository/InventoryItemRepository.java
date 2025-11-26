package com.inventory.repository;

import com.inventory.model.InventoryItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InventoryItemRepository extends JpaRepository<InventoryItem, Long> {

    Optional<InventoryItem> findBySku(String sku);

    List<InventoryItem> findByCategory(String category);

    List<InventoryItem> findBySupplier(String supplier);

    @Query("SELECT i FROM InventoryItem i WHERE i.quantity <= i.reorderLevel")
    List<InventoryItem> findItemsBelowReorderLevel();

    @Query("SELECT i FROM InventoryItem i WHERE i.quantity = 0")
    List<InventoryItem> findOutOfStockItems();

    List<InventoryItem> findByNameContainingIgnoreCase(String name);

    // Shop-related queries
    Page<InventoryItem> findByActiveForShopTrue(Pageable pageable);

    Page<InventoryItem> findByActiveForShopTrueAndCategoryIgnoreCase(String category, Pageable pageable);

    @Query("SELECT i FROM InventoryItem i WHERE i.activeForShop = true AND " +
           "(LOWER(i.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(i.description) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<InventoryItem> searchActiveProducts(@Param("query") String query, Pageable pageable);

    @Query("SELECT DISTINCT i.category FROM InventoryItem i WHERE i.activeForShop = true AND i.category IS NOT NULL ORDER BY i.category")
    List<String> findDistinctCategoriesForShop();

    @Query("SELECT i FROM InventoryItem i LEFT JOIN FETCH i.specifications WHERE i.id = :id AND i.activeForShop = true")
    Optional<InventoryItem> findByIdWithSpecificationsForShop(@Param("id") Long id);

    @Query("SELECT i FROM InventoryItem i LEFT JOIN FETCH i.specifications WHERE i.id = :id")
    Optional<InventoryItem> findByIdWithSpecifications(@Param("id") Long id);
}
