package com.inventory.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderShippingAddress {

    @Column(name = "ship_full_name", length = 100)
    private String fullName;

    @Column(name = "ship_address_line1", length = 200)
    private String addressLine1;

    @Column(name = "ship_address_line2", length = 200)
    private String addressLine2;

    @Column(name = "ship_city", length = 100)
    private String city;

    @Column(name = "ship_state", length = 100)
    private String state;

    @Column(name = "ship_postal_code", length = 20)
    private String postalCode;

    @Column(name = "ship_country", length = 100)
    private String country;

    @Column(name = "ship_phone", length = 20)
    private String phone;

    public static OrderShippingAddress fromShippingAddress(ShippingAddress address) {
        OrderShippingAddress orderAddress = new OrderShippingAddress();
        orderAddress.setFullName(address.getFullName());
        orderAddress.setAddressLine1(address.getAddressLine1());
        orderAddress.setAddressLine2(address.getAddressLine2());
        orderAddress.setCity(address.getCity());
        orderAddress.setState(address.getState());
        orderAddress.setPostalCode(address.getPostalCode());
        orderAddress.setCountry(address.getCountry());
        orderAddress.setPhone(address.getPhone());
        return orderAddress;
    }
}
