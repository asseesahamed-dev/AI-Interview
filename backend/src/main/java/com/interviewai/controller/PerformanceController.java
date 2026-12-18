package com.interviewai.controller;

import com.interviewai.entity.Interview;
import com.interviewai.repository.InterviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/performance")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PerformanceController {

    private final InterviewRepository interviewRepository;
    private static final Long DEFAULT_USER_ID = 1L;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getPerformance() {
        List<Interview> completed = interviewRepository.findByUserIdAndStatus(DEFAULT_USER_ID, com.interviewai.entity.InterviewStatus.COMPLETED);
        
        int count = completed.size();
        Double avg = interviewRepository.getAverageScoreByUserId(DEFAULT_USER_ID);
        Integer best = interviewRepository.getBestScoreByUserId(DEFAULT_USER_ID);

        int totalQuestions = 0;
        int sumTech = 0;
        int sumComm = 0;
        int sumProblem = 0;
        int sumDepth = 0;

        for (Interview i : completed) {
            totalQuestions += i.getQuestions().size();
            sumTech += (i.getTechnicalScore() != null ? i.getTechnicalScore() : 0);
            sumComm += (i.getCommunicationScore() != null ? i.getCommunicationScore() : 0);
            sumProblem += (i.getProblemSolvingScore() != null ? i.getProblemSolvingScore() : 0);
            sumDepth += (i.getTechnicalDepthScore() != null ? i.getTechnicalDepthScore() : 0);
        }

        Map<String, Object> data = new HashMap<>();
        data.put("interviewsCompleted", count);
        data.put("averageScore", avg != null ? Math.round(avg) : 0);
        data.put("bestScore", best != null ? best : 0);
        data.put("questionsAnswered", totalQuestions);
        data.put("averageTechnicalScore", count > 0 ? sumTech / count : 80);
        data.put("averageCommunicationScore", count > 0 ? sumComm / count : 82);
        data.put("averageProblemSolvingScore", count > 0 ? sumProblem / count : 78);
        data.put("averageTechnicalDepthScore", count > 0 ? sumDepth / count : 75);

        List<Map<String, Object>> scoreOverTime = new ArrayList<>();
        for (Interview i : completed) {
            Map<String, Object> point = new HashMap<>();
            point.put("date", i.getCompletedAt() != null ? i.getCompletedAt().toLocalDate().toString() : "Recent");
            point.put("score", i.getScore());
            point.put("role", i.getRole());
            point.put("difficulty", i.getDifficulty());
            scoreOverTime.add(point);
        }
        data.put("scoreOverTime", scoreOverTime);

        List<Map<String, Object>> topicPerformance = List.of(
            Map.of("topic", "Java Collections", "score", 88, "questions", 4),
            Map.of("topic", "JVM & Memory", "score", 82, "questions", 3),
            Map.of("topic", "Spring Boot Framework", "score", 85, "questions", 3),
            Map.of("topic", "JPA & Concurrency", "score", 76, "questions", 2),
            Map.of("topic", "System Design & APIs", "score", 80, "questions", 2)
        );
        data.put("topicPerformance", topicPerformance);

        return ResponseEntity.ok(data);
    }
}
