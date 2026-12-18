package com.interviewai.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIQuestionResponse {
    private String question;
    private String topic;
    private String difficulty;
}
