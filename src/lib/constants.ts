
export const EMERGENCY_NUMBER = "09456985907";

export type Destination = {
  name: string;
  value: string;
  lat: number;
  lng: number;
};

export interface UserProfile {
  id: string;
  password: string;
  blindName: string;
  home: Destination;
  pclu: Destination;
  csi: Destination;
}

export const USERS: Record<string, UserProfile> = {
  guest: {
    id: "guest",
    password: "spark123",
    blindName: "Guest",
    home: { name: "Home", value: "SM City Baguio, Luneta Hill, Upper Session Road, Baguio City", lat: 16.4116, lng: 120.5996 },
    pclu: { name: "PCLU Agoo La Union", value: "PCLU, Agoo, La Union", lat: 16.3235, lng: 120.3667 },
    csi:  { name: "Agoo Family Hospital", value: "Agoo Family Hospital, Agoo, La Union", lat: 16.3228, lng: 120.3639 }
  },
  sample1: {
    id: "sample1",
    password: "spark123",
    blindName: "Sample User One",
    home: { name: "Home", value: "SM City Baguio, Luneta Hill, Upper Session Road, Baguio City", lat: 16.4116, lng: 120.5996 },
    pclu: { name: "PCLU Agoo La Union", value: "PCLU, Agoo, La Union", lat: 16.3235, lng: 120.3667 },
    csi:  { name: "Agoo Family Hospital", value: "Agoo Family Hospital, Agoo, La Union", lat: 16.3228, lng: 120.3639 }
  },
  sample2: {
    id: "sample2",
    password: "spark123",
    blindName: "Sample User Two",
    home: { name: "Home", value: "SM City Baguio, Luneta Hill, Upper Session Road, Baguio City", lat: 16.4116, lng: 120.5996 },
    pclu: { name: "PCLU Agoo La Union", value: "PCLU, Agoo, La Union", lat: 16.3235, lng: 120.3667 },
    csi:  { name: "Agoo Family Hospital", value: "Agoo Family Hospital, Agoo, La Union", lat: 16.3228, lng: 120.3639 }
  },
  feyha: {
    id: "feyha",
    password: "spark123",
    blindName: "Faith",
    home: { name: "Home", value: "Agoo, La Union", lat: 16.3230, lng: 120.3650 },
    pclu: { name: "PCLU Agoo La Union", value: "PCLU, Agoo, La Union", lat: 16.3235, lng: 120.3667 },
    csi:  { name: "Agoo Family Hospital", value: "Agoo Family Hospital, Agoo, La Union", lat: 16.3228, lng: 120.3639 }
  }
};
