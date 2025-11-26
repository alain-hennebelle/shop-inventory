package com.inventory.dto;

import com.inventory.model.Cart;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartDto {

    private Long id;
    private List<CartItemDto> items;
    private Integer itemCount;
    private BigDecimal subtotal;

    public static CartDto fromEntity(Cart cart) {
        CartDto dto = new CartDto();
        dto.setId(cart.getId());

        List<CartItemDto> itemDtos = cart.getItems().stream()
                .map(CartItemDto::fromEntity)
                .collect(Collectors.toList());
        dto.setItems(itemDtos);

        dto.setItemCount(cart.getItems().stream()
                .mapToInt(item -> item.getQuantity())
                .sum());

        dto.setSubtotal(cart.getItems().stream()
                .map(item -> item.getLineTotal())
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        return dto;
    }

    public static CartDto empty() {
        CartDto dto = new CartDto();
        dto.setItems(List.of());
        dto.setItemCount(0);
        dto.setSubtotal(BigDecimal.ZERO);
        return dto;
    }
}
