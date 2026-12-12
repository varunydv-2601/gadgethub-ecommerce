
package com.gadgethub.controller;

import com.gadgethub.dto.CreatePaymentRequest;
import com.gadgethub.dto.CreatePaymentResponse;
import com.gadgethub.dto.PaymentVerificationResponse;
import com.gadgethub.dto.VerifyPaymentRequest;
import com.gadgethub.service.PaymentService;
import com.razorpay.RazorpayException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // Create Razorpay order
    @PostMapping("/create-order")
    public ResponseEntity<CreatePaymentResponse> createPaymentOrder(
            @RequestBody CreatePaymentRequest request
    ) throws RazorpayException {

        CreatePaymentResponse response =
                paymentService.createPaymentOrder(request);

        return ResponseEntity.ok(response);
    }

    // Verify Razorpay payment
    @PostMapping("/verify")
    public ResponseEntity<PaymentVerificationResponse> verifyPayment(
            @RequestBody VerifyPaymentRequest request
    ) throws RazorpayException {

        PaymentVerificationResponse response =
                paymentService.verifyPayment(request);

        return ResponseEntity.ok(response);
    }
}
