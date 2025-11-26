package com.inventory.dto;

import com.inventory.model.ShippingAddress;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShippingAddressDto {

    private Long id;

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Address line 1 is required")
    private String addressLine1;

    private String addressLine2;

    @NotBlank(message = "City is required")
    private String city;

    @NotBlank(message = "State is required")
    private String state;

    @NotBlank(message = "Postal code is required")
    private String postalCode;

    @NotBlank(message = "Country is required")
    private String country;

    private String phone;

    private Boolean isDefault;

    public static ShippingAddressDto fromEntity(ShippingAddress address) {
        ShippingAddressDto dto = new ShippingAddressDto();
        dto.setId(address.getId());
        dto.setFullName(address.getFullName());
        dto.setAddressLine1(address.getAddressLine1());
        dto.setAddressLine2(address.getAddressLine2());
        dto.setCity(address.getCity());
        dto.setState(address.getState());
        dto.setPostalCode(address.getPostalCode());
        dto.setCountry(address.getCountry());
        dto.setPhone(address.getPhone());
        dto.setIsDefault(address.getIsDefault());
        return dto;
    }

    public ShippingAddress toEntity() {
        ShippingAddress address = new ShippingAddress();
        address.setFullName(this.fullName);
        address.setAddressLine1(this.addressLine1);
        address.setAddressLine2(this.addressLine2);
        address.setCity(this.city);
        address.setState(this.state);
        address.setPostalCode(this.postalCode);
        address.setCountry(this.country);
        address.setPhone(this.phone);
        address.setIsDefault(this.isDefault != null ? this.isDefault : false);
        return address;
    }
}
