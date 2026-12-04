
export interface IncidentActivity {

  id: number;

  activityType: string;

  description: string;

  oldValue: string | null;

  newValue: string | null;

  performedBy: string | null;

  createdAt: string;

}
