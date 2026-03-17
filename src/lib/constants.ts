
export const EMERGENCY_NUMBER = "09456985907";

export const USERS = {
  guest: {
    id: "guest",
    password: "spark123",
    blindName: "Guest",
    home: { name: "Home", value: "SM City Baguio, Luneta Hill, Upper Session Road, Baguio City" },
    pclu: { name: "PCLU Agoo La Union", value: "PCLU, Agoo, La Union" },
    csi:  { name: "Agoo Family Hospital", value: "Agoo Family Hospital, Agoo, La Union" }
  },
  sample1: {
    id: "sample1",
    password: "spark123",
    blindName: "Sample User One",
    home: { name: "Home", value: "SM City Baguio, Luneta Hill, Upper Session Road, Baguio City" },
    pclu: { name: "PCLU Agoo La Union", value: "PCLU, Agoo, La Union" },
    csi:  { name: "Agoo Family Hospital", value: "Agoo Family Hospital, Agoo, La Union" }
  },
  sample2: {
    id: "sample2",
    password: "spark123",
    blindName: "Sample User Two",
    home: { name: "Home", value: "SM City Baguio, Luneta Hill, Upper Session Road, Baguio City" },
    pclu: { name: "PCLU Agoo La Union", value: "PCLU, Agoo, La Union" },
    csi:  { name: "Agoo Family Hospital", value: "Agoo Family Hospital, Agoo, La Union" }
  },
  feyha: {
    id: "feyha",
    password: "spark123",
    blindName: "Faith",
    home: { name: "Home", value: "Agoo, La Union" },
    pclu: { name: "PCLU Agoo La Union", value: "PCLU, Agoo, La Union" },
    csi:  { name: "Agoo Family Hospital", value: "Agoo Family Hospital, Agoo, La Union" }
  }
};

export type UserProfile = typeof USERS[keyof typeof USERS];
