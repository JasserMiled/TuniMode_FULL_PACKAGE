import { apiFetch, API_BASE_URL, handleResponse } from "@/src/services/httpClient";

type JsonExampleResponse = {
  message: string;
  updatedAt: string;
};

export const updateProfileExample = async (): Promise<JsonExampleResponse> => {
  const response = await apiFetch(`${API_BASE_URL}/api/profile`, {
    method: "PATCH",
    json: {
      bio: "Hello from apiFetch()",
      city: "Paris",
    },
  });

  return handleResponse<JsonExampleResponse>(
    response,
    "Impossible de mettre à jour le profil"
  );
};

type UploadExampleResponse = {
  url: string;
};

export const uploadImageExample = async (file: File): Promise<UploadExampleResponse> => {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("type", "listing");

  const response = await apiFetch(`${API_BASE_URL}/api/upload/image`, {
    method: "POST",
    body: formData,
  });

  return handleResponse<UploadExampleResponse>(
    response,
    "Impossible de téléverser l'image"
  );
};
