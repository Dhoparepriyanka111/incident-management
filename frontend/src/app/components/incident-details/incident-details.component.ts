
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { IncidentService } from '../../services/incident.service';
import { Incident } from '../../models/incident.model';
import { IncidentActivity } from '../../models/incident-activity.model';

@Component({
  selector: 'app-incident-details',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './incident-details.component.html',
  styleUrl: './incident-details.component.css'
})
export class IncidentDetailsComponent implements OnInit {

  incident: Incident | null = null;

  // Incident details
  isLoading = false;
  errorMessage = '';

  // Activity history
  activities: IncidentActivity[] = [];
  isLoadingActivities = false;
  activityError = '';

  // Work note
  workNote = '';
  isSubmittingNote = false;
  activitySuccess = '';
  workNoteError = '';

  constructor(
    private route: ActivatedRoute,
    private incidentService: IncidentService
  ) {}

  ngOnInit(): void {

    // Read incident ID from URL
    this.route.paramMap.subscribe(params => {

      const id = Number(params.get('id'));

      if (!Number.isInteger(id) || id <= 0) {

        this.errorMessage = 'Invalid incident ID.';
        this.isLoading = false;
        return;

      }

      this.loadIncident(id);
      this.loadActivities(id);

    });

  }

  // Fetch incident details
  loadIncident(id: number): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.incidentService.getIncidentById(id).subscribe({

      next: (data) => {

        this.incident = data;
        this.isLoading = false;

        console.log('Incident details loaded:', data);

      },

      error: (error) => {

        console.error('Error loading incident details:', error);

        this.errorMessage =
          'Unable to load incident details. Please try again.';

        this.isLoading = false;

      }

    });

  }

  // Fetch activity history
  loadActivities(id: number): void {

    this.isLoadingActivities = true;
    this.activityError = '';

    this.incidentService.getActivitiesByIncidentId(id).subscribe({

      next: (data) => {

        this.activities = data;
        this.isLoadingActivities = false;

        console.log('Activity history loaded:', data);

      },

      error: (error) => {

        console.error('Error loading activity history:', error);

        this.activityError =
          'Unable to load activity history. Please try again.';

        this.isLoadingActivities = false;

      }

    });

  }

  // Add a work note
  addWorkNote(): void {

    const description = this.workNote.trim();

    if (!description) {

      this.workNoteError = 'Please enter a work note.';
      return;

    }

    if (!this.incident) {
      return;
    }

    this.workNoteError = '';
    this.activitySuccess = '';
    this.isSubmittingNote = true;

    const activityData: Partial<IncidentActivity> = {

      activityType: 'WORK_NOTE',
      description: description,
      oldValue: null,
      newValue: null,
      performedBy: 'Administrator'

    };

    this.incidentService.addIncidentActivity(
      this.incident.id,
      activityData
    ).subscribe({

      next: (response) => {

        console.log('Work note added:', response);

        this.workNote = '';
        this.isSubmittingNote = false;

        this.activitySuccess =
          'Work note added successfully!';

        // Refresh activity timeline
        this.loadActivities(this.incident!.id);

      },

      error: (error) => {

        console.error('Error adding work note:', error);

        this.isSubmittingNote = false;

        this.workNoteError =
          error.error?.message ||
          'Unable to add work note. Please try again.';

      }

    });

  }

}
