# InterviewAI — Intelligent AI Interview Platform
> **"Practice smarter. Interview better."**

A full-stack, enterprise-grade AI technical interview simulation platform built with **Java 17+, Spring Boot 3.x, Hibernate / JPA, MySQL, Spring Security (BCrypt), and Google Gemini AI**.

---

## 🏛 1. High-Level Architecture

```
                 +-----------------------------------+
                 |        Client Web Frontend        |
                 | (React 19 / Modern HTML5 + TS/JS) |
                 +-----------------+-----------------+
                                   | REST API (JSON)
                                   v
                 +-----------------------------------+
                 |    Spring Boot 3.x REST Gateway   |
                 | (Spring Security + BCrypt + JWT)  |
                 +-----------------+-----------------+
                                   |
         +-------------------------+-------------------------+
         |                                                   |
         v                                                   v
+------------------+                               +-------------------+
|  MySQL Database  |                               |   Google Gemini   |
| (JPA / Hibernate)|                               |    Generative AI  |
| - Users          |                               | - Question Gen    |
| - Interviews     |                               | - Rubric Scoring  |
| - Questions      |                               | - Adaptive Logic  |
| - Answers        |                               | - Final Reports   |
+------------------+                               +-------------------+
```

---

## 🗄 2. Database ER Diagram & Relationships

- **`User` (1) ───< (M) `Interview`**: Each candidate profile owns multiple historical interview sessions.
- **`Interview` (1) ───< (M) `Question`**: An interview contains ordered adaptive questions generated sequentially.
- **`Question` (1) ─── (1) `Answer`**: Every question has a single evaluation record with detailed scores (0-10), strengths, and missing concepts.

```
+--------------------+       +----------------------+       +--------------------+
|       users        |       |      interviews      |       |     questions      |
+--------------------+       +----------------------+       +--------------------+
| id (PK)            | 1   M | id (PK)              | 1   M | id (PK)            |
| name               |<----->| user_id (FK)         |<----->| interview_id (FK)  |
| email (UNIQUE)     |       | role                 |       | question_text      |
| password_hash      |       | interview_type       |       | topic              |
| target_role        |       | difficulty           |       | difficulty         |
| created_at         |       | current_difficulty   |       | question_number    |
+--------------------+       | total_questions      |       +---------+----------+
                             | score                |                 | 1
                             | status               |                 |
                             | started_at           |                 v 1
                             | completed_at         |       +--------------------+
                             +----------------------+       |      answers       |
                                                            +--------------------+
                                                            | id (PK)            |
                                                            | question_id (FK)   |
                                                            | answer_text        |
                                                            | correctness (0-10) |
                                                            | technical_depth    |
                                                            | relevance          |
                                                            | communication      |
                                                            | overall_score      |
                                                            | feedback           |
                                                            | strengths_json     |
                                                            | missing_concepts   |
                                                            | follow_up_question |
                                                            +--------------------+
```

---

## 📂 3. Spring Boot Folder Structure

```
backend/
├── pom.xml
├── README.md
└── src/
    └── main/
        ├── resources/
        │   ├── application.properties
        │   └── schema.sql
        └── java/com/interviewai/
            ├── InterviewAiApplication.java
            ├── config/
            │   └── SecurityConfig.java
            ├── controller/
            │   ├── AuthController.java
            │   ├── InterviewController.java
            │   ├── PerformanceController.java
            │   └── ProfileController.java
            ├── dto/
            │   ├── AIQuestionResponse.java
            │   ├── AIEvaluationResponse.java
            │   ├── AuthRequest.java
            │   ├── AuthResponse.java
            │   ├── RegisterRequest.java
            │   ├── InterviewCreateRequest.java
            │   └── AnswerSubmitRequest.java
            ├── entity/
            │   ├── User.java
            │   ├── Interview.java
            │   ├── Question.java
            │   ├── Answer.java
            │   └── InterviewStatus.java
            ├── exception/
            │   ├── GlobalExceptionHandler.java
            │   └── ResourceNotFoundException.java
            ├── repository/
            │   ├── UserRepository.java
            │   ├── InterviewRepository.java
            │   ├── QuestionRepository.java
            │   └── AnswerRepository.java
            └── service/
                ├── AIService.java
                ├── InterviewService.java
                └── UserService.java
```

---

## ⚡ 4. REST API Specification

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new user with BCrypt hashed password |
| `POST` | `/api/auth/login` | Authenticate user and receive JWT bearer token |
| `GET` | `/api/profile` | Retrieve active candidate profile |
| `PUT` | `/api/profile` | Update profile information and target role |
| `POST` | `/api/interviews` | Initialize interview session & generate Q1 |
| `GET` | `/api/interviews` | List all past interviews for candidate |
| `GET` | `/api/interviews/{id}` | Get full interview transcript with Q&A |
| `POST` | `/api/interviews/{id}/answer` | Submit answer -> AI rubric score -> Adaptive Q |
| `POST` | `/api/interviews/{id}/complete` | Finish interview & compile final report |
| `GET` | `/api/performance` | Return aggregated analytics, score history & charts |

---

## 🤖 5. AI Interaction & Adaptive Engine

1. **Question Generation**:
   The `AIService` issues a structured role prompt to Gemini (`gemini-3.8-flash`). It requests conceptual problem statements testing architecture, design, and concurrency, returning strict JSON.
2. **Four-Dimensional Answer Evaluation**:
   Candidate answers are scored on:
   - **Correctness** (0-10)
   - **Technical Depth** (0-10)
   - **Relevance** (0-10)
   - **Communication** (0-10)
   - **Overall Score** (0-10)
   Together with specific strengths, missing technical concepts, and an intelligent follow-up question.
3. **Adaptive Difficulty Engine**:
   - `Overall Score >= 8.0` ➔ Calibrate to higher difficulty (e.g., *Intermediate* ➔ *Advanced*).
   - `5.0 <= Overall Score < 8.0` ➔ Maintain current difficulty level.
   - `Overall Score < 5.0` ➔ Gracefully ease difficulty to reinforce basics.
4. **Final Comprehensive Report**:
   Compiles category breakdowns (Technical Knowledge, Problem Solving, Communication, Technical Depth), high-impact strengths, weaknesses, and a personalized hiring committee summary.

---

## 🚀 6. How to Run Locally

### Prerequisites
- Java 17 or higher (`java -version`)
- Maven 3.8+ (`mvn -version`)
- MySQL 8.0+ running on port 3306

### Steps
1. **Set up MySQL Database**:
   ```sql
   CREATE DATABASE interviewai_db;
   ```
2. **Set Environment Variables**:
   ```bash
   export GEMINI_API_KEY="your-gemini-api-key"
   export MYSQL_PASSWORD="your-mysql-password"
   ```
3. **Run Spring Boot**:
   ```bash
   cd backend
   mvn clean spring-boot:run
   ```
4. **Access the API**:
   API will be live at `http://localhost:8080/api`.
