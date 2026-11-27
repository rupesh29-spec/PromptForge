package com.promptforge.repository;

import com.promptforge.model.GeneratedImageRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GeneratedImageRepository extends JpaRepository<GeneratedImageRecord, String> {

    List<GeneratedImageRecord> findTop60ByOrderByCreatedAtDesc();

    List<GeneratedImageRecord> findByOptimizationRefIdOrderByCreatedAtAsc(String optimizationRefId);
}
