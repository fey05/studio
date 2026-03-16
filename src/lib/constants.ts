export const EMERGENCY_NUMBER = "09919449953";

export const USERS = {
  sample1: {
    id: "sample1",
    password: "spark123",
    blindName: "Sample User",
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
  },
  respondent: {
    id: "respondent",
    password: "spark123",
    blindName: "respondent",
    home: { name: "Home", value: "Agoo, La Union" },
    pclu: { name: "PCLU Agoo La Union", value: "PCLU, Agoo, La Union" },
    csi:  { name: "Agoo Family Hospital", value: "Agoo Family Hospital, Agoo, La Union" }
  }
};

export type UserProfile = typeof USERS[keyof typeof USERS];
