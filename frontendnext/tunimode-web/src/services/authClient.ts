import { User } from "@/src/models/User";
import {
  API_BASE_URL,
  clearAuthContext,
  ensureCsrfToken,
  getCurrentUser,
  handleResponse,
  setAuthContext,
  setCsrfToken,
  jsonHeaders,
} from "@/src/services/httpClient";
import { normalizeUser, resolveImageUrl } from "@/src/services/normalizers";

export const authClient = {
  get user() {
    return getCurrentUser();
  },
  setAuth(user?: User | null) {
    setAuthContext(user ? normalizeUser(user) : user ?? null);
  },

  async register(payload: {
    fullName?: string;
    name?: string;
    profileName?: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: "seller" | "client";
    phone: string;
    address?: string;
    businessName?: string;
    dateOfBirth?: string;
  }): Promise<{ ok: boolean; message?: string }> {
    try {
      const csrfToken = await ensureCsrfToken();
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        credentials: "include",
        headers: jsonHeaders(true),
        body: JSON.stringify({
          name: payload.fullName ?? payload.name,
          fullName: payload.fullName ?? payload.name,
          profileName: payload.profileName,
          email: payload.email,
          password: payload.password,
          confirmPassword: payload.confirmPassword,
          role: payload.role,
          phone: payload.phone,
          address: payload.address,
          businessName: payload.businessName,
          dateOfBirth: payload.dateOfBirth,
          _csrf: csrfToken,
        }),
      });

      if (res.status === 201 || res.status === 200) {
        return { ok: true };
      }

      let message: string | undefined;
      try {
        const data = await res.json();
        message = (data as Record<string, unknown>)["message"] as
          | string
          | undefined;
      } catch {
        message = undefined;
      }

      return { ok: false, message: message ?? "Inscription impossible" };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : "Inscription impossible",
      };
    }
  },

  async login(payload: { email: string; password: string }): Promise<boolean> {
    const csrfToken = await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: jsonHeaders(true),
      body: JSON.stringify(payload),
    });

    if (!res.ok) return false;
    const data = (await res.json()) as { user: User };
    setAuthContext(normalizeUser(data.user));
    return true;
  },

  async logout() {
    const csrfToken = await ensureCsrfToken();
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: jsonHeaders(true),
      body: JSON.stringify({ _csrf: csrfToken }),
    });
    clearAuthContext();
    setCsrfToken(null);
  },

  async uploadProfileImage(file: File): Promise<string> {
    const csrfToken = await ensureCsrfToken();
    const form = new FormData();
    form.append("image", file);
    form.append("_csrf", csrfToken);
    const res = await fetch(`${API_BASE_URL}/api/upload/image`, {
      method: "POST",
      credentials: "include",
      body: form,
    });
    const data = await handleResponse<{ url: string }>(
      res,
      "Upload impossible"
    );
    return resolveImageUrl(data.url) ?? data.url;
  },

  async updateProfile(payload: {
    name?: string;
    address?: string;
    email?: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
    avatarUrl?: string;
    businessName?: string | null;
    description?: string | null;
    dateOfBirth?: string | null;
  }): Promise<User> {
    const csrfToken = await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
      method: "PUT",
      credentials: "include",
      headers: jsonHeaders(true),
      body: JSON.stringify({
        name: payload.name,
        address: payload.address,
        email: payload.email,
        phone: payload.phone,
        current_password: payload.currentPassword,
        new_password: payload.newPassword,
        avatar_url: payload.avatarUrl,
        business_name: payload.businessName,
        description: payload.description,
        date_of_birth: payload.dateOfBirth,
        _csrf: csrfToken,
      }),
    });
    const data = await handleResponse<{ user?: User } & Record<string, unknown>>(
      res,
      "Mise à jour impossible"
    );
    const updated = normalizeUser(data.user ?? (data as unknown as User));
    setAuthContext(updated);
    return updated;
  },

  async deleteAccount(): Promise<void> {
    const csrfToken = await ensureCsrfToken();
    const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
      method: "DELETE",
      credentials: "include",
      headers: jsonHeaders(true),
      body: JSON.stringify({ _csrf: csrfToken }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(
        ((data as Record<string, unknown>)["message"] as string) ??
          "Suppression impossible"
      );
    }
    clearAuthContext();
  },

  async fetchUserProfile(userId: number): Promise<User> {
    const res = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
      credentials: "include",
      headers: jsonHeaders(),
    });

    const data = await handleResponse<User>(
      res,
      "Impossible de charger le profil utilisateur"
    );

    return normalizeUser(data);
  },
};
