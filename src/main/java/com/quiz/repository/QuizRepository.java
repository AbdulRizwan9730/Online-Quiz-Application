package com.quiz.repository;

import com.quiz.entity.Admin;
import com.quiz.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByAdminAndIsActiveTrue(Admin admin);
    List<Quiz> findByAdmin(Admin admin);
    Optional<Quiz> findByShareLink(String shareLink);
    Optional<Quiz> findByIdAndAdmin(Long id, Admin admin);
    
    @Query("SELECT q FROM Quiz q WHERE q.admin = :admin AND q.isActive = true ORDER BY q.createdAt DESC")
    List<Quiz> findActiveQuizzesByAdmin(@Param("admin") Admin admin);
}
