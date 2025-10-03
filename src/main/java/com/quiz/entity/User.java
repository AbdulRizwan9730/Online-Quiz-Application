package com.quiz.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    @NotBlank(message = "Name is required")
    private String name;

    @Column(nullable = false)
    @Email(message = "Email should be valid")
    @NotBlank(message = "Email is required")
    private String email;

    @Column(name = "session_id", unique = true)
    private String sessionId;

    @Column(name = "is_session_active")
    private Boolean isSessionActive = true;

    @Column(name = "session_created_at")
    private LocalDateTime sessionCreatedAt;

    @Column(name = "session_expires_at")
    private LocalDateTime sessionExpiresAt;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<TestAttempt> testAttempts;

    @PrePersist
    protected void onCreate() {
        sessionCreatedAt = LocalDateTime.now();
        // Set session expiry to 24 hours from creation
        sessionExpiresAt = LocalDateTime.now().plusHours(24);
    }

    // Constructors
    public User() {}

    public User(String name, String email, String sessionId) {
        this.name = name;
        this.email = email;
        this.sessionId = sessionId;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public Boolean getIsSessionActive() {
        return isSessionActive;
    }

    public void setIsSessionActive(Boolean isSessionActive) {
        this.isSessionActive = isSessionActive;
    }

    public LocalDateTime getSessionCreatedAt() {
        return sessionCreatedAt;
    }

    public void setSessionCreatedAt(LocalDateTime sessionCreatedAt) {
        this.sessionCreatedAt = sessionCreatedAt;
    }

    public LocalDateTime getSessionExpiresAt() {
        return sessionExpiresAt;
    }

    public void setSessionExpiresAt(LocalDateTime sessionExpiresAt) {
        this.sessionExpiresAt = sessionExpiresAt;
    }

    public List<TestAttempt> getTestAttempts() {
        return testAttempts;
    }

    public void setTestAttempts(List<TestAttempt> testAttempts) {
        this.testAttempts = testAttempts;
    }

    public boolean isSessionExpired() {
        return LocalDateTime.now().isAfter(sessionExpiresAt) || !isSessionActive;
    }
}
