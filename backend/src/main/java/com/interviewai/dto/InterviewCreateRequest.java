package com.interviewai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class InterviewCreateRequest {
    @NotBlank(message = "Job role is required")
    private String role = "Java Developer";

    @NotBlank(message = "Interview type is required")
    private String interviewType = "Technical";

    @NotBlank(message = "Difficulty is required")
    private String difficulty = "Intermediate";

    @NotNull(message = "Total questions count is required")
    private Integer totalQuestions = 5;

    private String interviewMode = "Text";
}
