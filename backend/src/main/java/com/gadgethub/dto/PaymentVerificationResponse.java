
package com.gadgethub.dto;

public class PaymentVerificationResponse {

    private boolean success;
    private String message;
    private Long orderId;
    private String orderStatus;

    public PaymentVerificationResponse() {
    }

    public PaymentVerificationResponse(
            boolean success,
            String message,
            Long orderId,
            String orderStatus
    ) {
        this.success = success;
        this.message = message;
        this.orderId = orderId;
        this.orderStatus = orderStatus;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public String getOrderStatus() {
        return orderStatus;
    }

    public void setOrderStatus(String orderStatus) {
        this.orderStatus = orderStatus;
    }
}
