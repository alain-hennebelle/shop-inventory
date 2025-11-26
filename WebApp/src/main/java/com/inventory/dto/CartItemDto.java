package com.inventory.dto;

import com.inventory.model.CartItem;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartItemDto {

    private Long id;
    private Long productId;
    private String productName;
    private String productSku;
    private String productImageUrl;
    private Integer quantity;
    private BigDecimal price;
    private BigDecimal lineTotal;
    private Integer availableStock;

    public static CartItemDto fromEntity(CartItem item) {
        CartItemDto dto = new CartItemDto();
        dto.setId(item.getId());
        dto.setProductId(item.getInventoryItem().getId());
        dto.setProductName(item.getInventoryItem().getName());
        dto.setProductSku(item.getInventoryItem().getSku());
        dto.setProductImageUrl(item.getInventoryItem().getImageUrl());
        dto.setQuantity(item.getQuantity());
        dto.setPrice(item.getPriceAtAddition());
        dto.setLineTotal(item.getLineTotal());
        dto.setAvailableStock(item.getInventoryItem().getQuantity());
        return dto;
    }
}
