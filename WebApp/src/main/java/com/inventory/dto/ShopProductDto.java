package com.inventory.dto;

import com.inventory.model.InventoryItem;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShopProductDto {

    private Long id;
    private String name;
    private String description;
    private String sku;
    private BigDecimal price;
    private String imageUrl;
    private String category;
    private String supplier;
    private boolean inStock;
    private Integer quantity;
    private List<ProductSpecificationDto> specifications;

    public static ShopProductDto fromEntity(InventoryItem item) {
        ShopProductDto dto = new ShopProductDto();
        dto.setId(item.getId());
        dto.setName(item.getName());
        dto.setDescription(item.getDescription());
        dto.setSku(item.getSku());
        dto.setPrice(item.getPrice());
        dto.setImageUrl(item.getImageUrl());
        dto.setCategory(item.getCategory());
        dto.setSupplier(item.getSupplier());
        dto.setInStock(item.getQuantity() > 0);
        dto.setQuantity(item.getQuantity());

        if (item.getSpecifications() != null) {
            dto.setSpecifications(item.getSpecifications().stream()
                    .map(ProductSpecificationDto::fromEntity)
                    .collect(Collectors.toList()));
        }

        return dto;
    }
}
