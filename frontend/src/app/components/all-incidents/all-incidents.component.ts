
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { IncidentService } from '../../services/incident.service';
import { Incident } from '../../models/incident.model';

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
  paginatedIncidents: Incident[] = [];

  searchText: string = '';
  selectedStatus: string = '';
  selectedPriority: string = '';

  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  // Track incidents currently updating
  updatingIncidentIds: number[] = [];

  // Pagination properties
  currentPage: number = 0;
  pageSize: number = 5;
  totalPages: number = 0;
  totalElements: number = 0;
  pageNumbers: number[] = [];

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
        this.filterIncidents();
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
  filterIncidents(resetPage: boolean = true): void {

    this.filteredIncidents = this.incidents.filter((incident) => {

      const matchesSearch =
        incident.title.toLowerCase().includes(this.searchText.toLowerCase().trim());

      const matchesStatus =
        !this.selectedStatus || incident.status === this.selectedStatus;

      const matchesPriority =
        !this.selectedPriority || incident.priority === this.selectedPriority;

      return matchesSearch && matchesStatus && matchesPriority;

    });

    if (resetPage) {
      this.currentPage = 0;
    }

    this.updatePagination();

  }

  // Update pagination data
  updatePagination(): void {

    this.totalElements = this.filteredIncidents.length;

    this.totalPages = Math.ceil(this.totalElements / this.pageSize);

    this.pageNumbers = Array.from(
      { length: this.totalPages },
      (_, index) => index
    );

    // Handle deletion of the last record on the current page
    if (this.totalPages === 0) {
      this.currentPage = 0;
    } else if (this.currentPage >= this.totalPages) {
      this.currentPage = this.totalPages - 1;
    }

    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    this.paginatedIncidents =
      this.filteredIncidents.slice(startIndex, endIndex);

  }

  // Navigate to a particular page
  goToPage(page: number): void {

    if (page < 0 || page >= this.totalPages) {
      return;
    }

    this.currentPage = page;
    this.updatePagination();

  }

  // Previous page
  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  // Next page
  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  // Clear all filters
  clearFilters(): void {

    this.searchText = '';
    this.selectedStatus = '';
    this.selectedPriority = '';

    this.filterIncidents();

  }

  // Update incident assignment
  updateIncidentAssignment(
    incident: Incident,
    newAssignedTo: string,
    selectElement: HTMLSelectElement
  ): void {

    const previousAssignedTo = incident.assignedTo || '';

    if (newAssignedTo === previousAssignedTo) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    if (this.updatingIncidentIds.includes(incident.id)) {
      selectElement.value = previousAssignedTo;
      return;
    }

    this.updatingIncidentIds = [
      ...this.updatingIncidentIds,
      incident.id
    ];

    // Prepare complete incident data for PUT API
    const updatedData: Partial<Incident> = {
      title: incident.title,
      description: incident.description,
      category: incident.category,
      priority: incident.priority,
      status: incident.status,
      reporterName: incident.reporterName,
      reporterEmail: incident.reporterEmail,
      assignedTo: newAssignedTo
    };

    this.incidentService.updateIncident(
      incident.id,
      updatedData
    ).subscribe({

      next: (response) => {

        this.incidents = this.incidents.map(item =>
          item.id === incident.id
            ? { ...item, assignedTo: response.assignedTo || '' }
            : item
        );

        this.updatingIncidentIds =
          this.updatingIncidentIds.filter(
            id => id !== incident.id
          );

        this.filterIncidents(false);

        this.successMessage =
          `Incident #${incident.id} assignment updated successfully!`;

      },

      error: (error) => {

        console.error('Assignment update failed:', error);

        selectElement.value = previousAssignedTo;

        this.updatingIncidentIds =
          this.updatingIncidentIds.filter(
            id => id !== incident.id
          );

        this.errorMessage =
          error.error?.message ||
          'Unable to update incident assignment. Please try again.';

      }

    });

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

        this.incidents = this.incidents.filter(
          incident => incident.id !== id
        );

        // Keep existing search and filter selections
        this.filterIncidents(false);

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

  // Update incident status
  updateIncidentStatus(
    incident: Incident,
    newStatus: string,
    selectElement: HTMLSelectElement
  ): void {

    const previousStatus = incident.status;

    if (newStatus === previousStatus) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    this.updatingIncidentIds = [
      ...this.updatingIncidentIds,
      incident.id
    ];

    // Prepare complete incident data for PUT API
    const updatedData: Partial<Incident> = {

      title: incident.title,
      description: incident.description,
      category: incident.category,
      priority: incident.priority,
      status: newStatus,
      reporterName: incident.reporterName,
      reporterEmail: incident.reporterEmail,
      assignedTo: incident.assignedTo

    };

    // Call Spring Boot PUT API
    this.incidentService.updateIncident(
      incident.id,
      updatedData
    ).subscribe({

      next: (response) => {

        // Update status in local array
        this.incidents = this.incidents.map(item =>
          item.id === incident.id
            ? { ...item, status: response.status }
            : item
        );

        this.updatingIncidentIds =
          this.updatingIncidentIds.filter(
            id => id !== incident.id
          );

        // Refresh search, filters and pagination
        this.filterIncidents(false);

        this.successMessage =
          `Incident #${incident.id} status updated successfully!`;

        console.log('Status updated:', response);

      },

      error: (error) => {

        console.error('Status update failed:', error);

        // Restore previous dropdown selection
        selectElement.value = previousStatus;

        this.updatingIncidentIds =
          this.updatingIncidentIds.filter(
            id => id !== incident.id
          );

        this.errorMessage =
          error.error?.message ||
          'Unable to update incident status. Please try again.';

      }

    });

  }
}
