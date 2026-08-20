"use client";
import { Instagram } from "lucide-react";
import React from "react";
import { LinktreeIcon, TikTokIcon, WhatsAppIcon } from "../UI/Icons/Social";
import { clubInfo } from "@/lib/data/club-info";

type IconProps = React.SVGAttributes<SVGSVGElement>;

export const SocialLinks: React.FC<{ size?: number }> = ({ size = 20 }) => {
  const socialItems: {
    href: string;
    Icon: React.FC<IconProps>;
    label: string;
  }[] = [
    {
      href: clubInfo.socialMedia.instagram,
      Icon: Instagram,
      label: "Instagram",
    },
    { href: clubInfo.socialMedia.tiktok, Icon: TikTokIcon, label: "TikTok" },
    {
      href: clubInfo.socialMedia.whatsapp,
      Icon: WhatsAppIcon,
      label: "WhatsApp",
    },
    {
      href: clubInfo.socialMedia.linktree,
      Icon: LinktreeIcon,
      label: "Linktree",
    },
  ];

  return (
    <ul className="flex gap-3">
      {socialItems.map((item) => (
        <li key={item.label}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            className="transition-opacity duration-200 hover:opacity-70"
          >
            <item.Icon width={size} height={size} />
          </a>
        </li>
      ))}
    </ul>
  );
};
