package com.inventory.service;

import com.inventory.dto.CheckoutRequest;
import com.inventory.dto.OrderDto;
import com.inventory.dto.OrderSummaryDto;
import com.inventory.dto.ShippingAddressDto;
import com.inventory.model.*;
import com.inventory.repository.CartRepository;
import com.inventory.repository.InventoryItemRepository;
import com.inventory.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final ShippingAddressService shippingAddressService;
    private final CartService cartService;
    private final EmailService emailService;

    @Transactional
    public OrderDto createOrder(User user, CheckoutRequest request) {
        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        if (cart.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        for (CartItem cartItem : cart.getItems()) {
            InventoryItem product = cartItem.getInventoryItem();
            if (product.getQuantity() < cartItem.getQuantity()) {
                throw new RuntimeException("Insufficient stock for " + product.getName() +
                        ". Available: " + product.getQuantity());
            }
        }

        OrderShippingAddress shippingAddress = resolveShippingAddress(user, request);

        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUser(user);
        order.setShippingAddress(shippingAddress);
        order.setNotes(request.getNotes());
        order.setStatus(OrderStatus.PENDING);

        for (CartItem cartItem : cart.getItems()) {
            OrderItem orderItem = OrderItem.fromCartItem(cartItem);
            order.addItem(orderItem);

            InventoryItem product = cartItem.getInventoryItem();
            product.setQuantity(product.getQuantity() - cartItem.getQuantity());
            inventoryItemRepository.save(product);
        }

        order.calculateTotals();
        Order savedOrder = orderRepository.save(order);

        cart.getItems().clear();
        cartRepository.save(cart);

        try {
            emailService.sendOrderConfirmationEmail(user.getEmail(), savedOrder);
        } catch (Exception e) {
            // Log error but don't fail the order
        }

        return OrderDto.fromEntity(savedOrder);
    }

    @Transactional(readOnly = true)
    public List<OrderSummaryDto> getUserOrders(User user) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(OrderSummaryDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<OrderSummaryDto> getUserOrdersPaginated(User user, Pageable pageable) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId(), pageable)
                .map(OrderSummaryDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Optional<OrderDto> getOrderById(Long id, User user) {
        return orderRepository.findByIdAndUserId(id, user.getId())
                .map(OrderDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Optional<OrderDto> getOrderByNumber(String orderNumber, User user) {
        return orderRepository.findByOrderNumberAndUserId(orderNumber, user.getId())
                .map(OrderDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<OrderSummaryDto> getAllOrders(Pageable pageable) {
        return orderRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(OrderSummaryDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<OrderSummaryDto> getOrdersByStatus(OrderStatus status, Pageable pageable) {
        return orderRepository.findByStatusOrderByCreatedAtDesc(status, pageable)
                .map(OrderSummaryDto::fromEntity);
    }

    @Transactional
    public OrderDto updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        order.setStatus(status);
        return OrderDto.fromEntity(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public Optional<OrderDto> getOrderByIdAdmin(Long id) {
        return orderRepository.findByIdWithItems(id)
                .map(OrderDto::fromEntity);
    }

    private OrderShippingAddress resolveShippingAddress(User user, CheckoutRequest request) {
        if (request.getShippingAddressId() != null) {
            ShippingAddress address = shippingAddressService.getAddressEntityById(request.getShippingAddressId(), user)
                    .orElseThrow(() -> new RuntimeException("Shipping address not found"));
            return OrderShippingAddress.fromShippingAddress(address);
        } else if (request.getNewAddress() != null) {
            ShippingAddressDto newAddressDto = request.getNewAddress();
            ShippingAddress newAddress = newAddressDto.toEntity();
            newAddress.setUser(user);

            OrderShippingAddress orderAddress = new OrderShippingAddress();
            orderAddress.setFullName(newAddress.getFullName());
            orderAddress.setAddressLine1(newAddress.getAddressLine1());
            orderAddress.setAddressLine2(newAddress.getAddressLine2());
            orderAddress.setCity(newAddress.getCity());
            orderAddress.setState(newAddress.getState());
            orderAddress.setPostalCode(newAddress.getPostalCode());
            orderAddress.setCountry(newAddress.getCountry());
            orderAddress.setPhone(newAddress.getPhone());
            return orderAddress;
        }
        throw new RuntimeException("Shipping address is required");
    }

    private String generateOrderNumber() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String random = String.format("%04d", new Random().nextInt(10000));
        return "ORD-" + timestamp + "-" + random;
    }
}
