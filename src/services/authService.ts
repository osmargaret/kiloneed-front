import { api, setAuthToken, clearAuthToken } from "./apiClient";
import { syncPushTokenWithBackend, unregisterPushToken } from "./deviceNotifications";

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  industry?: string;
  bio?: string;
  company?: string;
  role?: string;
  country?: string;
  state?: string;
  city?: string;
  kyc_status?: string;
  rating?: number;
  review_count?: number;
  active_needs_count?: number;
  completed_deals_count?: number;
}

export const authService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    country?: string;
    state?: string;
    city?: string;
    location?: string;
    industry?: string;
  }) {
    const res = await api.post<{
      message: string;
      user: UserProfile;
      token: string;
      requires_verification?: boolean;
      mail_sent?: boolean;
      otp_preview?: string;
    }>(
      "/auth/register",
      data
    );
    if (res.token) {
      setAuthToken(res.token);
      localStorage.setItem("kiloneed_user_id", String(res.user.id));
      localStorage.setItem("kiloneed_user_name", res.user.name);
      localStorage.setItem("kiloneed_user_email", res.user.email);
      if (res.user.country) localStorage.setItem("kiloneed_country", res.user.country);
      if (res.user.state) localStorage.setItem("kiloneed_state", res.user.state);
      if (res.user.city) localStorage.setItem("kiloneed_city", res.user.city);
      if (res.user.location) localStorage.setItem("kiloneed_location", res.user.location);
      if (res.user.avatar) localStorage.setItem("kiloneed_avatar", res.user.avatar);
      syncPushTokenWithBackend();
    }
    return res;
  },

  async verifyEmail(email: string, otp: string) {
    return api.post<{ message: string; verified: boolean; user: UserProfile }>(
      "/auth/verify-email",
      { email, otp }
    );
  },

  async resendVerification(email: string) {
    return api.post<{ message: string; mail_sent?: boolean; otp_preview?: string }>(
      "/auth/resend-verification",
      { email }
    );
  },

  async login(credentials: { email: string; password: string }) {
    const res = await api.post<{ message: string; user: UserProfile; token: string }>(
      "/auth/login",
      credentials
    );
    if (res.token) {
      setAuthToken(res.token);
      localStorage.setItem("kiloneed_user_id", String(res.user.id));
      localStorage.setItem("kiloneed_user_name", res.user.name);
      localStorage.setItem("kiloneed_user_email", res.user.email);
      if (res.user.country) localStorage.setItem("kiloneed_country", res.user.country);
      if (res.user.state) localStorage.setItem("kiloneed_state", res.user.state);
      if (res.user.city) localStorage.setItem("kiloneed_city", res.user.city);
      if (res.user.location) localStorage.setItem("kiloneed_location", res.user.location);
      if (res.user.avatar) localStorage.setItem("kiloneed_avatar", res.user.avatar);
      syncPushTokenWithBackend();
    }
    return res;
  },

  async getMe() {
    const res = await api.get<{ user: UserProfile }>("/auth/me");
    if (res?.user?.id) {
      localStorage.setItem("kiloneed_user_id", String(res.user.id));
      if (res.user.name) localStorage.setItem("kiloneed_user_name", res.user.name);
      if (res.user.email) localStorage.setItem("kiloneed_user_email", res.user.email);
    }
    return res;
  },

  async updateProfile(profileData: Partial<UserProfile>) {
    return api.put<{ message: string; user: UserProfile }>("/auth/profile", profileData);
  },

  async logout() {
    try {
      await unregisterPushToken();
      await api.post("/auth/logout");
    } catch {
      // ignore network errors on logout
    } finally {
      clearAuthToken();
    }
  },
};

