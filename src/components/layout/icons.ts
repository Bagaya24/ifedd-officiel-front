import { BriefcaseIcon, 
    FacebookLogoIcon, 
    FileTextIcon, 
    HandshakeIcon, 
    ImagesIcon, 
    LinkedinLogoIcon, 
    NewspaperIcon, 
    SquaresFourIcon, 
    UsersThreeIcon, 
    XLogoIcon, 
    YoutubeLogoIcon } from "@phosphor-icons/react/dist/ssr";
import { type AdminNavKey, type SocialKey } from "@/config/site";
import { type Icon } from "@phosphor-icons/react";

export const adminIcons: Record<AdminNavKey, Icon> = {
    articles: NewspaperIcon,
    photos: ImagesIcon,
    partenaires: HandshakeIcon,
    rapports: FileTextIcon,
    projets: SquaresFourIcon,
    offres: BriefcaseIcon,
    candidatures: UsersThreeIcon,
}

export const socialIcons: Record<SocialKey, Icon> = {
    x: XLogoIcon,
    youtube: YoutubeLogoIcon,
    facebook: FacebookLogoIcon,
    linkedin: LinkedinLogoIcon
};