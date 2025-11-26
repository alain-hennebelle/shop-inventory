package com.inventory.service;

import com.inventory.dto.CartDto;
import com.inventory.model.Cart;
import com.inventory.model.CartItem;
import com.inventory.model.InventoryItem;
import com.inventory.model.User;
import com.inventory.repository.CartItemRepository;
import com.inventory.repository.CartRepository;
import com.inventory.repository.InventoryItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final InventoryItemRepository inventoryItemRepository;

    @Transactional(readOnly = true)
    public CartDto getCart(String sessionId, User user) {
        Optional<Cart> cart = getOrCreateCartOptional(sessionId, user);
        return cart.map(CartDto::fromEntity).orElse(CartDto.empty());
    }

    @Transactional
    public CartDto addToCart(String sessionId, User user, Long productId, int quantity) {
        InventoryItem product = inventoryItemRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (!product.getActiveForShop()) {
            throw new RuntimeException("Product is not available for purchase");
        }

        if (product.getQuantity() < quantity) {
            throw new RuntimeException("Insufficient stock. Available: " + product.getQuantity());
        }

        Cart cart = getOrCreateCart(sessionId, user);

        Optional<CartItem> existingItem = cartItemRepository.findByCartIdAndInventoryItemId(cart.getId(), productId);

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            int newQuantity = item.getQuantity() + quantity;
            if (product.getQuantity() < newQuantity) {
                throw new RuntimeException("Insufficient stock. Available: " + product.getQuantity());
            }
            item.setQuantity(newQuantity);
            cartItemRepository.save(item);
        } else {
            CartItem newItem = new CartItem();
            newItem.setInventoryItem(product);
            newItem.setQuantity(quantity);
            newItem.setPriceAtAddition(product.getPrice());
            cart.addItem(newItem);
            cartRepository.save(cart);
        }

        return CartDto.fromEntity(cart);
    }

    @Transactional
    public CartDto updateCartItem(String sessionId, User user, Long itemId, int quantity) {
        Cart cart = findCart(sessionId, user)
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new RuntimeException("Cart item does not belong to this cart");
        }

        if (item.getInventoryItem().getQuantity() < quantity) {
            throw new RuntimeException("Insufficient stock. Available: " + item.getInventoryItem().getQuantity());
        }

        item.setQuantity(quantity);
        cartItemRepository.save(item);

        return CartDto.fromEntity(cartRepository.findById(cart.getId()).orElse(cart));
    }

    @Transactional
    public CartDto removeCartItem(String sessionId, User user, Long itemId) {
        Cart cart = findCart(sessionId, user)
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new RuntimeException("Cart item does not belong to this cart");
        }

        cart.removeItem(item);
        cartRepository.save(cart);

        return CartDto.fromEntity(cart);
    }

    @Transactional
    public CartDto clearCart(String sessionId, User user) {
        Optional<Cart> cartOpt = findCart(sessionId, user);
        if (cartOpt.isPresent()) {
            Cart cart = cartOpt.get();
            cart.getItems().clear();
            cartRepository.save(cart);
            return CartDto.fromEntity(cart);
        }
        return CartDto.empty();
    }

    @Transactional
    public CartDto mergeGuestCart(String sessionId, User user) {
        if (user == null || sessionId == null) {
            return getCart(sessionId, user);
        }

        Optional<Cart> guestCartOpt = cartRepository.findBySessionId(sessionId);
        if (guestCartOpt.isEmpty()) {
            return getCart(null, user);
        }

        Cart guestCart = guestCartOpt.get();
        Cart userCart = getOrCreateCart(null, user);

        for (CartItem guestItem : guestCart.getItems()) {
            Optional<CartItem> existingItem = cartItemRepository.findByCartIdAndInventoryItemId(
                    userCart.getId(), guestItem.getInventoryItem().getId());

            if (existingItem.isPresent()) {
                CartItem item = existingItem.get();
                int newQuantity = Math.min(
                        item.getQuantity() + guestItem.getQuantity(),
                        guestItem.getInventoryItem().getQuantity()
                );
                item.setQuantity(newQuantity);
                cartItemRepository.save(item);
            } else {
                CartItem newItem = new CartItem();
                newItem.setInventoryItem(guestItem.getInventoryItem());
                newItem.setQuantity(Math.min(guestItem.getQuantity(), guestItem.getInventoryItem().getQuantity()));
                newItem.setPriceAtAddition(guestItem.getInventoryItem().getPrice());
                userCart.addItem(newItem);
            }
        }

        cartRepository.save(userCart);
        cartRepository.delete(guestCart);

        return CartDto.fromEntity(userCart);
    }

    @Transactional(readOnly = true)
    public int getCartItemCount(String sessionId, User user) {
        return findCart(sessionId, user)
                .map(cart -> cart.getItems().stream()
                        .mapToInt(CartItem::getQuantity)
                        .sum())
                .orElse(0);
    }

    @Transactional(readOnly = true)
    public Optional<Cart> findCart(String sessionId, User user) {
        if (user != null) {
            return cartRepository.findByUser(user);
        } else if (sessionId != null) {
            return cartRepository.findBySessionId(sessionId);
        }
        return Optional.empty();
    }

    private Optional<Cart> getOrCreateCartOptional(String sessionId, User user) {
        return findCart(sessionId, user);
    }

    private Cart getOrCreateCart(String sessionId, User user) {
        if (user != null) {
            return cartRepository.findByUser(user)
                    .orElseGet(() -> {
                        Cart cart = new Cart();
                        cart.setUser(user);
                        return cartRepository.save(cart);
                    });
        } else if (sessionId != null) {
            return cartRepository.findBySessionId(sessionId)
                    .orElseGet(() -> {
                        Cart cart = new Cart();
                        cart.setSessionId(sessionId);
                        return cartRepository.save(cart);
                    });
        }
        throw new RuntimeException("Either sessionId or user must be provided");
    }
}
