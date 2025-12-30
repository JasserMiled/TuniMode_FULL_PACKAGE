"use client";

import { useState } from "react";
import Link from "next/link";
import Drawer from "@/src/components/Drawer";
import {
  MdHome,
  MdInfo,
  MdDescription,
  MdContactMail,
} from "react-icons/md";
import { ArrowRightOnRectangleIcon } from "@heroicons/react/24/solid";

/* ================= HAMBURGER ICON ================= */
function HamburgerIcon() {
  return (
    <div className="flex flex-col items-center gap-[3px]">
      <span className="block w-6 h-[2px] bg-white rounded-full" />
      <span className="block w-6 h-[2px] bg-white rounded-full" />
      <span className="block w-6 h-[2px] bg-white rounded-full" />
    </div>
  );
}

export default function AuthHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const drawerLinks = [
    { href: "/", label: "Accueil", Icon: MdHome },
    { href: "/about", label: "À propos", Icon: MdInfo },
    { href: "/terms", label: "Conditions d'utilisation", Icon: MdDescription },
    { href: "/contact", label: "Contact", Icon: MdContactMail },
  ];

  return (
    <>
      {/* HEADER */}
      <header className="relative z-50 bg-primary text-white">
        <div className="flex items-center px-4 py-3">
          {/* LEFT : DRAWER */}
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Menu"
            className="p-2 hover:opacity-70 transition"
          >
            <HamburgerIcon />
          </button>

          {/* LOGO */}
          <Link href="/" className="flex items-center ml-3">
            <img
              src="/tunimode_logo.svg"
              alt="TuniMode"
              className="h-8 w-auto"
            />
          </Link>

          {/* RIGHT : LOGIN */}
          <Link
            href="/auth/login"
            className="ml-auto flex items-center gap-1 text-md !text-white hover:opacity-90 transition"
          >
            <ArrowRightOnRectangleIcon className="w-6 h-5" />
            <span>Se connecter</span>
          </Link>
        </div>
      </header>

      {/* NAV DRAWER */}
      {drawerOpen && (
        <Drawer
          open
          onClose={() => setDrawerOpen(false)}
          side="left"
          title="Menu"
        >
          <nav className="py-4">
            <ul className="space-y-1">
              {drawerLinks.map(({ href, label, Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
                  >
                    <Icon className="text-xl text-neutral-600" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Drawer>
      )}
    </>
  );
}
