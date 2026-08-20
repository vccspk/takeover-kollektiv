import { Instagram } from "lucide-react";
import SocialIcon from "./SocialIcon";
import { WhatsAppIcon } from "@/components/UI/Icons/Social";
import { useLanguage } from "@/components/Providers/LanguageProvider";
import { clubInfo } from "@/lib/data/club-info";

const SocialLinks = () => {
  const { dict } = useLanguage();

  return (
    <div className="flex items-center justify-between">
      <p className="text-[11px] uppercase tracking-[0.25em] text-white/60">
        {dict.common.followUs}
      </p>
      <div className="flex items-center gap-2">
        <SocialIcon
          href={clubInfo.socialMedia.instagram}
          icon={Instagram}
          label="Instagram"
        />

        <SocialIcon
          href={clubInfo.socialMedia.whatsapp}
          icon={WhatsAppIcon}
          label="WhatsApp"
        />
      </div>
    </div>
  );
};

export default SocialLinks;
