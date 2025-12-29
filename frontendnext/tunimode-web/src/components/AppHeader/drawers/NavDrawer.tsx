"use client";

import { memo } from "react";

import Link from "next/link";

import Drawer from "@/src/components/Drawer";
import { MdContactMail, MdDescription, MdHome, MdInfo } from "react-icons/md";

type NavDrawerProps = {
  open: boolean;
  onClose: () => void;
};

const drawerLinks = [
  { href: "/", label: "Accueil", Icon: MdHome },
  { href: "/about", label: "À propos", Icon: MdInfo },
  { href: "/terms", label: "Conditions d'utilisation", Icon: MdDescription },
  { href: "/contact", label: "Contact", Icon: MdContactMail },
];

function NavDrawer({ open, onClose }: NavDrawerProps) {
  return (
    <Drawer open={open} onClose={onClose} side="left" title="Menu">
      <nav className="py-4">
        <ul className="space-y-1">
          {drawerLinks.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-3 hover:bg-neutral-100"
              >
                <Icon className="text-xl text-current" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Drawer>
  );
}

export default memo(NavDrawer);
