
package com.example.incident_management.repository;

import com.example.incident_management.entity.IncidentActivity;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IncidentActivityRepository
        extends JpaRepository<IncidentActivity, Long> {

    // Get all activities for a particular incident
    List<IncidentActivity> findByIncident_IdOrderByCreatedAtDesc(
            Long incidentId
    );

}
