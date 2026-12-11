import Logo from "../assets/logo.svg";
import { cn } from "@/lib/utils";

interface FullLogoProps {
  imageClasses?: string;
  titleTextClasses?: string;
  descriptionClasses?: string;
}

const FullLogo = ({
  imageClasses,
  titleTextClasses,
  descriptionClasses,
}: FullLogoProps) => {
  return (
    <div className="flex">
      <img src={Logo} className={cn("h-12 w-auto", imageClasses)} alt="Logo" />
      <div>
        <p
          className={cn(
            "text-2xl font-semibold text-primary",
            titleTextClasses,
          )}
        >
          oted
        </p>
        <p
          className={cn(
            "text-center font-semibold text-slate-500 text-xs",
            descriptionClasses,
          )}
        >
          Personal Sanctuary
        </p>
      </div>
    </div>
  );
};

export default FullLogo;
