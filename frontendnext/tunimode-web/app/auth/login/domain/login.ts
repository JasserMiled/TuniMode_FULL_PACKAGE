export type LoginPayload = {
  email: string;
  password: string;
  rememberMe?: boolean;
};

export const validateLoginPayload = (
  payload: LoginPayload
): string | null => {
  if (!payload.email.trim()) {
    return "E-mail requis";
  }

  if (!payload.password.trim()) {
    return "Mot de passe requis";
  }

  return null;
};
