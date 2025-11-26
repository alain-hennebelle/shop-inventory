package com.inventory.repository;

import com.inventory.model.ProductSpecification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductSpecificationRepository extends JpaRepository<ProductSpecification, Long> {

    List<ProductSpecification> findByInventoryItemIdOrderByDisplayOrderAsc(Long inventoryItemId);

    void deleteByInventoryItemId(Long inventoryItemId);
}
