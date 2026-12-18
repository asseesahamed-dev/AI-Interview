package com.interviewai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewai.dto.*;
import com.interviewai.entity.*;
import com.interviewai.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final UserRepository userRepository;
    private final AIService aiService;
    private final ObjectMapper objectMapper;

    @Transactional
    public Interview startInterview(Long userId, InterviewCreateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));

        Interview interview = Interview.builder()
                .user(user)
                .role(request.getRole())
                .interviewType(request.getInterviewType())
                .difficulty(request.getDifficulty())
                .currentDifficulty(request.getDifficulty())
                .totalQuestions(request.getTotalQuestions())
                .score(0)
                .status(InterviewStatus.IN_PROGRESS)
                .startedAt(LocalDateTime.now())
                .questions(new ArrayList<>())
                .build();

        Interview savedInterview = interviewRepository.save(interview);

        // Generate First Question via AI Service
        AIQuestionResponse firstQ = aiService.generateQuestion(
                request.getRole(),
                request.getInterviewType(),
                request.getDifficulty(),
                1,
                Collections.emptyList()
        );

        Question question = Question.builder()
                .interview(savedInterview)
                .questionText(firstQ.getQuestion())
                .topic(firstQ.getTopic())
                .difficulty(firstQ.getDifficulty())
                .questionNumber(1)
                .build();

        questionRepository.save(question);
        savedInterview.getQuestions().add(question);

        return savedInterview;
    }

    @Transactional
    public Map<String, Object> submitAnswer(Long interviewId, AnswerSubmitRequest request) {
        Interview interview = interviewRepository.findById(interviewId)
                .orElseThrow(() -> new RuntimeException("Interview not found"));

        Question question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new RuntimeException("Question not found"));

        // Evaluate using AIService
        AIEvaluationResponse evaluation = aiService.evaluateAnswer(
                question.getQuestionText(),
                request.getAnswerText(),
                interview.getRole(),
                question.getDifficulty()
        );

        String strengthsJson = "[]";
        String missingJson = "[]";
        try {
            strengthsJson = objectMapper.writeValueAsString(evaluation.getStrengths());
            missingJson = objectMapper.writeValueAsString(evaluation.getMissingConcepts());
        } catch (JsonProcessingException e) {
            // fallback
        }

        Answer answer = Answer.builder()
                .question(question)
                .answerText(request.getAnswerText() != null ? request.getAnswerText() : "")
                .correctness(BigDecimal.valueOf(evaluation.getCorrectness()))
                .technicalDepth(BigDecimal.valueOf(evaluation.getTechnicalDepth()))
                .relevance(BigDecimal.valueOf(evaluation.getRelevance()))
                .communication(BigDecimal.valueOf(evaluation.getCommunication()))
                .overallScore(BigDecimal.valueOf(evaluation.getOverallScore()))
                .feedback(evaluation.getFeedback())
                .followUpQuestion(evaluation.getFollowUpQuestion())
                .strengthsJson(strengthsJson)
                .missingConceptsJson(missingJson)
                .submittedAt(LocalDateTime.now())
                .build();

        answerRepository.save(answer);
        question.setAnswer(answer);

        // Adaptive Difficulty Algorithm:
        // score >= 8.0 -> upgrade difficulty (e.g. Intermediate -> Advanced)
        // score < 5.0 -> soften difficulty (e.g. Advanced -> Intermediate)
        List<String> diffLevels = List.of("Beginner", "Intermediate", "Advanced");
        int currentIdx = diffLevels.indexOf(interview.getCurrentDifficulty());
        if (currentIdx == -1) currentIdx = 1;

        String nextDifficulty = interview.getCurrentDifficulty();
        if (evaluation.getOverallScore() >= 8.0 && currentIdx < diffLevels.size() - 1) {
            nextDifficulty = diffLevels.get(currentIdx + 1);
        } else if (evaluation.getOverallScore() < 5.0 && currentIdx > 0) {
            nextDifficulty = diffLevels.get(currentIdx - 1);
        }
        interview.setCurrentDifficulty(nextDifficulty);

        boolean isCompleted = interview.getQuestions().size() >= interview.getTotalQuestions();
        Question nextQuestion = null;

        if (!isCompleted) {
            int nextNumber = interview.getQuestions().size() + 1;
            List<String> previousQuestions = interview.getQuestions().stream()
                    .map(Question::getQuestionText)
                    .collect(java.util.stream.Collectors.toList());

            AIQuestionResponse nextQData = aiService.generateAdaptiveFollowUpQuestion(
                    interview.getRole(),
                    nextDifficulty,
                    nextNumber,
                    question.getQuestionText(),
                    request.getAnswerText(),
                    evaluation.getMissingConcepts(),
                    previousQuestions
            );

            nextQuestion = Question.builder()
                    .interview(interview)
                    .questionText(nextQData.getQuestion())
                    .topic(nextQData.getTopic())
                    .difficulty(nextQData.getDifficulty())
                    .questionNumber(nextNumber)
                    .build();

            questionRepository.save(nextQuestion);
            interview.getQuestions().add(nextQuestion);
        }

        interviewRepository.save(interview);

        Map<String, Object> response = new HashMap<>();
        response.put("evaluation", evaluation);
        response.put("adaptedDifficulty", nextDifficulty);
        response.put("isCompleted", isCompleted);
        response.put("nextQuestion", nextQuestion);
        return response;
    }

    @Transactional
    public Interview completeInterview(Long interviewId) {
        Interview interview = interviewRepository.findById(interviewId)
                .orElseThrow(() -> new RuntimeException("Interview not found"));

        List<Question> questions = interview.getQuestions();
        double totalScore = 0;
        double totalTech = 0;
        double totalProblem = 0;
        double totalComm = 0;
        double totalDepth = 0;
        int answeredCount = 0;

        for (Question q : questions) {
            if (q.getAnswer() != null && q.getAnswer().getOverallScore() != null) {
                answeredCount++;
                totalScore += q.getAnswer().getOverallScore().doubleValue();
                totalTech += q.getAnswer().getCorrectness().doubleValue();
                totalProblem += q.getAnswer().getRelevance().doubleValue();
                totalComm += q.getAnswer().getCommunication().doubleValue();
                totalDepth += q.getAnswer().getTechnicalDepth().doubleValue();
            }
        }

        int finalScore = answeredCount > 0 ? (int) Math.round((totalScore / answeredCount) * 10) : 0;
        interview.setScore(finalScore);
        interview.setTechnicalScore(answeredCount > 0 ? (int) Math.round((totalTech / answeredCount) * 10) : 0);
        interview.setProblemSolvingScore(answeredCount > 0 ? (int) Math.round((totalProblem / answeredCount) * 10) : 0);
        interview.setCommunicationScore(answeredCount > 0 ? (int) Math.round((totalComm / answeredCount) * 10) : 0);
        interview.setTechnicalDepthScore(answeredCount > 0 ? (int) Math.round((totalDepth / answeredCount) * 10) : 0);
        interview.setStatus(InterviewStatus.COMPLETED);
        interview.setCompletedAt(LocalDateTime.now());
        interview.setAiSummary(String.format("Candidate demonstrated solid grasp of %s fundamentals with a final score of %d/100.", interview.getRole(), finalScore));

        return interviewRepository.save(interview);
    }

    public List<Interview> getUserInterviews(Long userId) {
        return interviewRepository.findByUserIdOrderByStartedAtDesc(userId);
    }

    public Interview getInterviewById(Long id) {
        return interviewRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Interview not found with ID: " + id));
    }
}
