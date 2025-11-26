package com.inventory.dto;

import com.inventory.model.Order;
import com.inventory.model.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderSummaryDto {

    private Long id;
    private String orderNumber;
    private OrderStatus status;
    private BigDecimal totalAmount;
    private Integer itemCount;
    private LocalDateTime createdAt;

    public static OrderSummaryDto fromEntity(Order order) {
        OrderSummaryDto dto = new OrderSummaryDto();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setStatus(order.getStatus());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setItemCount(order.getItems().stream()
                .mapToInt(item -> item.getQuantity())
                .sum());
        dto.setCreatedAt(order.getCreatedAt());
        return dto;
    }
}
