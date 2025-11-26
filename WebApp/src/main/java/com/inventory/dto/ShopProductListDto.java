package com.inventory.dto;

import com.inventory.model.InventoryItem;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShopProductListDto {

    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private String imageUrl;
    private String category;
    private boolean inStock;
    private Integer quantity;

    public static ShopProductListDto fromEntity(InventoryItem item) {
        ShopProductListDto dto = new ShopProductListDto();
        dto.setId(item.getId());
        dto.setName(item.getName());
        dto.setDescription(item.getDescription());
        dto.setPrice(item.getPrice());
        dto.setImageUrl(item.getImageUrl());
        dto.setCategory(item.getCategory());
        dto.setInStock(item.getQuantity() > 0);
        dto.setQuantity(item.getQuantity());
        return dto;
    }
}
