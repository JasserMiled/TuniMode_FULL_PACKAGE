"use client";

type LoginHeaderProps = {
  error?: string | null;
};

const LoginHeader = ({ error }: LoginHeaderProps) => {
  return (
    <div className="space-y-2">
      <h1 className="text-3xl font-semibold text-center">Connexion</h1>
      {error && (
        <p className="text-sm text-red-600 text-center">{error}</p>
      )}
    </div>
  );
};

export default LoginHeader;
