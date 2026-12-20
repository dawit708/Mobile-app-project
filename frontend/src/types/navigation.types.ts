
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

  // Student Clubs
  Clubs: undefined;

  // Admin Club Management
  ClubManagement: undefined;

  CampusFacilities: undefined;
  MyServiceRequests: undefined;
  CreateServiceRequest: undefined;
  EmergencyContacts: undefined;
  CampusMap: undefined;
  EventManagement: undefined;
};
