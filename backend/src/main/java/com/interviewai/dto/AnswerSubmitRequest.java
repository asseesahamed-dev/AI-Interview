package com.interviewai.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AnswerSubmitRequest {
    @NotNull(message = "Question ID is required")
    private Long questionId;

    private String answerText;
}
