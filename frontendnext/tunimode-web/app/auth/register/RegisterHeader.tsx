"use client";

type RegisterHeaderProps = {
  error?: string | null;
};

const RegisterHeader = ({ error }: RegisterHeaderProps) => {
  return (
    <div className="space-y-2 text-center">
      <h1 className="text-3xl font-semibold">Créer un compte</h1>
      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : null}
    </div>
  );
};

export default RegisterHeader;
