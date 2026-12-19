package com.interviewai;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class InterviewAiApplication {

    public static void main(String[] args) {
        SpringApplication.run(InterviewAiApplication.class, args);
        System.out.println("==================================================");
        System.out.println("  Skillora - Spring Boot Server Started!          ");
        System.out.println("  Connected to MySQL & Gemini AI Service          ");
        System.out.println("  API Gateway: http://localhost:8080/api          ");
        System.out.println("==================================================");
    }
}
