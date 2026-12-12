
package com.gadgethub.service;

import com.gadgethub.dto.CreatePaymentRequest;
import com.gadgethub.dto.CreatePaymentResponse;
import com.gadgethub.dto.PaymentVerificationResponse;
import com.gadgethub.dto.VerifyPaymentRequest;
import com.gadgethub.entity.Order;
import com.gadgethub.entity.Payment;
import com.gadgethub.repository.OrderRepository;
import com.gadgethub.repository.PaymentRepository;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.NoSuchElementException;

@Service
public class PaymentService {

    private final RazorpayClient razorpayClient;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    public PaymentService(
            RazorpayClient razorpayClient,
            OrderRepository orderRepository,
            PaymentRepository paymentRepository
    ) {
        this.razorpayClient = razorpayClient;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
    }

    // Create a Razorpay order
    @Transactional
    public CreatePaymentResponse createPaymentOrder(
            CreatePaymentRequest request
    ) throws RazorpayException {

        if (request == null || request.getOrderId() == null) {
            throw new IllegalArgumentException("Order ID is required");
        }

        // Find the existing GadgetHub order
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() ->
                        new NoSuchElementException("Order not found")
                );

        if (!"PENDING".equals(order.getStatus())) {
            throw new IllegalArgumentException(
                    "This order is not available for payment"
            );
        }

        // Reuse an existing Razorpay order if one was already created
        Payment existingPayment = paymentRepository
                .findByOrderId(order.getId())
                .orElse(null);

        if (existingPayment != null
                && existingPayment.getGatewayOrderId() != null) {

            long existingAmount = existingPayment.getAmount()
                    .movePointRight(2)
                    .longValueExact();

            return new CreatePaymentResponse(
                    order.getId(),
                    razorpayKeyId,
                    existingPayment.getGatewayOrderId(),
                    existingAmount,
                    existingPayment.getCurrency()
            );
        }

        // Calculate the amount using the database order total
        BigDecimal totalAmount = order.getTotalAmount();

        long amountInPaise = totalAmount
                .movePointRight(2)
                .longValueExact();

        if (amountInPaise < 100) {
            throw new IllegalArgumentException(
                    "Payment amount must be at least INR 1"
            );
        }

        // Prepare Razorpay order request
        JSONObject razorpayOrderRequest = new JSONObject();

        razorpayOrderRequest.put("amount", amountInPaise);
        razorpayOrderRequest.put("currency", "INR");
        razorpayOrderRequest.put(
                "receipt",
                "GADGETHUB_" + order.getId()
        );

        // Create order through Razorpay
        com.razorpay.Order razorpayOrder =
                razorpayClient.orders.create(razorpayOrderRequest);

        String gatewayOrderId = razorpayOrder.get("id");

        // Save payment details in our database
        Payment payment = existingPayment != null
                ? existingPayment
                : new Payment();

        payment.setOrder(order);
        payment.setGatewayOrderId(gatewayOrderId);
        payment.setAmount(totalAmount);
        payment.setCurrency("INR");
        payment.setPaymentStatus("PENDING");

        paymentRepository.save(payment);

        return new CreatePaymentResponse(
                order.getId(),
                razorpayKeyId,
                gatewayOrderId,
                amountInPaise,
                "INR"
        );
    }

    // Verify Razorpay payment
    @Transactional
    public PaymentVerificationResponse verifyPayment(
            VerifyPaymentRequest request
    ) throws RazorpayException {

        if (request == null
                || request.getOrderId() == null
                || request.getRazorpayOrderId() == null
                || request.getRazorpayPaymentId() == null
                || request.getRazorpaySignature() == null) {

            throw new IllegalArgumentException(
                    "All payment verification details are required"
            );
        }

        // Find the payment using Razorpay order ID
        Payment payment = paymentRepository
                .findByGatewayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Payment record not found"
                        )
                );

        Order order = payment.getOrder();

        // Verify that the payment belongs to the requested order
        if (!order.getId().equals(request.getOrderId())) {
            throw new IllegalArgumentException(
                    "Order ID does not match"
            );
        }

        // Handle repeated verification safely
        if ("SUCCESS".equals(payment.getPaymentStatus())) {

            if (request.getRazorpayPaymentId().equals(
                    payment.getGatewayPaymentId())) {

                return new PaymentVerificationResponse(
                        true,
                        "Payment already verified",
                        order.getId(),
                        order.getStatus()
                );
            }

            throw new IllegalArgumentException(
                    "This order has already been paid"
            );
        }

        // Verify Razorpay signature
        JSONObject attributes = new JSONObject();

        attributes.put(
                "razorpay_order_id",
                request.getRazorpayOrderId()
        );

        attributes.put(
                "razorpay_payment_id",
                request.getRazorpayPaymentId()
        );

        attributes.put(
                "razorpay_signature",
                request.getRazorpaySignature()
        );

        boolean signatureValid = Utils.verifyPaymentSignature(
                attributes,
                razorpayKeySecret
        );

        if (!signatureValid) {
            throw new IllegalArgumentException(
                    "Invalid payment signature"
            );
        }

        // Fetch payment details directly from Razorpay
        com.razorpay.Payment razorpayPayment =
                razorpayClient.payments.fetch(
                        request.getRazorpayPaymentId()
                );

        // Confirm gateway order ID matches
        String gatewayOrderId = razorpayPayment.get("order_id");

        if (!request.getRazorpayOrderId().equals(gatewayOrderId)) {
            throw new IllegalArgumentException(
                    "Payment does not belong to this Razorpay order"
            );
        }

        // Confirm payment has been captured
        String paymentStatus = razorpayPayment.get("status");

        Object capturedValue = razorpayPayment.get("captured");

        if (!"captured".equals(paymentStatus)
                || !Boolean.TRUE.equals(capturedValue)) {

            throw new IllegalArgumentException(
                    "Payment has not been captured"
            );
        }

        // Verify the actual gateway payment amount
        long gatewayAmount = ((Number)
                razorpayPayment.get("amount")).longValue();

        long expectedAmount = payment.getAmount()
                .movePointRight(2)
                .longValueExact();

        if (gatewayAmount != expectedAmount) {
            throw new IllegalArgumentException(
                    "Payment amount does not match the order amount"
            );
        }

        // Verify currency
        String gatewayCurrency = razorpayPayment.get("currency");

        if (!"INR".equals(gatewayCurrency)) {
            throw new IllegalArgumentException(
                    "Payment currency does not match"
            );
        }

        // Update payment record
        payment.setGatewayPaymentId(
                request.getRazorpayPaymentId()
        );

        payment.setPaymentStatus("SUCCESS");

        paymentRepository.save(payment);

        // Confirm GadgetHub order only after successful verification
        order.setStatus("CONFIRMED");

        orderRepository.save(order);

        return new PaymentVerificationResponse(
                true,
                "Payment verified successfully",
                order.getId(),
                order.getStatus()
        );
    }
}
