package com.interviewai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewai.dto.AIEvaluationResponse;
import com.interviewai.dto.AIQuestionResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class AIService {

    private static final Logger log = LoggerFactory.getLogger(AIService.class);

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    @Value("${gemini.api.model:gemini-3.8-flash}")
    private String geminiModel;

    @Value("${gemini.api.url:https://generativelanguage.googleapis.com/v1beta/models}")
    private String geminiBaseUrl;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = new RestTemplate();

    // In-memory buffer tracking recently asked questions across candidate interviews
    private final Set<String> recentQuestionsAcrossInterviews = ConcurrentHashMap.newKeySet();

    // Pre-curated Multi-Topic Question Banks categorized by role
    private static final Map<String, List<AIQuestionResponse>> QUESTION_BANKS = new HashMap<>();

    static {
        QUESTION_BANKS.put("Java Developer", List.of(
            // Java Collections
            new AIQuestionResponse("What is the internal working of HashMap in Java, and how does it handle hash collisions in Java 8 and beyond?", "Java Collections Internals", "Intermediate"),
            new AIQuestionResponse("Explain the difference between HashMap and ConcurrentHashMap in Java, including locking granularity and segment vs node-level synchronization.", "Java Collections Internals", "Advanced"),
            new AIQuestionResponse("How does ArrayList differ from LinkedList in memory layout and time complexity for random access versus middle insertions?", "Java Collections Internals", "Beginner"),
            new AIQuestionResponse("What is the difference between Fail-Fast and Fail-Safe iterators in Java Collections, and how does CopyOnWriteArrayList work?", "Java Collections Internals", "Intermediate"),
            new AIQuestionResponse("Explain the contract between hashCode() and equals() in Java. What specific bugs happen if only one is overridden in a custom key class?", "Java Collections Internals", "Intermediate"),
            new AIQuestionResponse("Compare HashSet and TreeSet in terms of underlying data structure, ordering guarantees, and insertion time complexity.", "Java Collections Internals", "Beginner"),
            new AIQuestionResponse("How does PriorityQueue in Java maintain the min-heap property, and what is the time complexity of offer() and poll()?", "Java Collections Internals", "Intermediate"),

            // Multithreading & Concurrency
            new AIQuestionResponse("Explain the Java Memory Model (JMM), the volatile keyword, and memory visibility guarantees versus atomicity.", "Multithreading & Concurrency", "Advanced"),
            new AIQuestionResponse("What is the difference between synchronized blocks and ReentrantLock in Java? When would you prefer ReentrantLock?", "Multithreading & Concurrency", "Intermediate"),
            new AIQuestionResponse("How does a ThreadPoolExecutor work under the hood? Explain the roles of corePoolSize, maximumPoolSize, and the blocking work queue.", "Multithreading & Concurrency", "Advanced"),
            new AIQuestionResponse("What is ThreadLocal in Java, what are its practical use cases, and how can it cause memory leaks in thread pools if not cleaned up?", "Multithreading & Concurrency", "Advanced"),
            new AIQuestionResponse("Explain CompletableFuture in Java 8+ and how you chain non-blocking asynchronous computations with thenApply, thenCompose, and exceptionally.", "Multithreading & Concurrency", "Intermediate"),
            new AIQuestionResponse("What are Java 21 Virtual Threads (Project Loom), and how do they differ from platform OS threads in scheduling and memory overhead?", "Multithreading & Concurrency", "Advanced"),

            // JVM & Memory Management
            new AIQuestionResponse("Explain the JVM memory architecture: Heap (Young vs Old Generation), Stack, and Metaspace, and what causes an OutOfMemoryError vs StackOverflowError.", "JVM & Memory Management", "Intermediate"),
            new AIQuestionResponse("How does the Java Garbage Collector identify dead objects using GC Roots and reachability analysis instead of reference counting?", "JVM & Memory Management", "Intermediate"),
            new AIQuestionResponse("Explain the working of the G1 (Garbage-First) Garbage Collector, including heap regions, concurrent marking, and mixed collections.", "JVM & Memory Management", "Advanced"),
            new AIQuestionResponse("What is the difference between Strong, Weak, Soft, and Phantom references in Java, and when are they reclaimed by GC?", "JVM & Memory Management", "Advanced"),

            // OOP & Language Fundamentals
            new AIQuestionResponse("Explain the difference between Checked and Unchecked exceptions in Java. When should each be designed into an application API?", "Exception Handling & Resilience", "Beginner"),
            new AIQuestionResponse("Why are Strings immutable in Java, and how does the String Constant Pool optimize memory consumption?", "OOP Design & Core Language", "Beginner"),
            new AIQuestionResponse("Compare abstract classes and interfaces in Java 8+. Why were default and static methods introduced to interfaces?", "OOP Design & Core Language", "Beginner"),
            new AIQuestionResponse("What is the purpose of the final keyword when applied to variables, methods, and classes in Java?", "OOP Design & Core Language", "Beginner"),
            new AIQuestionResponse("Explain Java Generics type erasure and why generic type information is not preserved at runtime in bytecode.", "OOP Design & Core Language", "Intermediate"),

            // Java 8+ & Streams
            new AIQuestionResponse("Explain the Java Stream API: what is the difference between intermediate and terminal operations, and how does lazy evaluation work?", "Java 8-21 Features & Streams", "Intermediate"),
            new AIQuestionResponse("What is Optional in Java 8+, and what anti-patterns should be avoided when handling nullability with Optional?", "Java 8-21 Features & Streams", "Beginner"),
            new AIQuestionResponse("What are the dangers and common pitfalls of using parallelStreams() in Java, specifically regarding the common ForkJoinPool?", "Java 8-21 Features & Streams", "Advanced"),

            // Spring & Persistence
            new AIQuestionResponse("Explain how Spring Boot auto-configuration works under the hood with @EnableAutoConfiguration and @Conditional annotations.", "Spring Boot & Dependency Injection", "Intermediate"),
            new AIQuestionResponse("Explain the difference between Optimistic Locking (@Version) and Pessimistic Locking in Spring Data JPA / Hibernate.", "Spring Data JPA & Hibernate Performance", "Intermediate"),
            new AIQuestionResponse("What causes the JPA N+1 select problem, and how do you resolve it using JOIN FETCH or @EntityGraph?", "Spring Data JPA & Hibernate Performance", "Intermediate")
        ));

        QUESTION_BANKS.put("SQL", List.of(
            new AIQuestionResponse("Explain the exact differences between INNER JOIN, LEFT JOIN, RIGHT JOIN, and FULL OUTER JOIN with NULL handling.", "SQL Joins & Complex Filtering", "Beginner"),
            new AIQuestionResponse("What is the difference between the WHERE clause and the HAVING clause when filtering aggregated data in SQL?", "SQL Joins & Complex Filtering", "Beginner"),
            new AIQuestionResponse("What is the structural difference between a Clustered Index and a Non-Clustered Index in relational databases?", "Indexing & Query Optimization", "Intermediate"),
            new AIQuestionResponse("Explain how B-Tree indexes work, the Leftmost Prefix Rule for composite indexes, and when an index might be ignored by the query planner.", "Indexing & Query Optimization", "Advanced"),
            new AIQuestionResponse("Explain the four standard SQL transaction isolation levels and the anomalies they prevent (Dirty Read, Non-Repeatable Read, Phantom Read).", "ACID & Transaction Isolation", "Advanced"),
            new AIQuestionResponse("What is a database deadlock, how do modern database engines detect it, and how can query ordering prevent deadlocks?", "ACID & Transaction Isolation", "Advanced"),
            new AIQuestionResponse("Explain SQL window functions: compare ROW_NUMBER(), RANK(), and DENSE_RANK() with an example of partitioning salary by department.", "Window Functions & Analytical Queries", "Intermediate"),
            new AIQuestionResponse("What is a Common Table Expression (CTE) and how does a recursive CTE work compared to temporary tables or subqueries?", "Window Functions & Analytical Queries", "Intermediate")
        ));

        QUESTION_BANKS.put("DSA", List.of(
            new AIQuestionResponse("Explain the Two-Pointer technique and how it optimizes a two-sum problem on a sorted array from O(n^2) to O(n) time and O(1) space.", "Arrays & Two Pointers", "Beginner"),
            new AIQuestionResponse("How would you solve the Trapping Rain Water problem using two pointers or a monotonic stack? Compare their time and space complexities.", "Arrays & Two Pointers", "Advanced"),
            new AIQuestionResponse("Explain the Dutch National Flag algorithm for three-way partitioning of an array containing 0s, 1s, and 2s in single-pass O(n) time.", "Arrays & Two Pointers", "Intermediate"),
            new AIQuestionResponse("Walk through the Sliding Window technique to find the length of the longest substring without repeating characters in O(n) time.", "Sliding Window & Substrings", "Intermediate"),
            new AIQuestionResponse("Explain Floyds Tortoise and Hare cycle-detection algorithm for linked lists and how you find the entry point of the cycle.", "Linked Lists & Cycle Detection", "Intermediate"),
            new AIQuestionResponse("How would you design and implement an LRU (Least Recently Used) Cache with O(1) get and put time complexity?", "Stacks, Monotonic Queues & LRU", "Advanced"),
            new AIQuestionResponse("Compare Breadth-First Search (BFS) and Depth-First Search (DFS) for graph traversal in terms of data structures used, time, and space complexity.", "Trees & Binary Search Trees", "Beginner"),
            new AIQuestionResponse("Explain Dijkstras shortest path algorithm using a min-heap / priority queue and compare its time complexity with Bellman-Ford.", "Graph Algorithms & Traversals", "Advanced"),
            new AIQuestionResponse("Explain the 0/1 Knapsack problem and compare the top-down recursive memoization approach with bottom-up tabulation.", "Dynamic Programming & Recursion", "Advanced")
        ));

        QUESTION_BANKS.put("HR", List.of(
            new AIQuestionResponse("Describe a situation where you had a strong technical disagreement with a team member or architect regarding technical design. How did you resolve it and what was the outcome?", "Conflict Resolution & Technical Disagreements", "Intermediate"),
            new AIQuestionResponse("Tell me about a time a major production issue or service outage occurred due to code you wrote or deployed. How did you react, communicate, and fix it?", "Production Outages & Ownership", "Intermediate"),
            new AIQuestionResponse("Describe a challenging situation where project requirements kept shifting near the deadline. How did you prioritize deliverables and manage expectations?", "Working Under Pressure & Deadline Shifts", "Beginner"),
            new AIQuestionResponse("Can you share an experience where a technical decision or project you led did not achieve the desired outcome? What key lessons did you take away?", "Learning from Failure & Adaptability", "Intermediate"),
            new AIQuestionResponse("How do you explain complex technical concepts or the necessity of paying down technical debt to non-technical business partners?", "Mentorship, Leadership & Cross-Team Communication", "Intermediate")
        ));
    }

    /**
     * Normalizes a question string for strict deduplication.
     */
    public static String normalizeQuestion(String q) {
        if (q == null) return "";
        return q.toLowerCase()
                .replaceAll("['\"“”‘’`]", "")
                .replaceAll("[^a-zA-Z0-9\\s]", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }

    /**
     * Extracts core concept phrase by stripping conversational and framing prefixes.
     */
    public static String extractCoreConcept(String q) {
        String norm = normalizeQuestion(q);
        return norm
                .replaceAll("^(can you |could you |please |tell me about |walk me through |what is the difference between |what is |what are |what do you mean by |what do you understand by |how does |how do |how would you |explain |describe |differentiate between |compare and contrast |compare |discuss )+", "")
                .replaceAll("\\b(in java|in python|in sql|in spring boot|in spring|in mysql|in postgresql|in react|in javascript|in frontend|in backend)\\b", "")
                .replaceAll("^(the |a |an )+", "")
                .replaceAll("\\s+", " ")
                .trim();
    }

    /**
     * Determines whether two questions are identical or semantic duplicates.
     */
    public static boolean areQuestionsDuplicate(String q1, String q2) {
        if (q1 == null || q2 == null) return false;
        String n1 = normalizeQuestion(q1);
        String n2 = normalizeQuestion(q2);
        if (n1.equals(n2)) return true;

        String c1 = extractCoreConcept(q1);
        String c2 = extractCoreConcept(q2);
        if (c1.length() > 3 && c2.length() > 3 && c1.equals(c2)) return true;

        if (c1.length() > 20 && c2.length() > 20) {
            if (c1.contains(c2) || c2.contains(c1)) return true;
        }

        Set<String> stopWords = Set.of(
            "the", "and", "for", "with", "between", "from", "when", "what", "which",
            "how", "why", "are", "is", "does", "can", "explain", "use", "using",
            "difference", "differences", "work", "working", "describe", "concept", "concepts"
        );

        Set<String> words1 = Arrays.stream(c1.split(" "))
                .filter(w -> w.length() > 2 && !stopWords.contains(w))
                .collect(Collectors.toSet());
        Set<String> words2 = Arrays.stream(c2.split(" "))
                .filter(w -> w.length() > 2 && !stopWords.contains(w))
                .collect(Collectors.toSet());

        if (words1.size() >= 2 && words2.size() >= 2) {
            long intersection = words1.stream().filter(words2::contains).count();
            Set<String> union = new HashSet<>(words1);
            union.addAll(words2);
            double similarity = (double) intersection / union.size();
            if (similarity >= 0.58) return true;
        }

        return false;
    }

    /**
     * Checks if a question is already present in a given collection.
     */
    public static boolean isQuestionAlreadyAsked(String candidate, Collection<String> askedList) {
        if (askedList == null || askedList.isEmpty() || candidate == null) return false;
        return askedList.stream().anyMatch(asked -> areQuestionsDuplicate(candidate, asked));
    }

    /**
     * Generate a unique interview question based on role, type, difficulty, and question number.
     * Prevents any repetition within the session and across sessions.
     */
    public AIQuestionResponse generateQuestion(String role, String interviewType, String difficulty, int questionNumber, List<String> previousQuestions) {
        List<String> inSession = previousQuestions != null ? previousQuestions : Collections.emptyList();

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            for (int attempt = 1; attempt <= 3; attempt++) {
                try {
                    String entropySeed = "seed-" + System.currentTimeMillis() + "-" + (new Random().nextInt(100000));
                    String prompt = String.format("""
                        You are an elite, highly experienced technical interviewer conducting a realistic job interview.
                        Candidate Role: %s
                        Interview Type: %s
                        Difficulty: %s
                        Question Number: %d
                        Random Entropy Token: %s

                        PREVIOUS QUESTIONS ASKED IN THIS CURRENT INTERVIEW (CRITICAL: DO NOT REPEAT OR REPHRASE):
                        %s

                        RECENT QUESTIONS ASKED IN OTHER SESSIONS (DO NOT REPEAT):
                        %s

                        Generate one high-caliber, unique interview question.
                        Rules:
                        - Strictly do NOT repeat, rephrase, or duplicate any question listed above.
                        - Match the selected difficulty level strictly (%s).
                        - Test practical understanding, real-world trade-offs, and architectural mechanics.
                        - Return ONLY valid JSON:
                        {
                          "question": "string",
                          "topic": "string",
                          "difficulty": "%s"
                        }
                        """,
                        role, interviewType, difficulty, questionNumber, entropySeed,
                        inSession.isEmpty() ? "None (Opening Question)" : inSession.toString(),
                        recentQuestionsAcrossInterviews.toString(),
                        difficulty, difficulty);

                    String responseJson = callGeminiApi(prompt);
                    AIQuestionResponse parsed = objectMapper.readValue(responseJson, AIQuestionResponse.class);

                    if (parsed.getQuestion() != null && parsed.getQuestion().trim().length() >= 15) {
                        boolean duplicateInCurrent = isQuestionAlreadyAsked(parsed.getQuestion(), inSession);
                        boolean duplicateInRecent = isQuestionAlreadyAsked(parsed.getQuestion(), recentQuestionsAcrossInterviews);

                        if (!duplicateInCurrent && !duplicateInRecent) {
                            recordQuestionAsked(parsed.getQuestion());
                            return parsed;
                        } else if (!duplicateInCurrent && attempt >= 2) {
                            recordQuestionAsked(parsed.getQuestion());
                            return parsed;
                        }
                    }
                } catch (Exception e) {
                    log.error("Failed to generate AI question on attempt {}: {}", attempt, e.getMessage());
                }
            }
        }

        AIQuestionResponse fallback = getFallbackQuestion(role, interviewType, difficulty, inSession);
        recordQuestionAsked(fallback.getQuestion());
        return fallback;
    }

    /**
     * Evaluate a candidate's answer against multiple dimensions (0-10) with strict input validation,
     * difficulty calibration, and line-by-line critique.
     */
    public AIEvaluationResponse evaluateAnswer(String question, String answerText, String role, String difficulty) {
        String validationError = validateAnswerInput(question, answerText);
        if (validationError != null) {
            return AIEvaluationResponse.builder()
                    .correctness(0.0)
                    .technicalDepth(0.0)
                    .relevance(0.0)
                    .communication(0.0)
                    .overallScore(0.0)
                    .strengths(List.of())
                    .missingConcepts(List.of("A meaningful technical response addressing the prompt"))
                    .feedback(String.format("No score awarded (0/10): %s The evaluator requires a meaningful technical explanation to award marks.", validationError))
                    .followUpQuestion("Would you like to try explaining the fundamental concept briefly?")
                    .build();
        }

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String prompt = String.format("""
                    You are a strict, fair, senior technical interviewer evaluating a candidate's response.
                    Role: %s
                    Difficulty: %s
                    Question Asked: "%s"
                    Candidate Answer: "%s"

                    CRITICAL EVALUATION & DIFFICULTY RUBRIC:
                    1. STRICT ZERO-MARK RULE:
                    - Meaningless text, filler ("ff", "asdf", "hello", "123", "don't know"), random characters, or completely unrelated answers MUST receive overallScore = 0/10.
                    - NEVER award marks simply because text was entered.

                    2. DIFFICULTY CALIBRATION:
                    - BEGINNER: Basic fundamentals in simple language. A simple, accurate explanation of fundamentals MUST receive high marks (8.5 - 10.0 / 10). Do not penalize for missing advanced edge cases or JVM internals.
                    - INTERMEDIATE: Requires explaining WHY and HOW. A mere shallow definition alone MUST NOT receive full marks (cap at 5.0 - 5.5 / 10). Full marks (8.0+) require explaining mechanisms, memory layout, or trade-offs.
                    - ADVANCED: Candidate must demonstrate deep architectural understanding, reasoning, trade-offs ("Why choose X over Y?"), concurrency, or performance considerations. Superficial answers MUST NOT exceed 4.5 / 10.

                    3. LINE-BY-LINE STATEMENT EVALUATION:
                    - Analyze every meaningful sentence or line in the answer.
                    - Determine if each statement is Correct, Partially Correct, or Incorrect.
                    - Heavily penalize false statements (e.g. claiming Java classes support multiple inheritance).

                    4. FEEDBACK FORMAT:
                    - In "feedback", include a structured "Line-by-Line Breakdown:" section detailing each line, followed by an overall critique.

                    Return ONLY valid JSON:
                    {
                      "correctness": number,
                      "technicalDepth": number,
                      "relevance": number,
                      "communication": number,
                      "overallScore": number,
                      "strengths": ["string"],
                      "missingConcepts": ["string"],
                      "feedback": "string",
                      "followUpQuestion": "string"
                    }
                    """, role, difficulty, question, answerText);

                String responseJson = callGeminiApi(prompt);
                return objectMapper.readValue(responseJson, AIEvaluationResponse.class);
            } catch (Exception e) {
                log.error("Failed to evaluate answer via Gemini API, falling back to heuristic evaluation: {}", e.getMessage());
            }
        }
        return getFallbackEvaluation(question, answerText, difficulty);
    }

    /**
     * Generate adaptive next question based on performance and weak areas with duplicate rejection.
     */
    public AIQuestionResponse generateAdaptiveFollowUpQuestion(String role, String nextDifficulty, int questionNumber,
                                                               String lastQuestion, String lastAnswer, List<String> weakTopics,
                                                               List<String> previousQuestions) {
        List<String> inSession = previousQuestions != null ? previousQuestions : Collections.emptyList();

        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            for (int attempt = 1; attempt <= 3; attempt++) {
                try {
                    String entropySeed = "adapt-" + System.currentTimeMillis() + "-" + (new Random().nextInt(100000));
                    String prompt = String.format("""
                        You are an intelligent adaptive technical interviewer.
                        Candidate Role: %s
                        Adapted Difficulty: %s
                        Question Number: %d
                        Last Question: "%s"
                        Candidate's Answer: "%s"
                        Weak Topics / Missing Concepts: %s
                        Random Entropy Token: %s

                        PREVIOUSLY ASKED IN THIS SESSION (STRICTLY DO NOT REPEAT):
                        %s

                        RECENTLY ASKED IN OTHER SESSIONS (DO NOT REPEAT):
                        %s

                        Rules:
                        - Adapt to the candidate's demonstrated skill level (%s).
                        - Test a completely DIFFERENT core topic within %s.
                        - Absolutely do NOT repeat or paraphrase any question listed above.
                        - Return ONLY valid JSON:
                        {
                          "question": "string",
                          "topic": "string",
                          "difficulty": "%s"
                        }
                        """,
                        role, nextDifficulty, questionNumber, lastQuestion, lastAnswer,
                        weakTopics != null ? weakTopics.toString() : "[]", entropySeed,
                        inSession.toString(), recentQuestionsAcrossInterviews.toString(),
                        nextDifficulty, role, nextDifficulty);

                    String responseJson = callGeminiApi(prompt);
                    AIQuestionResponse parsed = objectMapper.readValue(responseJson, AIQuestionResponse.class);

                    if (parsed.getQuestion() != null && parsed.getQuestion().trim().length() >= 15) {
                        boolean duplicateInCurrent = isQuestionAlreadyAsked(parsed.getQuestion(), inSession);
                        boolean duplicateInRecent = isQuestionAlreadyAsked(parsed.getQuestion(), recentQuestionsAcrossInterviews);

                        if (!duplicateInCurrent && !duplicateInRecent) {
                            recordQuestionAsked(parsed.getQuestion());
                            return parsed;
                        } else if (!duplicateInCurrent && attempt >= 2) {
                            recordQuestionAsked(parsed.getQuestion());
                            return parsed;
                        }
                    }
                } catch (Exception e) {
                    log.error("Failed to generate adaptive question via Gemini on attempt {}: {}", attempt, e.getMessage());
                }
            }
        }

        AIQuestionResponse fallback = getFallbackQuestion(role, "Technical", nextDifficulty, inSession);
        recordQuestionAsked(fallback.getQuestion());
        return fallback;
    }

    private void recordQuestionAsked(String q) {
        if (q != null && !q.isBlank()) {
            recentQuestionsAcrossInterviews.add(q);
            if (recentQuestionsAcrossInterviews.size() > 100) {
                Iterator<String> it = recentQuestionsAcrossInterviews.iterator();
                if (it.hasNext()) {
                    it.next();
                    it.remove();
                }
            }
        }
    }

    /**
     * Internal REST client to invoke Google Gemini Generative Language API
     */
    private String callGeminiApi(String prompt) throws Exception {
        String endpoint = String.format("%s/%s:generateContent?key=%s", geminiBaseUrl, geminiModel, geminiApiKey);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> textPart = Map.of("text", prompt);
        Map<String, Object> parts = Map.of("parts", List.of(textPart));
        Map<String, Object> contents = Map.of("contents", List.of(parts));
        Map<String, Object> generationConfig = Map.of("responseMimeType", "application/json");

        Map<String, Object> requestBody = new HashMap<>(contents);
        requestBody.put("generationConfig", generationConfig);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
        ResponseEntity<String> response = restTemplate.postForEntity(endpoint, entity, String.class);

        if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode candidates = root.path("candidates");
            if (candidates.isArray() && !candidates.isEmpty()) {
                String jsonText = candidates.get(0).path("content").path("parts").get(0).path("text").asText();
                return cleanJson(jsonText);
            }
        }
        throw new RuntimeException("Empty or malformed response from Gemini API");
    }

    private String cleanJson(String raw) {
        String trimmed = raw.trim();
        if (trimmed.startsWith("```json")) {
            trimmed = trimmed.substring(7);
        } else if (trimmed.startsWith("```")) {
            trimmed = trimmed.substring(3);
        }
        if (trimmed.endsWith("```")) {
            trimmed = trimmed.substring(0, trimmed.length() - 3);
        }
        return trimmed.trim();
    }

    /**
     * Fallback Question Selector with randomized shuffling, strict in-session deduplication,
     * recent session exclusion, and topic rotation.
     */
    public AIQuestionResponse getFallbackQuestion(String role, String interviewType, String difficulty, List<String> askedQuestions) {
        String category = "Java Developer";
        String normRole = (role != null ? role : "").toLowerCase();
        String normType = (interviewType != null ? interviewType : "").toLowerCase();

        if (normType.contains("hr") || normType.contains("behavioral")) category = "HR";
        else if (normType.contains("coding") || normType.contains("dsa")) category = "DSA";
        else if (normRole.contains("sql") || normRole.contains("data")) category = "SQL";

        List<AIQuestionResponse> bank = new ArrayList<>(QUESTION_BANKS.getOrDefault(category, QUESTION_BANKS.get("Java Developer")));
        Collections.shuffle(bank);

        // Strict: Filter out any question already asked in current session
        List<AIQuestionResponse> unaskedInSession = bank.stream()
                .filter(q -> !isQuestionAlreadyAsked(q.getQuestion(), askedQuestions))
                .collect(Collectors.toList());

        if (unaskedInSession.isEmpty()) {
            // Expand to all banks
            List<AIQuestionResponse> all = new ArrayList<>();
            QUESTION_BANKS.values().forEach(all::addAll);
            Collections.shuffle(all);
            unaskedInSession = all.stream()
                    .filter(q -> !isQuestionAlreadyAsked(q.getQuestion(), askedQuestions))
                    .collect(Collectors.toList());
        }

        if (unaskedInSession.isEmpty()) {
            return new AIQuestionResponse(
                String.format("In the context of %s, explain how you would design a scalable, fault-tolerant system architecture considering high availability and latency.", role),
                "System Architecture",
                difficulty
            );
        }

        // Secondary: Prefer questions not asked in recent sessions
        List<AIQuestionResponse> unaskedInRecent = unaskedInSession.stream()
                .filter(q -> !isQuestionAlreadyAsked(q.getQuestion(), recentQuestionsAcrossInterviews))
                .collect(Collectors.toList());

        List<AIQuestionResponse> pool = unaskedInRecent.size() >= 2 ? unaskedInRecent : unaskedInSession;

        // Topic rotation
        Set<String> askedTopics = new HashSet<>();
        if (askedQuestions != null) {
            for (String asked : askedQuestions) {
                for (AIQuestionResponse q : bank) {
                    if (areQuestionsDuplicate(q.getQuestion(), asked)) {
                        askedTopics.add(q.getTopic());
                    }
                }
            }
        }

        List<AIQuestionResponse> freshTopics = pool.stream()
                .filter(q -> !askedTopics.contains(q.getTopic()))
                .collect(Collectors.toList());

        List<AIQuestionResponse> topicPool = freshTopics.isEmpty() ? pool : freshTopics;

        // Difficulty matching
        List<AIQuestionResponse> matchingDiff = topicPool.stream()
                .filter(q -> q.getDifficulty().equalsIgnoreCase(difficulty))
                .collect(Collectors.toList());

        List<AIQuestionResponse> finalPool = matchingDiff.isEmpty() ? topicPool : matchingDiff;

        AIQuestionResponse selected = finalPool.get(new Random().nextInt(finalPool.size()));
        return new AIQuestionResponse(selected.getQuestion(), selected.getTopic(), difficulty);
    }

    public static String validateAnswerInput(String questionText, String answerText) {
        if (answerText == null || answerText.trim().isEmpty()) {
            return "No answer was provided (empty response).";
        }
        String trimmed = answerText.trim();
        if (trimmed.length() < 3) {
            return "Answer is too short to contain any valid technical explanation.";
        }
        if (trimmed.matches("^(.)\\1+$")) {
            return "Answer consists only of repeated characters.";
        }

        String normalized = trimmed.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").replaceAll("\\s+", " ").trim();
        Set<String> fillerPhrases = Set.of(
            "ff", "fff", "ffff", "asdf", "asdfg", "asdfgh", "qwerty", "qwer", "zxcv",
            "hello", "hi", "hey", "ok", "okay", "k", "no", "yes", "yup", "nope",
            "123", "1234", "12345", "xxxxx", "xxxx", "xxx", "idk", "i dont know",
            "dont know", "no idea", "skip", "pass", "test", "testing", "none",
            "nothing", "dunno", "haha", "nah", "bye", "blah", "abc", "xyz"
        );
        if (fillerPhrases.contains(normalized)) {
            return String.format("Answer is a non-response filler (\"%s\").", trimmed);
        }

        String[] tokens = normalized.split("\\s+");
        if (tokens.length >= 3) {
            Map<String, Long> freq = Arrays.stream(tokens)
                    .collect(Collectors.groupingBy(w -> w, Collectors.counting()));
            long maxCount = Collections.max(freq.values());
            if ((double) maxCount / tokens.length >= 0.70) {
                return "Answer consists of repeated meaningless text.";
            }
        }

        String lettersOnly = trimmed.replaceAll("[^a-zA-Z]", "");
        if (lettersOnly.length() >= 4) {
            long vowels = lettersOnly.toLowerCase().chars().filter(ch -> "aeiouy".indexOf(ch) >= 0).count();
            if ((double) vowels / lettersOnly.length() < 0.15) {
                return "Answer appears to be random keyboard characters or unpronounceable text.";
            }
        }

        Set<String> domainKeywords = Set.of(
            "java", "variable", "class", "object", "method", "loop", "array", "int", "double", "string",
            "inheritance", "polymorphism", "encapsulation", "interface", "hashmap", "list", "map", "set",
            "sql", "spring", "boot", "thread", "concurrency", "lock", "transaction", "node", "tree", "exception"
        );
        boolean hasDomainToken = Arrays.stream(tokens).anyMatch(domainKeywords::contains);
        boolean hasQuestionOverlap = Arrays.stream(normalizeQuestion(questionText).split("\\s+"))
                .filter(w -> w.length() > 3)
                .anyMatch(Arrays.asList(tokens)::contains);

        if (!hasDomainToken && !hasQuestionOverlap) {
            return "Answer does not contain any technical concepts or terms relevant to the question.";
        }

        return null; // Valid
    }

    private AIEvaluationResponse getFallbackEvaluation(String question, String answer, String difficulty) {
        String validationError = validateAnswerInput(question, answer);
        if (validationError != null) {
            return AIEvaluationResponse.builder()
                    .correctness(0.0)
                    .technicalDepth(0.0)
                    .relevance(0.0)
                    .communication(0.0)
                    .overallScore(0.0)
                    .strengths(List.of())
                    .missingConcepts(List.of("A meaningful technical response addressing the prompt"))
                    .feedback(String.format("No score awarded (0/10): %s The evaluator requires a meaningful technical explanation to award marks.", validationError))
                    .followUpQuestion("Would you like to try explaining the fundamental concept briefly?")
                    .build();
        }

        String lowerAnswer = answer.toLowerCase();
        List<String> falseClaims = new ArrayList<>();
        if (lowerAnswer.matches(".*multiple inheritance.*(using|with|via).*classes.*")) {
            falseClaims.add("Java does NOT support multiple inheritance with classes; it is achieved through interfaces.");
        }
        if (lowerAnswer.contains("strings are mutable")) {
            falseClaims.add("Strings in Java are immutable; their values cannot be changed in place.");
        }
        if (lowerAnswer.matches(".*hashmap.*(maintains|preserves).*order.*")) {
            falseClaims.add("HashMap does not guarantee insertion order; LinkedHashMap must be used instead.");
        }

        String[] sentences = answer.split("(?<=[.!?\\n])\\s+");
        List<String> lineBreakdown = new ArrayList<>();
        int correctCount = 0;

        for (int i = 0; i < sentences.length; i++) {
            String s = sentences[i].trim();
            if (s.isEmpty()) continue;
            boolean isFalse = false;
            for (String fc : falseClaims) {
                if (fc.toLowerCase().contains("classes") && s.toLowerCase().contains("multiple inheritance") && s.toLowerCase().contains("classes")) {
                    isFalse = true;
                    break;
                }
            }
            if (isFalse) {
                lineBreakdown.add(String.format("• Line %d: ✗ Incorrect — False claim detected.", i + 1));
            } else {
                correctCount++;
                lineBreakdown.add(String.format("• Line %d: ✓ Correct — Factually aligned statement.", i + 1));
            }
        }

        double correctnessMark = Math.min(3.0, correctCount * 1.5) - (falseClaims.size() * 1.5);
        correctnessMark = Math.max(0.0, correctnessMark);
        double depthMark = Math.min(2.5, correctCount >= 2 ? 2.0 : 1.0) - (falseClaims.size() * 0.5);
        depthMark = Math.max(0.0, depthMark);
        double relevanceMark = correctCount > 0 ? 2.0 : 0.8;
        double communicationMark = 1.0;
        double exampleMark = lowerAnswer.contains("for example") || lowerAnswer.contains("int ") ? 1.0 : 0.0;

        double totalScore = relevanceMark + correctnessMark + depthMark + communicationMark + exampleMark;

        String diff = (difficulty != null ? difficulty : "Intermediate").toLowerCase();
        if (diff.equals("beginner")) {
            if (correctCount >= 1 && falseClaims.isEmpty()) {
                totalScore = exampleMark > 0 ? 9.5 : 8.5;
            }
        } else if (diff.equals("intermediate")) {
            boolean hasMechanism = lowerAnswer.contains("because") || lowerAnswer.contains("how") || lowerAnswer.contains("internal") || lowerAnswer.contains("mechanism") || lowerAnswer.contains("collision");
            if (!hasMechanism && totalScore > 5.5) {
                totalScore = 5.5;
            }
        } else if (diff.equals("advanced")) {
            boolean hasAdvanced = lowerAnswer.contains("concurrency") || lowerAnswer.contains("trade-off") || lowerAnswer.contains("performance") || lowerAnswer.contains("lock") || lowerAnswer.contains("isolation");
            if (!hasAdvanced && totalScore > 4.5) {
                totalScore = 4.5;
            }
        }

        totalScore = Math.max(0.0, Math.min(10.0, Math.round(totalScore * 10.0) / 10.0));

        StringBuilder feedbackBuilder = new StringBuilder();
        if (!lineBreakdown.isEmpty()) {
            feedbackBuilder.append("Line-by-Line Breakdown:\n");
            for (String lb : lineBreakdown) {
                feedbackBuilder.append(lb).append("\n");
            }
            feedbackBuilder.append("\nOverall Assessment: ");
        }

        if (!falseClaims.isEmpty()) {
            feedbackBuilder.append("Answer contains factually incorrect statements (").append(String.join("; ", falseClaims)).append(").");
        } else if (totalScore >= 8.5) {
            feedbackBuilder.append(String.format("Outstanding response matching %s difficulty expectations.", difficulty));
        } else {
            feedbackBuilder.append("Good foundation demonstrated, but could benefit from explaining the underlying mechanism and practical examples.");
        }

        return AIEvaluationResponse.builder()
                .correctness(Math.round((correctnessMark / 3.0 * 10.0) * 10.0) / 10.0)
                .technicalDepth(Math.round((depthMark / 2.5 * 10.0) * 10.0) / 10.0)
                .relevance(Math.round((relevanceMark / 2.0 * 10.0) * 10.0) / 10.0)
                .communication(Math.round((communicationMark * 10.0) * 10.0) / 10.0)
                .overallScore(totalScore)
                .strengths(correctCount > 0 ? List.of("Addressed core technical prompt logically") : List.of())
                .missingConcepts(totalScore < 8.0 ? List.of("Underlying architectural mechanisms and practical trade-offs") : List.of())
                .feedback(feedbackBuilder.toString())
                .followUpQuestion("How would this perform under a high-concurrency production load?")
                .build();
    }
}
