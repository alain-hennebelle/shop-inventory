package com.inventory.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "product_specifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductSpecification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inventory_item_id", nullable = false)
    @JsonIgnore
    private InventoryItem inventoryItem;

    @NotBlank(message = "Specification key is required")
    @Column(name = "spec_key", nullable = false, length = 100)
    private String key;

    @NotBlank(message = "Specification value is required")
    @Column(name = "spec_value", nullable = false, length = 500)
    private String value;

    @Column(name = "display_order")
    private Integer displayOrder = 0;
}
