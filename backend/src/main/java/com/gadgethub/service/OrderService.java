
package com.gadgethub.service;

import com.gadgethub.dto.CreateOrderRequest;
import com.gadgethub.dto.OrderResponse;
import com.gadgethub.dto.OrderItemResponse;
import com.gadgethub.entity.Order;
import com.gadgethub.entity.OrderItem;
import com.gadgethub.entity.Product;
import com.gadgethub.repository.OrderRepository;
import com.gadgethub.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Set;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Order details are required"
            );
        }

        if (request.getCustomerName() == null
                || request.getCustomerName().isBlank()) {
            throw new IllegalArgumentException(
                    "Customer name is required"
            );
        }

        if (request.getEmail() == null
                || request.getEmail().isBlank()) {
            throw new IllegalArgumentException(
                    "Email is required"
            );
        }

        if (request.getAddress() == null
                || request.getAddress().isBlank()) {
            throw new IllegalArgumentException(
                    "Delivery address is required"
            );
        }

        List<CreateOrderRequest.OrderItemRequest> requestedItems =
                request.getItems();

        if (requestedItems == null || requestedItems.isEmpty()) {
            throw new IllegalArgumentException(
                    "At least one product is required"
            );
        }

        if (requestedItems.size() > 100) {
            throw new IllegalArgumentException(
                    "Maximum 100 different products are allowed"
            );
        }

        Order order = new Order();

        order.setCustomerName(request.getCustomerName().trim());
        order.setEmail(request.getEmail().trim());
        order.setAddress(request.getAddress().trim());
        order.setStatus("PENDING");

        BigDecimal totalAmount = BigDecimal.ZERO;
        Set<Long> processedProductIds = new HashSet<>();

        for (CreateOrderRequest.OrderItemRequest requestedItem
                : requestedItems) {

            if (requestedItem == null
                    || requestedItem.getProductId() == null
                    || requestedItem.getQuantity() == null) {
                throw new IllegalArgumentException(
                        "Product ID and quantity are required"
                );
            }

            Long productId = requestedItem.getProductId();
            Integer quantity = requestedItem.getQuantity();

            if (productId <= 0) {
                throw new IllegalArgumentException(
                        "Invalid product ID"
                );
            }

            if (quantity < 1 || quantity > 100) {
                throw new IllegalArgumentException(
                        "Quantity must be between 1 and 100"
                );
            }

            if (!processedProductIds.add(productId)) {
                throw new IllegalArgumentException(
                        "Duplicate products are not allowed"
                );
            }

            Product product = productRepository.findById(productId)
                    .orElseThrow(() ->
                            new NoSuchElementException(
                                    "Product not found: " + productId
                            )
                    );

            BigDecimal price = product.getPrice();

            BigDecimal itemSubtotal = price.multiply(
                    BigDecimal.valueOf(quantity)
            );

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setQuantity(quantity);
            orderItem.setPriceAtPurchase(price);

            order.getOrderItems().add(orderItem);

            totalAmount = totalAmount.add(itemSubtotal);
        }

        order.setTotalAmount(totalAmount);

        Order savedOrder = orderRepository.save(order);

        return convertToOrderResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long id) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Order not found"
                        )
                );

        return convertToOrderResponse(order);
    }

    private OrderResponse convertToOrderResponse(Order order) {

        OrderResponse response = new OrderResponse();

        response.setId(order.getId());
        response.setCustomerName(order.getCustomerName());
        response.setEmail(order.getEmail());
        response.setAddress(order.getAddress());
        response.setTotalAmount(order.getTotalAmount());
        response.setStatus(order.getStatus());
        response.setCreatedAt(order.getCreatedAt());

        List<OrderItemResponse> itemResponses =
        order.getOrderItems()
                        .stream()
                        .map(this::convertToOrderItemResponse)
                        .toList();

        response.setItems(itemResponses);

        return response;
    }

    private OrderItemResponse convertToOrderItemResponse(
            OrderItem item
    ) {

        OrderItemResponse response = new OrderItemResponse();

        response.setProductId(item.getProduct().getId());
        response.setProductName(item.getProductName());
        response.setQuantity(item.getQuantity());
        response.setPriceAtPurchase(item.getPriceAtPurchase());

        BigDecimal subtotal = item.getPriceAtPurchase()
                .multiply(BigDecimal.valueOf(item.getQuantity()));

        response.setSubtotal(subtotal);

        return response;
    }
}
