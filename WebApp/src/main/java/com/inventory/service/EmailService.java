package com.inventory.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.url}")
    private String appUrl;

    public void sendVerificationEmail(String toEmail, String token) {
        String subject = "Email Verification - Inventory Management System";
        String verificationUrl = appUrl + "/api/auth/verify-email?token=" + token;
        String message = "Thank you for registering with our Inventory Management System.\n\n"
                + "Please click the link below to verify your email address:\n"
                + verificationUrl + "\n\n"
                + "This link will expire in 24 hours.\n\n"
                + "If you did not create an account, please ignore this email.";

        sendEmail(toEmail, subject, message);
    }

    public void sendPasswordResetEmail(String toEmail, String token) {
        String subject = "Password Reset Request - Inventory Management System";
        String resetUrl = appUrl + "/api/auth/reset-password?token=" + token;
        String message = "We received a request to reset your password.\n\n"
                + "Please click the link below to reset your password:\n"
                + resetUrl + "\n\n"
                + "This link will expire in 1 hour.\n\n"
                + "If you did not request a password reset, please ignore this email.";

        sendEmail(toEmail, subject, message);
    }

    public void sendOrderConfirmationEmail(String toEmail, com.inventory.model.Order order) {
        String subject = "Order Confirmation - " + order.getOrderNumber();
        StringBuilder message = new StringBuilder();
        message.append("Thank you for your order!\n\n");
        message.append("Order Number: ").append(order.getOrderNumber()).append("\n");
        message.append("Order Date: ").append(order.getCreatedAt().toLocalDate()).append("\n\n");
        message.append("Order Summary:\n");
        message.append("--------------------\n");

        for (com.inventory.model.OrderItem item : order.getItems()) {
            message.append(item.getProductName())
                    .append(" x ").append(item.getQuantity())
                    .append(" - $").append(item.getLineTotal())
                    .append("\n");
        }

        message.append("--------------------\n");
        message.append("Subtotal: $").append(order.getSubtotal()).append("\n");
        if (order.getShippingCost() != null && order.getShippingCost().doubleValue() > 0) {
            message.append("Shipping: $").append(order.getShippingCost()).append("\n");
        }
        if (order.getTax() != null && order.getTax().doubleValue() > 0) {
            message.append("Tax: $").append(order.getTax()).append("\n");
        }
        message.append("Total: $").append(order.getTotalAmount()).append("\n\n");

        if (order.getShippingAddress() != null) {
            message.append("Shipping Address:\n");
            message.append(order.getShippingAddress().getFullName()).append("\n");
            message.append(order.getShippingAddress().getAddressLine1()).append("\n");
            if (order.getShippingAddress().getAddressLine2() != null) {
                message.append(order.getShippingAddress().getAddressLine2()).append("\n");
            }
            message.append(order.getShippingAddress().getCity()).append(", ");
            message.append(order.getShippingAddress().getState()).append(" ");
            message.append(order.getShippingAddress().getPostalCode()).append("\n");
            message.append(order.getShippingAddress().getCountry()).append("\n\n");
        }

        message.append("You can view your order at: ").append(appUrl).append("/orders/").append(order.getId()).append("\n\n");
        message.append("Thank you for shopping with us!");

        sendEmail(toEmail, subject, message.toString());
    }

    private void sendEmail(String to, String subject, String text) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);

        mailSender.send(message);
    }
}
