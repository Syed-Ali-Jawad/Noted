import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { Input } from "@/ui/input";

type PasswordFieldProps = {
  id: string;
  label: string;
  autoComplete: string;
  registration: UseFormRegisterReturn;
  error?: FieldError;
};

const PasswordField = ({
  id,
  label,
  autoComplete,
  registration,
  error,
}: PasswordFieldProps) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="relative mt-1">
        <Input
          id={id}
          type={isVisible ? "text" : "password"}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          {...registration}
          className="block w-full rounded-md border-gray-300 pr-10 focus:ring-0 focus-visible:ring-0 aria-invalid:ring-0 sm:text-sm"
          style={{ boxShadow: "none" }}
        />
        <button
          type="button"
          aria-label={`${isVisible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          onClick={() => setIsVisible((visible) => !visible)}
          className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500"
        >
          {isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      </div>
      {error && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error.message}
        </p>
      )}
    </div>
  );
};

export default PasswordField;
