import {
  ArrowRight,
  Check,
//   ImageIcon,
  ListChecks,
  Loader2,
  Palette,
  RefreshCw,
} from "lucide-react";
import Logo from "../assets/logo.svg";
import { Button } from "@/ui/button";
import { useNavigate } from "react-router-dom";
import {
  NOTES_COLOR_CLASS_MAP,
  PAGE_ROUTES,
} from "@/shared/constants/constants";
import GradientPage from "@/components/GradientPage";
import { cn } from "@/lib/utils";
import { demoLogin } from "@/api/auth.api";
import useSWRMutation from "swr/mutation";

const features = [
  {
    icon: RefreshCw,
    title: "Real-Time Sync",
    text: "Save instantly as you type without interruption.",
  },
  {
    icon: Palette,
    title: "Custom Note Colors",
    text: "Personalize your workspace with soft pastel themes.",
  },
  {
    icon: ListChecks,
    title: "Rich Text, Text, and Checklists",
    text: "Format your notes with ease and create checklists for tasks.",
  },
  //   {
  //     icon: ImageIcon,
  //     title: "Inline Image Uploads",
  //     text: "Attach and preview visual inspiration directly.",
  //   },
];

const swatches = ["#DDEBFF", "#FFF4CC", "#DFF7E5", "#FFFFFF", "#EEDCFF"];

const serif = {
  fontFamily: "'Newsreader', 'Georgia', 'Times New Roman', serif",
};

const LandingPage = () => {
  const navigate = useNavigate();

  const { trigger: signInAsGuest, isMutating: isSigningInAsGuest } =
    useSWRMutation("/demo-login", demoLogin, {
      onSuccess: () => navigate(PAGE_ROUTES.notes),
      onError: () =>
        navigate(PAGE_ROUTES.login, {
          state: { demoLoginFailed: true },
        }),
    });

  const handleGuestLogin = async () => {
    try {
      await signInAsGuest();
    } catch {
      // The mutation's onError handler sends the user to the login form.
    }
  };

  return (
    // <main className="relative bg-[#faf6f2] w-full min-h-dvh overflow-hidden">

    <GradientPage
      className="overflow-x-hidden"
      title="Noted - Your Personal Sanctuary"
      description="Capture ideas, organize notes, and plan tasks in Noted, a calm, distraction-free personal workspace."
    >
      <div>
        <div
          aria-hidden
          className="pointer-events-none absolute right-[-8%] top-[8%] h-160 w-190 rounded-full blur-3xl opacity-80"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, #d9ecf7 0%, transparent 55%), radial-gradient(circle at 75% 70%, #fbd9de 0%, transparent 55%), radial-gradient(circle at 60% 20%, #fdecd3 0%, transparent 50%)",
          }}
        />
        <div className="relative max-w-300 mx-auto px-6 py-5">
          {/* Header */}
          <header className="flex justify-self-center sm:justify-self-start">
            <img src={Logo} alt="writing icon" className="w-auto h-16" />
            <div className="flex flex-col justify-center">
              <p className="text-2xl font-semibold">oted —</p>
              <p className="text-xs text-muted-foreground">
                Personal Sanctuary
              </p>
            </div>
          </header>

          {/* Hero */}
          <section className="mt-16 grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
            <div className="text-center lg:text-left">
              <h1
                style={serif}
                className="text-4xl md:text-5xl lg:text-[56px] leading-[1.1] font-semibold tracking-tight text-[#1c1715]"
              >
                Your personal sanctuary for effortless ideas.
              </h1>
              <p className="mt-6 lg:max-w-lg text-lg sm:text-xl leading-relaxed text-[#2b2522]">
                A calm, distraction-free workspace with instant debounced
                saving, custom note colors, rich text &amp; checklists, and
                image attachments.
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-4 [&_button]:hover:cursor-pointer">
                <Button
                  onClick={() => navigate(PAGE_ROUTES.register)}
                  className="h-10 md:h-12.5 w-36.75 rounded-lg bg-[#f28b6b] text-base md:text-lg text-white shadow-[0_6px_16px_rgba(242,139,107,0.35)] transition hover:bg-[#ee7d5b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f28b6b]"
                >
                  Sign Up
                </Button>
                <Button
                  onClick={() => navigate(PAGE_ROUTES.login)}
                  variant="outline"
                  className="h-10 md:h-12.5 w-36.75 rounded-lg border border-[#f28b6b] text-base md:text-lg text-[#ee7d5b] transition hover:bg-[#f28b6b]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f28b6b]"
                >
                  Sign In
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleGuestLogin}
                  disabled={isSigningInAsGuest}
                  className="h-10 md:h-12.5 inline-flex items-center gap-1.5 px-2 text-base md:text-lg text-[#ee7d5b] transition hover:underline"
                >
                  {isSigningInAsGuest && <Loader2 className="animate-spin" />}
                  Continue with Demo Account <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Mockup */}
            <div className="relative mx-auto h-100 w-full max-w-87.5 sm:max-w-100 lg:mx-0 flex justify-self-end">
              {/* Editor window */}
              <div className="absolute left-1/2 -translate-x-1/2 top-0 h-93.75 w-75 sm:w-90 rounded-xl bg-white shadow-[0_20px_50px_rgba(60,40,30,0.12)]">
                <div className="flex items-center gap-1.5 px-3 py-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#e5736f]" />
                  <span className="h-2 w-2 rounded-full bg-[#f1c04f]" />
                  <span className="h-2 w-2 rounded-full bg-[#d5e3e0]" />
                  <span className="ml-auto text-[10px] text-muted-foreground">
                    Saved
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 flex justify-end border-t border-[#f1ece7] px-4 py-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f1ee] px-2.5 py-1 text-[10px] text-[#5b524d]">
                    <Check className="h-3 w-3" /> Saved
                  </span>
                </div>
              </div>

              {/* Blue note */}
              <div
                className={cn(
                  "absolute left-0 top-8 z-10 aspect-square w-61.25 rounded-xl p-5 shadow-[0_16px_36px_rgba(60,60,100,0.15)]",
                  NOTES_COLOR_CLASS_MAP["BLUE"],
                )}
              >
                <p className="text-[15px] font-semibold text-[#1c1715]">
                  Welcome to Noted
                </p>
                <p className="mt-6 text-base font-semibold text-[#1c1715]">
                  Welcome
                </p>
                <p className="mt-2 text-[12.5px] leading-snug text-[#2b2522]">
                  This is your personal space for capturing ideas, tasks, and
                  everything in between.
                </p>
                <p className="mt-2 text-[12.5px] leading-snug text-[#2b2522]">
                  You can use <strong>bold text</strong> and <em>Italic</em>{" "}
                  text to highlight important information.
                </p>
              </div>

              {/* Checklist note */}
              <div
                className={cn(
                  "absolute right-0 bottom-25 z-20 w-53 rounded-xl bg-[#f7ecd5] p-4 shadow-[0_16px_36px_rgba(100,70,30,0.15)]",
                  NOTES_COLOR_CLASS_MAP["YELLOW"],
                )}
              >
                <p className="text-base font-semibold text-[#1c1715]">
                  Checklist
                </p>
                <ul className="mt-3 space-y-2 text-[13px] text-[#2b2522]">
                  {[
                    { label: "Rich text formatting", done: true },
                    { label: "Checkable checklist.", done: true },
                    { label: "Uploaded photo", done: false },
                  ].map((item) => (
                    <li key={item.label} className="flex items-center gap-2">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-sm border ${
                          item.done
                            ? "border-[#f28b6b] bg-[#f28b6b] text-white"
                            : "border-[#d8cfc4] bg-white"
                        }`}
                      >
                        {item.done && (
                          <Check className="h-3 w-3" strokeWidth={3} />
                        )}
                      </span>
                      {item.label}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Color picker */}
              <div className="absolute bottom-6 left-0 z-20 flex items-center gap-2.5 rounded-xl bg-[#FCE2D9] px-4 py-3 shadow-[0_10px_28px_rgba(60,40,30,0.12)]">
                {swatches.map((color) => (
                  <span
                    key={color}
                    className="h-6 aspect-square rounded-full border-2 border-white shadow-[0_5px_10px_rgba(0,0,0,0.10)]"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Features */}
          <section className="mt-20 grid gap-8 grid-cols-2 lg:grid-cols-3 pb-10">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon className="h-6 w-6 text-[#ee8a6c]" strokeWidth={1.5} />
                <h3 className="mt-4 text-lg font-semibold text-[#1c1715]">
                  {title}
                </h3>
                <p className="mt-1 max-w-55 text-base leading-snug text-[#2b2522]">
                  {text}
                </p>
              </div>
            ))}
          </section>
        </div>
      </div>
    </GradientPage>
  );
};

export default LandingPage;
