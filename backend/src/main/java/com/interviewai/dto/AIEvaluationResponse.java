package com.interviewai.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIEvaluationResponse {
    private Double correctness;
    private Double technicalDepth;
    private Double relevance;
    private Double communication;
    private Double overallScore;
    private List<String> strengths;
    private List<String> missingConcepts;
    private String feedback;
    private String followUpQuestion;
}
