export interface ShareTarget {
    readonly key: "whatsapp" | "facebook" | "x" | "linkedin";
    readonly label: string;
    readonly href: string;
}

export function getShareTargets(url: string, title: string): ShareTarget[] {
    const u = encodeURIComponent(url);
    const t = encodeURIComponent(title);

    return [
        { key: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
        { key: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
        { key: "x", label: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
        { key: "linkedin", label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    ]
}