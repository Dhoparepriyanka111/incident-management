
package com.example.incident_management.service;

import com.example.incident_management.entity.Incident;
import com.example.incident_management.entity.IncidentActivity;

import com.example.incident_management.repository.IncidentRepository;
import com.example.incident_management.repository.IncidentActivityRepository;

import com.example.incident_management.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class IncidentActivityService {

    private final IncidentActivityRepository activityRepository;
    private final IncidentRepository incidentRepository;

    public IncidentActivityService(
            IncidentActivityRepository activityRepository,
            IncidentRepository incidentRepository) {

        this.activityRepository = activityRepository;
        this.incidentRepository = incidentRepository;
    }

    // Add activity for an incident
    public IncidentActivity addActivity(
            Long incidentId,
            String activityType,
            String description,
            String oldValue,
            String newValue,
            String performedBy) {

        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Incident not found with id: " + incidentId
                        )
                );

        IncidentActivity activity = new IncidentActivity();

        activity.setIncident(incident);
        activity.setActivityType(activityType);
        activity.setDescription(description);
        activity.setOldValue(oldValue);
        activity.setNewValue(newValue);
        activity.setPerformedBy(performedBy);

        return activityRepository.save(activity);
    }

    // Get activity history for an incident
    public List<IncidentActivity> getActivitiesByIncidentId(
            Long incidentId) {

        if (!incidentRepository.existsById(incidentId)) {
            throw new ResourceNotFoundException(
                    "Incident not found with id: " + incidentId
            );
        }

        return activityRepository
                .findByIncident_IdOrderByCreatedAtDesc(incidentId);
    }

}
