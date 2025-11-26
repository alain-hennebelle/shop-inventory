package com.inventory.dto;

import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutRequest {

    private Long shippingAddressId;

    @Valid
    private ShippingAddressDto newAddress;

    private String notes;

    private String sessionId;
}
