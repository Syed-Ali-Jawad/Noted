import { createElement, useMemo } from "react";
import Logo from "../assets/logo.svg";
import { useLocation, useNavigate } from "react-router-dom";
import type { SideBarOption } from "@/types/common.type";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { PAGE_ROUTES, SIDEBAR_OPTIONS } from "@/shared/constants/constants";
import { getUserProfile } from "@/api/user.api";
import useSWR from "swr";

const Sidebar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { data: userProfile, error: profileError } = useSWR(
    "/user",
    getUserProfile,
  );

  const initials = useMemo(
    () =>
      userProfile?.name.split(" ").reduce((acc, name) => {
        if (acc.length < 2) acc += name.charAt(0).toUpperCase();
        return acc;
      }, ""),
    [userProfile?.name],
  );

  const handleProfileClick = () => {
    if (!userProfile?.isDemoAccount) navigate(PAGE_ROUTES.profile);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate(PAGE_ROUTES.landing, { replace: true });
  };

  return (
    <aside className="w-60 mt-4 bg-white hidden lg:flex rounded-xl h-[95dvh]  max-h-173.25 p-6 sticky top-4  flex-col justify-between">
      <div>
        <div className="flex">
          <img src={Logo} className="h-12 w-auto" alt="Logo" />
          <div>
            <p className="text-2xl font-semibold text-primary">oted</p>
            <p className="text-center  font-semibold text-slate-500 text-xs">
              Personal Sanctuary
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-y-3 text-[#625E59] text-base">
          {SIDEBAR_OPTIONS.map((option: SideBarOption) => {
            const isSelected = option.routeTo === pathname;
            return (
              <button
                className={cn(
                  "flex gap-2 items-center rounded-full text-sm px-4 py-3 box-border  cursor-pointer font-medium transition-all duration-100",
                  isSelected && "bg-primary/5 text-primary",
                )}
                onClick={() => {
                  navigate(option.routeTo);
                }}
                key={option.title}
              >
                <span>
                  {createElement(option.icon, {
                    size: 20,
                    className: `${isSelected ? `fill-primary ${option.selectedClasses}` : "fill-none"}`,
                  })}
                </span>
                <span>{option.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!profileError && !userProfile?.isDemoAccount ? (
        <div className="flex items-center justify-between">
          <div
            className="flex gap-x-3 items-center cursor-pointer"
            onClick={handleProfileClick}
          >
            <div className="uppercase h-8 aspect-square bg-white border-2 rounded-full flex items-center justify-center border-primary shadow-md font-semibold text-primary">
              {initials}
            </div>
            <span className="text-sm font-medium">{userProfile?.name}</span>
          </div>
          <button onClick={handleLogout} className="cursor-pointer">
            <LogOut size={22} className="text-primary" />
          </button>
        </div>
      ) : (
        <button
          onClick={handleLogout}
          className="w-full cursor-pointer hover:opacity-90 transition-opacity duration-300 bg-primary rounded-lg py-2 text-white font-semibold shadow-[0px_0px_4px_rgba(0,0,0,0.4)]"
        >
          Sign Out
        </button>
      )}
    </aside>
  );
};

export default Sidebar;
