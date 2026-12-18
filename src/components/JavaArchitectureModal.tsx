import React, { useState } from 'react';
import { 
  X, 
  Code2, 
  Database, 
  Layers, 
  ShieldCheck, 
  Cpu, 
  Copy, 
  Check, 
  FileCode, 
  Terminal,
  BookOpen
} from 'lucide-react';

interface JavaArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JavaArchitectureModal: React.FC<JavaArchitectureModalProps> = ({
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'schema' | 'aiservice' | 'controller' | 'pom'>('overview');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const copyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const codeSnippets: Record<string, string> = {
    overview: `// ==========================================
// INTERVIEWAI - SYSTEM ARCHITECTURE
// Java 17+ • Spring Boot 3.x • MySQL 8 • Gemini AI
// ==========================================

+-----------------------+
|  Client Web Frontend  |  React 19 / Modern HTML5 + TS
+-----------+-----------+
            | REST API (JSON)
            v
+-----------------------+
| Spring Boot 3 Gateway |  Security (BCrypt) + Controller Layer
+-----------+-----------+
            |
    +-------+-------+
    |               |
    v               v
+-------+       +-------+
| MySQL |       | Gemini|  Dedicated AIService.java
| (JPA) |       |  AI   |  Adaptive Rubric & Questions
+-------+       +-------+`,

    schema: `-- ==========================================
-- MySQL 8.0 DDL SCHEMA (backend/src/main/resources/schema.sql)
-- ==========================================

CREATE DATABASE IF NOT EXISTS interviewai_db;
USE interviewai_db;

-- 1. Users Table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    target_role VARCHAR(100) DEFAULT 'Software Engineer',
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Interviews Table
CREATE TABLE interviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    role VARCHAR(100) NOT NULL,
    interview_type VARCHAR(50) NOT NULL,
    difficulty VARCHAR(50) NOT NULL,
    current_difficulty VARCHAR(50) NOT NULL,
    total_questions INT NOT NULL DEFAULT 5,
    score INT DEFAULT 0,
    status ENUM('IN_PROGRESS', 'COMPLETED', 'ABANDONED') DEFAULT 'IN_PROGRESS',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Questions Table
CREATE TABLE questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    interview_id BIGINT NOT NULL,
    question_text TEXT NOT NULL,
    topic VARCHAR(100) NOT NULL,
    difficulty VARCHAR(50) NOT NULL,
    question_number INT NOT NULL,
    FOREIGN KEY (interview_id) REFERENCES interviews(id) ON DELETE CASCADE
);

-- 4. Answers Table
CREATE TABLE answers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    question_id BIGINT NOT NULL UNIQUE,
    answer_text LONGTEXT NOT NULL,
    correctness DECIMAL(4,2),
    technical_depth DECIMAL(4,2),
    relevance DECIMAL(4,2),
    communication DECIMAL(4,2),
    overall_score DECIMAL(4,2),
    feedback TEXT,
    strengths_json JSON,
    missing_concepts_json JSON,
    follow_up_question TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);`,

    aiservice: `// ==========================================
// AIService.java (backend/src/main/java/com/interviewai/service/AIService.java)
// Dedicated Gemini AI integration with 4-dimensional evaluation & adaptive logic
// ==========================================

package com.interviewai.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewai.dto.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class AIService {

    @Value("\${gemini.api.key}")
    private String geminiApiKey;

    @Value("\${gemini.api.model:gemini-3.8-flash}")
    private String geminiModel;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = new RestTemplate();

    public AIQuestionResponse generateQuestion(String role, String type, String difficulty, int num) {
        String prompt = String.format("""
            You are an elite technical interviewer.
            Candidate Role: %s
            Interview Type: %s
            Difficulty: %s
            Question Number: %d
            
            Generate one rigorous conceptual question. Return ONLY valid JSON:
            { "question": "string", "topic": "string", "difficulty": "%s" }
            """, role, type, difficulty, num, difficulty);

        return callGemini(prompt, AIQuestionResponse.class);
    }

    public AIEvaluationResponse evaluateAnswer(String question, String answer, String role, String difficulty) {
        String prompt = String.format("""
            Evaluate candidate's technical answer.
            Role: %s | Question: "%s" | Answer: "%s"
            
            Score 0-10 on correctness, technicalDepth, relevance, communication, overallScore.
            Return strengths, missingConcepts, feedback, and 1 followUpQuestion.
            """, role, question, answer);

        return callGemini(prompt, AIEvaluationResponse.class);
    }
}`,

    controller: `// ==========================================
// InterviewController.java (backend/src/main/java/com/interviewai/controller/)
// Clean layered Spring Boot REST Controller
// ==========================================

package com.interviewai.controller;

import com.interviewai.dto.*;
import com.interviewai.entity.Interview;
import com.interviewai.service.InterviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping
    public ResponseEntity<Interview> createInterview(@Valid @RequestBody InterviewCreateRequest request) {
        return ResponseEntity.status(201).body(interviewService.startInterview(1L, request));
    }

    @PostMapping("/{id}/answer")
    public ResponseEntity<?> submitAnswer(@PathVariable Long id, @Valid @RequestBody AnswerSubmitRequest req) {
        return ResponseEntity.ok(interviewService.submitAnswer(id, req));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<Interview> completeInterview(@PathVariable Long id) {
        return ResponseEntity.ok(interviewService.completeInterview(id));
    }
}`,

    pom: `<!-- ========================================== -->
<!-- Maven pom.xml (backend/pom.xml) -->
<!-- Spring Boot 3.2.4, JPA, Spring Security, MySQL -->
<!-- ========================================== -->

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.2.4</version>
  </parent>
  <groupId>com.interviewai</groupId>
  <artifactId>interviewai-backend</artifactId>
  <version>1.0.0</version>

  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-security</artifactId>
    </dependency>
    <dependency>
      <groupId>com.mysql</groupId>
      <artifactId>mysql-connector-j</artifactId>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.projectlombok</groupId>
      <artifactId>lombok</artifactId>
    </dependency>
  </dependencies>
</project>`
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-3xl flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>Java Spring Boot 3 & MySQL Architecture</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                  Production Source Ready
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Inspect complete backend controllers, JPA entities, AIService, and database schema in <code className="text-indigo-400">/backend</code>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 px-6 pt-4 border-b border-slate-800 bg-slate-900/60 overflow-x-auto">
          {[
            { id: 'overview', label: 'Architecture & Flow', icon: Layers },
            { id: 'schema', label: 'MySQL Schema (schema.sql)', icon: Database },
            { id: 'aiservice', label: 'AIService.java', icon: Cpu },
            { id: 'controller', label: 'InterviewController.java', icon: FileCode },
            { id: 'pom', label: 'Maven pom.xml', icon: Terminal }
          ].map((t) => {
            const Icon = t.icon;
            const isSelected = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-t-xl text-xs font-semibold whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-indigo-500 text-white bg-slate-950/80'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 p-6 overflow-y-auto font-mono text-xs text-slate-300 bg-slate-950/90 relative">
          <button
            onClick={() => copyCode(codeSnippets[activeTab])}
            className="absolute top-8 right-8 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-sans font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>

          <pre className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 overflow-x-auto text-[11px] leading-relaxed">
            <code>{codeSnippets[activeTab]}</code>
          </pre>
        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Files located in <code className="text-indigo-400 font-mono">/backend/src/main/java/com/interviewai/</code></span>
          </div>

          <div className="text-[11px] font-mono text-slate-400">
            Run with: <code className="text-white bg-slate-800 px-2 py-0.5 rounded">mvn spring-boot:run</code>
          </div>
        </div>

      </div>
    </div>
  );
};
