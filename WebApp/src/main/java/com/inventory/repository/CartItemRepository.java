package com.inventory.repository;

import com.inventory.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    Optional<CartItem> findByCartIdAndInventoryItemId(Long cartId, Long inventoryItemId);

    void deleteByCartId(Long cartId);
}
