package com.quiz.repository;

import com.quiz.entity.Question;
import com.quiz.entity.TestAttempt;
import com.quiz.entity.UserAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserAnswerRepository extends JpaRepository<UserAnswer, Long> {
    List<UserAnswer> findByTestAttempt(TestAttempt testAttempt);
    Optional<UserAnswer> findByTestAttemptAndQuestion(TestAttempt testAttempt, Question question);
}
