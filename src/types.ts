export type UserRole = "tourist" | "guide" | "company" | "admin";

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  birthYear?: number;
  gender?: "male" | "female" | "other";
  phoneOrTelegram?: string;
  role: UserRole;
  status: "active" | "frozen";
  companyId?: string; // If guide, references the companyId
  createdAt: any; // Firestore Timestamp or date string
  username?: string; // App login/username
  email?: string; // User email
}

export interface CompanyType {
  id: string;
  name: string;
  representativeName: string;
  email: string;
  status: "active" | "frozen";
  socials?: {
    telegram?: string;
    whatsapp?: string;
    phone?: string;
    website?: string;
  };
  priceLists?: string[];
  createdAt: any;
}

export interface TourType {
  id: string;
  companyId: string;
  title: string;
  description: string;
  routeDescription?: string;
  photoUrl?: string;
  price: number;
  dates: string[]; // List of available slots (e.g. "2026-06-10", "2026-06-15")
  maxPeople?: number; // Unlimited or custom max limit of people
  guideId?: string; // The guide assigned to this tour
  guideName?: string; // The assigned guide's visible name
  createdAt: any;
}

export interface BookingType {
  id: string;
  tourId: string;
  tourName?: string; // Loaded dynamically
  companyId?: string; // Loaded dynamically
  touristId: string;
  touristName: string;
  touristPhone: string;
  date: string;
  price: number;
  status: "pending" | "approved" | "cancelled";
  createdAt: any;
}

export interface PlaceStop {
  id: string;
  name: string;
  time: string;
  photoUrl?: string;
}

export interface RoomType {
  id: string; // 8-digit alphanumeric key
  guideId: string;
  guideName: string;
  companyId: string;
  status: "active" | "completed";
  route: PlaceStop[];
  createdAt: any;
}

export interface MessageType {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string; // "guide" | "tourist"
  text: string;
  createdAt: any;
}

export interface NewsAnnouncementType {
  id: string;
  text: string;
  createdAt: any;
}

export interface ParticipantType {
  id: string; // tourist user ID
  name: string;
  phoneOrTelegram?: string;
  joinedAt: any;
}

export interface TeamMemberType {
  id: string;
  name: string;
  role: string;
  bio?: string;
  photoUrl: string;
  createdAt: any;
  activeBadge?: string;
  titleSpecialty?: string;
  quote?: string;
  specialties?: string[];
  titleSpecialtyRu?: string;
  titleSpecialtyUz?: string;
  titleSpecialtyEn?: string;
  bioRu?: string;
  bioUz?: string;
  bioEn?: string;
  quoteRu?: string;
  quoteUz?: string;
  quoteEn?: string;
}
