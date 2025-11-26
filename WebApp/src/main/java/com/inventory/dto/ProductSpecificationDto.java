package com.inventory.dto;

import com.inventory.model.ProductSpecification;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductSpecificationDto {

    private Long id;
    private String key;
    private String value;
    private Integer displayOrder;

    public static ProductSpecificationDto fromEntity(ProductSpecification spec) {
        ProductSpecificationDto dto = new ProductSpecificationDto();
        dto.setId(spec.getId());
        dto.setKey(spec.getKey());
        dto.setValue(spec.getValue());
        dto.setDisplayOrder(spec.getDisplayOrder());
        return dto;
    }
}
