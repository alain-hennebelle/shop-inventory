package com.inventory.service;

import com.inventory.dto.ProductSpecificationDto;
import com.inventory.model.InventoryItem;
import com.inventory.model.ProductSpecification;
import com.inventory.repository.InventoryItemRepository;
import com.inventory.repository.ProductSpecificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductSpecificationService {

    private final ProductSpecificationRepository specificationRepository;
    private final InventoryItemRepository inventoryItemRepository;

    @Transactional(readOnly = true)
    public List<ProductSpecificationDto> getSpecifications(Long productId) {
        return specificationRepository.findByInventoryItemIdOrderByDisplayOrderAsc(productId)
                .stream()
                .map(ProductSpecificationDto::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProductSpecificationDto addSpecification(Long productId, ProductSpecificationDto dto) {
        InventoryItem item = inventoryItemRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        ProductSpecification spec = new ProductSpecification();
        spec.setInventoryItem(item);
        spec.setKey(dto.getKey());
        spec.setValue(dto.getValue());
        spec.setDisplayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0);

        return ProductSpecificationDto.fromEntity(specificationRepository.save(spec));
    }

    @Transactional
    public ProductSpecificationDto updateSpecification(Long specId, ProductSpecificationDto dto) {
        ProductSpecification spec = specificationRepository.findById(specId)
                .orElseThrow(() -> new RuntimeException("Specification not found"));

        spec.setKey(dto.getKey());
        spec.setValue(dto.getValue());
        if (dto.getDisplayOrder() != null) {
            spec.setDisplayOrder(dto.getDisplayOrder());
        }

        return ProductSpecificationDto.fromEntity(specificationRepository.save(spec));
    }

    @Transactional
    public void deleteSpecification(Long specId) {
        if (!specificationRepository.existsById(specId)) {
            throw new RuntimeException("Specification not found");
        }
        specificationRepository.deleteById(specId);
    }

    @Transactional
    public List<ProductSpecificationDto> updateAllSpecifications(Long productId, List<ProductSpecificationDto> specs) {
        InventoryItem item = inventoryItemRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        specificationRepository.deleteByInventoryItemId(productId);

        List<ProductSpecification> newSpecs = specs.stream()
                .map(dto -> {
                    ProductSpecification spec = new ProductSpecification();
                    spec.setInventoryItem(item);
                    spec.setKey(dto.getKey());
                    spec.setValue(dto.getValue());
                    spec.setDisplayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0);
                    return spec;
                })
                .collect(Collectors.toList());

        return specificationRepository.saveAll(newSpecs)
                .stream()
                .map(ProductSpecificationDto::fromEntity)
                .collect(Collectors.toList());
    }
}
