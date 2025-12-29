import clsx from "clsx";

type AuthFormHeaderProps = {
  title: string;
  error?: string | null;
  className?: string;
  titleClassName?: string;
  errorClassName?: string;
};

const AuthFormHeader = ({
  title,
  error,
  className,
  titleClassName,
  errorClassName,
}: AuthFormHeaderProps) => {
  return (
    <div className={clsx("space-y-2", className)}>
      <h1 className={clsx("text-3xl font-semibold", titleClassName)}>
        {title}
      </h1>
      {error ? (
        <p className={clsx("text-sm text-red-600", errorClassName)}>
          {error}
        </p>
      ) : null}
    </div>
  );
};

export default AuthFormHeader;
