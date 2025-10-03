package com.quiz.enums;

public enum QuizType {
    OBJECTIVE("Objective"),
    SUBJECTIVE("Subjective");

    private final String displayName;

    QuizType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
