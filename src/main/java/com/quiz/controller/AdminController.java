package com.quiz.controller;

import com.quiz.dto.QuestionDTO;
import com.quiz.dto.QuizDTO;
import com.quiz.entity.Admin;
import com.quiz.service.AdminService;
import com.quiz.service.QuizService;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AdminController {

    @Autowired
    private QuizService quizService;

    @Autowired
    private AdminService adminService;

    private Admin getCurrentAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        return adminService.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
    }

    // Quiz Management
    @PostMapping("/quizzes")
    public ResponseEntity<QuizDTO> createQuiz(@Valid @RequestBody QuizDTO quizDTO) {
        Admin admin = getCurrentAdmin();
        QuizDTO createdQuiz = quizService.createQuiz(quizDTO, admin);
        return ResponseEntity.ok(createdQuiz);
    }

    @GetMapping("/quizzes")
    public ResponseEntity<List<QuizDTO>> getQuizzes() {
        Admin admin = getCurrentAdmin();
        List<QuizDTO> quizzes = quizService.getQuizzesByAdmin(admin);
        return ResponseEntity.ok(quizzes);
    }

    @GetMapping("/quizzes/{quizId}")
    public ResponseEntity<QuizDTO> getQuiz(@PathVariable Long quizId) {
        Admin admin = getCurrentAdmin();
        QuizDTO quiz = quizService.getQuizById(quizId, admin);
        return ResponseEntity.ok(quiz);
    }

    @PutMapping("/quizzes/{quizId}")
    public ResponseEntity<QuizDTO> updateQuiz(@PathVariable Long quizId, 
                                            @Valid @RequestBody QuizDTO quizDTO) {
        Admin admin = getCurrentAdmin();
        QuizDTO updatedQuiz = quizService.updateQuiz(quizId, quizDTO, admin);
        return ResponseEntity.ok(updatedQuiz);
    }

    @DeleteMapping("/quizzes/{quizId}")
    public ResponseEntity<?> deleteQuiz(@PathVariable Long quizId) {
        Admin admin = getCurrentAdmin();
        quizService.deleteQuiz(quizId, admin);
        return ResponseEntity.ok("Quiz deleted successfully");
    }

    // Question Management
    @PostMapping("/quizzes/{quizId}/questions")
    public ResponseEntity<QuestionDTO> addQuestion(@PathVariable Long quizId, 
                                                 @Valid @RequestBody QuestionDTO questionDTO) {
        Admin admin = getCurrentAdmin();
        QuestionDTO createdQuestion = quizService.addQuestion(quizId, questionDTO, admin);
        return ResponseEntity.ok(createdQuestion);
    }

    @PutMapping("/quizzes/{quizId}/questions/{questionId}")
    public ResponseEntity<QuestionDTO> updateQuestion(@PathVariable Long quizId, 
                                                    @PathVariable Long questionId,
                                                    @Valid @RequestBody QuestionDTO questionDTO) {
        Admin admin = getCurrentAdmin();
        QuestionDTO updatedQuestion = quizService.updateQuestion(quizId, questionId, questionDTO, admin);
        return ResponseEntity.ok(updatedQuestion);
    }

    @DeleteMapping("/quizzes/{quizId}/questions/{questionId}")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long quizId, @PathVariable Long questionId) {
        Admin admin = getCurrentAdmin();
        quizService.deleteQuestion(quizId, questionId, admin);
        return ResponseEntity.ok("Question deleted successfully");
    }

    @GetMapping("/profile")
    public ResponseEntity<Admin> getProfile() {
        Admin admin = getCurrentAdmin();
        // Remove sensitive information
        admin.setPassword(null);
        return ResponseEntity.ok(admin);
    }
}
