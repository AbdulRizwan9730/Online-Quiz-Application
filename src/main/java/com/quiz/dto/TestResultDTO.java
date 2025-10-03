package com.quiz.dto;

import java.time.LocalDateTime;
import java.util.List;

public class TestResultDTO {
    private Long testAttemptId;
    private String userName;
    private String userEmail;
    private String quizTitle;
    private LocalDateTime startTime;
    private LocalDateTime submissionTime;
    private Integer timeTakenMinutes;
    private Double totalScore;
    private Double maxScore;
    private Double percentageScore;
    private List<UserAnswerResultDTO> answers;

    public TestResultDTO() {}

    // Getters and Setters
    public Long getTestAttemptId() {
        return testAttemptId;
    }

    public void setTestAttemptId(Long testAttemptId) {
        this.testAttemptId = testAttemptId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getQuizTitle() {
        return quizTitle;
    }

    public void setQuizTitle(String quizTitle) {
        this.quizTitle = quizTitle;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getSubmissionTime() {
        return submissionTime;
    }

    public void setSubmissionTime(LocalDateTime submissionTime) {
        this.submissionTime = submissionTime;
    }

    public Integer getTimeTakenMinutes() {
        return timeTakenMinutes;
    }

    public void setTimeTakenMinutes(Integer timeTakenMinutes) {
        this.timeTakenMinutes = timeTakenMinutes;
    }

    public Double getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(Double totalScore) {
        this.totalScore = totalScore;
    }

    public Double getMaxScore() {
        return maxScore;
    }

    public void setMaxScore(Double maxScore) {
        this.maxScore = maxScore;
    }

    public Double getPercentageScore() {
        return percentageScore;
    }

    public void setPercentageScore(Double percentageScore) {
        this.percentageScore = percentageScore;
    }

    public List<UserAnswerResultDTO> getAnswers() {
        return answers;
    }

    public void setAnswers(List<UserAnswerResultDTO> answers) {
        this.answers = answers;
    }
}
