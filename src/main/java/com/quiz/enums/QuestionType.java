package com.quiz.enums;

public enum QuestionType {
    TRUE_FALSE("True/False"),
    SINGLE_CORRECT("Single Correct Option"),
    MULTIPLE_CORRECT("Multiple Correct Options"),
    SUBJECTIVE("Subjective");

    private final String displayName;

    QuestionType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
