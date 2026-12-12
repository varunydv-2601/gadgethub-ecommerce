
package com.gadgethub.service;

import com.gadgethub.dto.CreateOrderRequest;
import com.gadgethub.dto.OrderItemResponse;
import com.gadgethub.dto.OrderResponse;
import com.gadgethub.entity.Order;
import com.gadgethub.entity.OrderItem;
import com.gadgethub.entity.Product;
import com.gadgethub.repository.OrderRepository;
import com.gadgethub.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Set;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository) {

        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    // Create a new order
    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request) {

        if (request == null) {
            throw new IllegalArgumentException("Order request cannot be empty");
        }

        if (request.getCustomerName() == null ||
                request.getCustomerName().isBlank()) {
            throw new IllegalArgumentException("Customer name is required");
        }

        if (request.getEmail() == null ||
                request.getEmail().isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }

        if (request.getAddress() == null ||
                request.getAddress().isBlank()) {
            throw new IllegalArgumentException("Delivery address is required");
        }

        if (request.getProductIds() == null ||
                request.getProductIds().isEmpty()) {
            throw new IllegalArgumentException("At least one product is required");
        }

        // Remove duplicate product IDs while preserving their order
        Set<Long> uniqueProductIds =
                new LinkedHashSet<>(request.getProductIds());

        Order order = new Order();

        order.setCustomerName(request.getCustomerName().trim());
        order.setEmail(request.getEmail().trim());
        order.setAddress(request.getAddress().trim());
        order.setStatus("PENDING");

        BigDecimal totalAmount = BigDecimal.ZERO;

        List<OrderItem> orderItems = new ArrayList<>();

        // Fetch products and calculate the total using database prices
        for (Long productId : uniqueProductIds) {

            if (productId == null) {
                throw new IllegalArgumentException("Product ID cannot be null");
            }

            Product product = productRepository.findById(productId)
                    .orElseThrow(() ->
                            new NoSuchElementException(
                                    "Product not found with ID: " + productId
                            )
                    );

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setQuantity(1);
            orderItem.setPriceAtPurchase(product.getPrice());

            orderItems.add(orderItem);

            totalAmount = totalAmount.add(product.getPrice());
        }

        order.setTotalAmount(totalAmount);
        order.setOrderItems(orderItems);

        // Cascade saves the order items along with the order
        Order savedOrder = orderRepository.save(order);

        return convertToOrderResponse(savedOrder);
    }

    // Retrieve an order using its ID
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Order not found with ID: " + orderId
                        )
                );

        return convertToOrderResponse(order);
    }

    // Convert Order entity into OrderResponse DTO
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
                order.getOrderItems().stream()
                        .map(this::convertToOrderItemResponse)
                        .toList();

        response.setItems(itemResponses);

        return response;
    }

    // Convert OrderItem entity into OrderItemResponse DTO
    private OrderItemResponse convertToOrderItemResponse(OrderItem item) {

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
