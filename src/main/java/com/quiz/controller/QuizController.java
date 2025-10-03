package com.quiz.controller;

import com.quiz.dto.TestResultDTO;
import com.quiz.dto.TestSubmissionRequest;
import com.quiz.dto.UserAccessRequest;
import com.quiz.entity.Admin;
import com.quiz.entity.Quiz;
import com.quiz.service.AdminService;
import com.quiz.service.QuizService;
import com.quiz.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/quiz")
@CrossOrigin(origins = "*", maxAge = 3600)
public class QuizController {

    @Autowired
    private UserService userService;
    @Autowired
    private QuizService quizService;
    
    @Autowired
    private AdminService adminService;
    @PostMapping("/access/{shareLink}")
    public ResponseEntity<Map<String, Object>> accessQuiz(@PathVariable String shareLink,
                                                         @Valid @RequestBody UserAccessRequest request) {
        try {
            Map<String, Object> response = userService.accessQuiz(shareLink, request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/submit/{shareLink}")
    public ResponseEntity<?> submitTest(@PathVariable String shareLink,
                                      @Valid @RequestBody TestSubmissionRequest request) {
        try {
            TestResultDTO result = userService.submitTest(shareLink, request);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/result/{testAttemptId}")
    public ResponseEntity<?> getTestResult(@PathVariable Long testAttemptId,
                                         @RequestParam String sessionId) {
        try {
            TestResultDTO result = userService.getTestResult(sessionId, testAttemptId);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    @GetMapping("/admin/{quizId}/attempts/completed")
    public ResponseEntity<?> getCompletedAttemptsByQuiz(@PathVariable Long quizId) {
        // Get current admin from security context
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        Admin admin = adminService.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        // Fetch quiz and validate admin
        Quiz quiz = quizService.getQuizByIdForAdmin(quizId, admin);

        // Fetch completed test attempts
        List<TestResultDTO> completedAttempts = userService.getCompletedAttemptsByQuiz(quiz);
        return ResponseEntity.ok(completedAttempts);
    }

}
