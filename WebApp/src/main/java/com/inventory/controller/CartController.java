package com.inventory.controller;

import com.inventory.dto.AddToCartRequest;
import com.inventory.dto.CartDto;
import com.inventory.dto.UpdateCartItemRequest;
import com.inventory.model.User;
import com.inventory.repository.UserRepository;
import com.inventory.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<CartDto> getCart(@RequestHeader(value = "X-Session-Id", required = false) String sessionId) {
        User user = getCurrentUser();
        return ResponseEntity.ok(cartService.getCart(sessionId, user));
    }

    @PostMapping("/add")
    public ResponseEntity<CartDto> addToCart(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @Valid @RequestBody AddToCartRequest request) {
        User user = getCurrentUser();
        return ResponseEntity.ok(cartService.addToCart(sessionId, user, request.getProductId(), request.getQuantity()));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartDto> updateCartItem(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest request) {
        User user = getCurrentUser();
        return ResponseEntity.ok(cartService.updateCartItem(sessionId, user, itemId, request.getQuantity()));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartDto> removeCartItem(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId,
            @PathVariable Long itemId) {
        User user = getCurrentUser();
        return ResponseEntity.ok(cartService.removeCartItem(sessionId, user, itemId));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<CartDto> clearCart(@RequestHeader(value = "X-Session-Id", required = false) String sessionId) {
        User user = getCurrentUser();
        return ResponseEntity.ok(cartService.clearCart(sessionId, user));
    }

    @PostMapping("/merge")
    public ResponseEntity<CartDto> mergeCart(@RequestHeader(value = "X-Session-Id", required = false) String sessionId) {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(cartService.mergeGuestCart(sessionId, user));
    }

    @GetMapping("/count")
    public ResponseEntity<Map<String, Integer>> getCartCount(
            @RequestHeader(value = "X-Session-Id", required = false) String sessionId) {
        User user = getCurrentUser();
        int count = cartService.getCartItemCount(sessionId, user);
        return ResponseEntity.ok(Map.of("count", count));
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            return null;
        }
        String username = authentication.getName();
        return userRepository.findByUsername(username).orElse(null);
    }
}
