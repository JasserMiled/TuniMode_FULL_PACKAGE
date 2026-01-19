export type Role = "client" | "seller";

export type RegisterValues = {
  role: Role;
  profileName: string;
  businessName: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
};

const isBlank = (value: string) => value.trim().length === 0;

export const validateRegisterPayload = (payload: RegisterValues): string | null => {
  if (payload.role === "seller" && isBlank(payload.businessName)) {
    return "Le nom de la boutique est obligatoire";
  }

  if (payload.role === "client" && isBlank(payload.profileName)) {
    return "Le nom de profil est obligatoire";
  }

  if (isBlank(payload.fullName)) {
    return "Le nom complet est obligatoire";
  }

  if (isBlank(payload.email)) {
    return "L'email est obligatoire";
  }

  if (isBlank(payload.phone)) {
    return "Le téléphone est obligatoire";
  }
  
  if (!/^\+\d{8,15}$/.test(payload.phone)) {
    return "Numéro de téléphone invalide";
  }


  if (payload.password !== payload.confirmPassword) {
    return "Les mots de passe doivent être identiques";
  }

  if (payload.role === "client" && isBlank(payload.dateOfBirth)) {
    return "La date de naissance est obligatoire";
  }

  if (!payload.acceptTerms) {
    return "Vous devez accepter les conditions générales d'utilisation.";
  }

  return null;
};
