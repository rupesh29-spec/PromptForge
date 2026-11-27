package com.promptforge.repository;

import com.promptforge.model.PromptOptimizationRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PromptOptimizationRepository extends JpaRepository<PromptOptimizationRecord, String> {

    List<PromptOptimizationRecord> findTop30ByOrderByCreatedAtDesc();
}
