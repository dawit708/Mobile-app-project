
import type { NavigatorScreenParams } from "@react-navigation/native";

export type PublicTabParamList = {
  Home: undefined;
  Explore: undefined;
  Services: undefined;
  Account: undefined;
};

export type RootStackParamList = {
  PublicTabs: NavigatorScreenParams<PublicTabParamList> | undefined;
  Auth: undefined;
  Student: undefined;
  Staff: undefined;
  Admin: undefined;
  Guest: undefined;
  PersonalInformation: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type RoleTabParamList = {
  Home: undefined;
  Profile: undefined;
};


export type RoleStackParamList = {
  RoleTabs: undefined;

  PersonalInformation: undefined;
  NotificationSettings: undefined;
  Notifications: undefined;
  LocationSettings: undefined;
  GeneralSettings: undefined;
  About: undefined;

  Announcements: undefined;
  AnnouncementDetails: {
    announcementId: number;
  };

  Events: undefined;
  EventDetails: {
    eventId: number;
  };

  Clubs: undefined;
  ClubManagement: undefined;

  CampusFacilities: undefined;
  AdminFacilities: undefined;

  // Student service requests
  MyServiceRequests: undefined;
  CreateServiceRequest: undefined;

  // Admin service request management
  AdminServiceRequests: undefined;

  EmergencyContacts: undefined;
  CampusMap: undefined;
  EventManagement: undefined;
  StudentFeedback: undefined;
  AdminFeedback: undefined;
  AdminEmergencyContacts: undefined;
  AdminNotifications: undefined;
  StudentSendNotification: undefined;
    AssignedServiceRequests: undefined;
   AdminManagement: undefined;
   StaffClubs: undefined;
};
