package com.cloudbank.server.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendOtpEmail(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        // The 'from' email will be handled by the properties config, but you can explicitly set it:
        message.setTo(toEmail);
        message.setSubject("CloudBank - Your Verification OTP");
        message.setText("Welcome to CloudBank!\n\nYour 6-digit OTP code is: " + otp + "\n\nThis code will expire shortly. Do not share it with anyone.");
        
        mailSender.send(message);
    }
}
