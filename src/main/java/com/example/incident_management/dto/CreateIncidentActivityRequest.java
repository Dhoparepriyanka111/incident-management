
package com.example.incident_management.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CreateIncidentActivityRequest {

    @NotBlank(message = "Activity type is required")
    @Size(max = 40)
    private String activityType;

    @NotBlank(message = "Description is required")
    @Size(max = 2000)
    private String description;

    @Size(max = 255)
    private String oldValue;

    @Size(max = 255)
    private String newValue;

    @Size(max = 100)
    private String performedBy;

    public CreateIncidentActivityRequest() {
    }

    public String getActivityType() {
        return activityType;
    }

    public void setActivityType(String activityType) {
        this.activityType = activityType;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getOldValue() {
        return oldValue;
    }

    public void setOldValue(String oldValue) {
        this.oldValue = oldValue;
    }

    public String getNewValue() {
        return newValue;
    }

    public void setNewValue(String newValue) {
        this.newValue = newValue;
    }

    public String getPerformedBy() {
        return performedBy;
    }

    public void setPerformedBy(String performedBy) {
        this.performedBy = performedBy;
    }

}
