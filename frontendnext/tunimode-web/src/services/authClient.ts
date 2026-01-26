import { User } from "@/src/models/User";
import {
  API_BASE_URL,
  apiFetch,
  handleResponse,
  setCsrfToken,
} from "@/src/services/httpClient";
import { normalizeUser, resolveImageUrl } from "@/src/services/normalizers";

export const authClient = {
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
      const res = await apiFetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        json: {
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
        },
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

  async login(payload: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }): Promise<{ ok: boolean; user?: User }> {
    const res = await apiFetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      json: payload,
    });

    if (!res.ok) return { ok: false };
    const data = (await res.json()) as { user: User };
    return { ok: true, user: normalizeUser(data.user) };
  },

  async logout() {
    await apiFetch(`${API_BASE_URL}/api/auth/logout`, {
      method: "POST",
    });
    setCsrfToken(null);
  },

  async uploadProfileImage(file: File): Promise<string> {
    const form = new FormData();
    form.append("image", file);
    const res = await apiFetch(`${API_BASE_URL}/api/upload/image`, {
      method: "POST",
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
    cityId?: number | null;
    email?: string;
    phone?: string;
    currentPassword?: string;
    newPassword?: string;
    avatarUrl?: string;
    businessName?: string | null;
    description?: string | null;
    dateOfBirth?: string | null;
    shippingPrice?: number | null;
    freeShippingThreshold?: number | null;
    deliveryAvailable?: boolean;
    pickupOnSite?: boolean;
    paymentInPerson?: boolean;
    paymentOnline?: boolean;
  }): Promise<User> {
    const res = await apiFetch(`${API_BASE_URL}/api/auth/me`, {
      method: "PUT",
      json: {
        name: payload.name,
        address: payload.address,
        city_id: payload.cityId,
        email: payload.email,
        phone: payload.phone,
        current_password: payload.currentPassword,
        new_password: payload.newPassword,
        avatar_url: payload.avatarUrl,
        business_name: payload.businessName,
        description: payload.description,
        date_of_birth: payload.dateOfBirth,
        shipping_price: payload.shippingPrice,
        free_shipping_threshold: payload.freeShippingThreshold,
        delivery_available: payload.deliveryAvailable,
        pickup_on_site: payload.pickupOnSite,
        payment_in_person: payload.paymentInPerson,
        payment_online: payload.paymentOnline,
      },
    });
    const data = await handleResponse<{ user?: User } & Record<string, unknown>>(
      res,
      "Mise à jour impossible"
    );
    const updated = normalizeUser(data.user ?? (data as unknown as User));
    return updated;
  },

  async deleteAccount(): Promise<void> {
    const res = await apiFetch(`${API_BASE_URL}/api/auth/me`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(
        ((data as Record<string, unknown>)["message"] as string) ??
          "Suppression impossible"
      );
    }
  },

  async fetchUserProfile(userId: number): Promise<User> {
    const res = await apiFetch(`${API_BASE_URL}/api/users/${userId}`);
    const data = await handleResponse<User>(
      res,
      "Impossible de charger le profil utilisateur"
    );

    return normalizeUser(data);
  },
};
