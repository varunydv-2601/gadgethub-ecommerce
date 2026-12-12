
package com.gadgethub.dto;

public class CreatePaymentResponse {

    private Long orderId;
    private String razorpayKeyId;
    private String razorpayOrderId;
    private Long amount;
    private String currency;

    public CreatePaymentResponse() {
    }

    public CreatePaymentResponse(
            Long orderId,
            String razorpayKeyId,
            String razorpayOrderId,
            Long amount,
            String currency
    ) {
        this.orderId = orderId;
        this.razorpayKeyId = razorpayKeyId;
        this.razorpayOrderId = razorpayOrderId;
        this.amount = amount;
        this.currency = currency;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public String getRazorpayKeyId() {
        return razorpayKeyId;
    }

    public void setRazorpayKeyId(String razorpayKeyId) {
        this.razorpayKeyId = razorpayKeyId;
    }

    public String getRazorpayOrderId() {
        return razorpayOrderId;
    }

    public void setRazorpayOrderId(String razorpayOrderId) {
        this.razorpayOrderId = razorpayOrderId;
    }

    public Long getAmount() {
        return amount;
    }

    public void setAmount(Long amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }
}
