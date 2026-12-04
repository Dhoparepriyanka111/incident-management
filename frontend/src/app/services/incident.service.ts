
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginationResponse } from '../models/pagination-response.model';
import { Incident } from '../models/incident.model';
import { DashboardSummary } from '../models/dashboard-summary.model';
import { IncidentActivity } from '../models/incident-activity.model';
@Injectable({
  providedIn: 'root'
})
export class IncidentService {

  private apiUrl = 'http://localhost:8080/api/incidents';

  private dashboardUrl =
    'http://localhost:8080/api/incidents/dashboard/summary';

  constructor(private http: HttpClient) {}

  // Get all incidents
  getAllIncidents(): Observable<Incident[]> {
    return this.http.get<Incident[]>(this.apiUrl);
  }


  // Create new incident
  createIncident(incident: Partial<Incident>): Observable<Incident> {
    return this.http.post<Incident>(this.apiUrl, incident);
  }

  // Get dashboard summary
  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(this.dashboardUrl);
  }

  // Get incident by ID
  getIncidentById(id: number): Observable<Incident> {
    return this.http.get<Incident>(`${this.apiUrl}/${id}`);
  }
// Update existing incident
updateIncident(
  id: number,
  incident: Partial<Incident>
): Observable<Incident> {
  return this.http.put<Incident>(
    `${this.apiUrl}/${id}`,
    incident
  );
}

  // Delete incident by ID
  deleteIncident(id: number): Observable<string> {
    return this.http.delete(
      `${this.apiUrl}/${id}`,
      { responseType: 'text' }
    );
  }

  // Get incidents with pagination
  getIncidentsPage(
    page: number,
    size: number
  ): Observable<PaginationResponse<Incident>> {

    return this.http.get<PaginationResponse<Incident>>(
      `${this.apiUrl}/page?page=${page}&size=${size}`
    );

  }
  // Get activity history for an incident
getActivitiesByIncidentId(
  incidentId: number
): Observable<IncidentActivity[]> {

  return this.http.get<IncidentActivity[]>(
    `${this.apiUrl}/${incidentId}/activities`
  );

}

// Add work note to an incident
addIncidentActivity(
  incidentId: number,
  activity: Partial<IncidentActivity>
): Observable<IncidentActivity> {

  return this.http.post<IncidentActivity>(
    `${this.apiUrl}/${incidentId}/activities`,
    activity
  );

}
}
