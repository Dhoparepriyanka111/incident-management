
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IncidentService } from '../../services/incident.service';
import { Incident } from '../../models/incident.model';
import { RouterLink} from '@angular/router';

@Component({
  selector: 'app-all-incidents',
  standalone: true,
 imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './all-incidents.component.html',
  styleUrl: './all-incidents.component.css'
})
export class AllIncidentsComponent implements OnInit {

  incidents: Incident[] = [];
  filteredIncidents: Incident[] = [];

  searchText: string = '';
  selectedStatus: string = '';
  selectedPriority: string = '';

  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  constructor(private incidentService: IncidentService) {}

  ngOnInit(): void {
    this.loadIncidents();
  }

  // Load all incidents from backend
  loadIncidents(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.incidentService.getAllIncidents().subscribe({

      next: (data) => {
        this.incidents = data;
        this.filteredIncidents = data;
        this.isLoading = false;
      },

      error: (error) => {
        console.error('Error loading incidents:', error);
        this.errorMessage = 'Unable to load incidents. Please try again.';
        this.isLoading = false;
      }

    });
  }

  // Search and filter incidents
  filterIncidents(): void {

    this.filteredIncidents = this.incidents.filter((incident) => {

      const matchesSearch =
        incident.title.toLowerCase().includes(this.searchText.toLowerCase());

      const matchesStatus =
        !this.selectedStatus || incident.status === this.selectedStatus;

      const matchesPriority =
        !this.selectedPriority || incident.priority === this.selectedPriority;

      return matchesSearch && matchesStatus && matchesPriority;

    });

  }

  // Clear all filters
  clearFilters(): void {

    this.searchText = '';
    this.selectedStatus = '';
    this.selectedPriority = '';

    this.filteredIncidents = this.incidents;

  }

  // Delete incident after confirmation
  deleteIncident(id: number): void {

    const confirmed = window.confirm(
      `Are you sure you want to delete incident #${id}?`
    );

    if (!confirmed) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    this.incidentService.deleteIncident(id).subscribe({

      next: (response) => {

        console.log('Incident deleted:', response);

        // Remove deleted incident from local array
        this.incidents = this.incidents.filter(
          incident => incident.id !== id
        );

        // Refresh displayed records using existing filters
        this.filterIncidents();

        this.successMessage = response ||
          `Incident #${id} deleted successfully!`;

      },

      error: (error) => {

        console.error('Error deleting incident:', error);

        this.errorMessage =
          error.error?.message ||
          error.error ||
          'Unable to delete incident. Please try again.';

      }

    });

  }


}
