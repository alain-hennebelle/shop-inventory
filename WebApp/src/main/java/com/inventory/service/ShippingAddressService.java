package com.inventory.service;

import com.inventory.dto.ShippingAddressDto;
import com.inventory.model.ShippingAddress;
import com.inventory.model.User;
import com.inventory.repository.ShippingAddressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ShippingAddressService {

    private final ShippingAddressRepository addressRepository;

    @Transactional(readOnly = true)
    public List<ShippingAddressDto> getUserAddresses(User user) {
        return addressRepository.findByUserIdOrderByIsDefaultDesc(user.getId())
                .stream()
                .map(ShippingAddressDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Optional<ShippingAddressDto> getAddressById(Long id, User user) {
        return addressRepository.findByIdAndUserId(id, user.getId())
                .map(ShippingAddressDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Optional<ShippingAddress> getAddressEntityById(Long id, User user) {
        return addressRepository.findByIdAndUserId(id, user.getId());
    }

    @Transactional
    public ShippingAddressDto addAddress(User user, ShippingAddressDto dto) {
        ShippingAddress address = dto.toEntity();
        address.setUser(user);

        if (dto.getIsDefault() != null && dto.getIsDefault()) {
            addressRepository.clearDefaultForUser(user.getId());
        }

        List<ShippingAddress> existingAddresses = addressRepository.findByUserIdOrderByIsDefaultDesc(user.getId());
        if (existingAddresses.isEmpty()) {
            address.setIsDefault(true);
        }

        return ShippingAddressDto.fromEntity(addressRepository.save(address));
    }

    @Transactional
    public ShippingAddressDto updateAddress(Long id, User user, ShippingAddressDto dto) {
        ShippingAddress address = addressRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Address not found"));

        address.setFullName(dto.getFullName());
        address.setAddressLine1(dto.getAddressLine1());
        address.setAddressLine2(dto.getAddressLine2());
        address.setCity(dto.getCity());
        address.setState(dto.getState());
        address.setPostalCode(dto.getPostalCode());
        address.setCountry(dto.getCountry());
        address.setPhone(dto.getPhone());

        if (dto.getIsDefault() != null && dto.getIsDefault() && !address.getIsDefault()) {
            addressRepository.clearDefaultForUser(user.getId());
            address.setIsDefault(true);
        }

        return ShippingAddressDto.fromEntity(addressRepository.save(address));
    }

    @Transactional
    public void deleteAddress(Long id, User user) {
        ShippingAddress address = addressRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Address not found"));

        boolean wasDefault = address.getIsDefault();
        addressRepository.delete(address);

        if (wasDefault) {
            List<ShippingAddress> remaining = addressRepository.findByUserIdOrderByIsDefaultDesc(user.getId());
            if (!remaining.isEmpty()) {
                ShippingAddress newDefault = remaining.get(0);
                newDefault.setIsDefault(true);
                addressRepository.save(newDefault);
            }
        }
    }

    @Transactional
    public ShippingAddressDto setDefaultAddress(Long id, User user) {
        ShippingAddress address = addressRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new RuntimeException("Address not found"));

        addressRepository.clearDefaultForUser(user.getId());
        address.setIsDefault(true);

        return ShippingAddressDto.fromEntity(addressRepository.save(address));
    }

    @Transactional(readOnly = true)
    public Optional<ShippingAddress> getDefaultAddress(User user) {
        return addressRepository.findByUserIdAndIsDefaultTrue(user.getId());
    }
}
