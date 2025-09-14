export enum UserRole {
  Citizen = 'CITIZEN',
  Admin = 'ADMIN',
}

export interface User {
  id: number;
  username: string;
  mobile: string;
  role: UserRole;
  password?: string;
  name: string;
}

export enum Status {
  Pending = 'Pending',
  InProgress = 'In Progress',
  Resolved = 'Resolved',
  Escalated = 'Escalated',
}

export enum Severity {
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
}

export enum Category {
  WasteManagement = 'Waste Management',
  WaterSupply = 'Water Supply',
  Roads = 'Roads',
  StreetLights = 'Street Lights',
  PublicParks = 'Public Parks',
  Other = 'Other',
}

export enum Department {
    PWD = 'Public Works Department',
    Sanitation = 'Sanitation Department',
    WaterWorks = 'Water Works Department',
    Electrical = 'Electrical Department',
    Horticulture = 'Horticulture Department'
}

export interface Complaint {
  id: number;
  citizenId: number;
  citizenName: string;
  category: Category;
  description: string;
  beforePhoto: string; // URL or base64 string
  status: Status;
  severity: Severity;
  submittedAt: Date;
  resolvedAt: Date | null;
  department: Department | null;
  afterPhoto: string | null; // URL or base64 string
  location: { lat: number; lng: number };
  rating: number | null;
  feedback: string | null;
}

export interface Notification {
  id: number;
  userId: number; // The user who should see this notification
  message: string;
  timestamp: Date;
  read: boolean;
  complaintId: number; // To link notification to a complaint
}