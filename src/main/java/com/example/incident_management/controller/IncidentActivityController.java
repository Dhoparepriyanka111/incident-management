
package com.example.incident_management.controller;

import com.example.incident_management.dto.CreateIncidentActivityRequest;
import com.example.incident_management.entity.IncidentActivity;
import com.example.incident_management.service.IncidentActivityService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incidents/{incidentId}/activities")
@CrossOrigin(origins = "http://localhost:4200")
public class IncidentActivityController {

    private final IncidentActivityService activityService;

    public IncidentActivityController(
            IncidentActivityService activityService) {
        this.activityService = activityService;
    }

    // Add activity to an incident
    @PostMapping
    public IncidentActivity addActivity(
            @PathVariable Long incidentId,
            @Valid @RequestBody CreateIncidentActivityRequest request) {

        return activityService.addActivity(
                incidentId,
                request.getActivityType(),
                request.getDescription(),
                request.getOldValue(),
                request.getNewValue(),
                request.getPerformedBy()
        );
    }

    // Get activity history for an incident
    @GetMapping
    public List<IncidentActivity> getActivities(
            @PathVariable Long incidentId) {

        return activityService.getActivitiesByIncidentId(incidentId);
    }

}
