package com.quiz.dto;

import java.util.List;

public class TestSubmissionRequest {
    private String sessionId;
    private List<UserAnswerRequest> answers;

    public TestSubmissionRequest() {}

    public TestSubmissionRequest(String sessionId, List<UserAnswerRequest> answers) {
        this.sessionId = sessionId;
        this.answers = answers;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public List<UserAnswerRequest> getAnswers() {
        return answers;
    }

    public void setAnswers(List<UserAnswerRequest> answers) {
        this.answers = answers;
    }
}
