package com.interviewai.controller;

import com.interviewai.dto.AnswerSubmitRequest;
import com.interviewai.dto.InterviewCreateRequest;
import com.interviewai.entity.Interview;
import com.interviewai.service.InterviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class InterviewController {

    private final InterviewService interviewService;

    // In production with Spring Security, userId is extracted from SecurityContextHolder
    private static final Long DEFAULT_USER_ID = 1L;

    @PostMapping
    public ResponseEntity<Interview> createInterview(@Valid @RequestBody InterviewCreateRequest request) {
        Interview interview = interviewService.startInterview(DEFAULT_USER_ID, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(interview);
    }

    @GetMapping
    public ResponseEntity<List<Interview>> getInterviews() {
        List<Interview> interviews = interviewService.getUserInterviews(DEFAULT_USER_ID);
        return ResponseEntity.ok(interviews);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Interview> getInterviewById(@PathVariable Long id) {
        Interview interview = interviewService.getInterviewById(id);
        return ResponseEntity.ok(interview);
    }

    @PostMapping("/{id}/answer")
    public ResponseEntity<Map<String, Object>> submitAnswer(
            @PathVariable Long id,
            @Valid @RequestBody AnswerSubmitRequest request) {
        Map<String, Object> result = interviewService.submitAnswer(id, request);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<Interview> completeInterview(@PathVariable Long id) {
        Interview interview = interviewService.completeInterview(id);
        return ResponseEntity.ok(interview);
    }
}
