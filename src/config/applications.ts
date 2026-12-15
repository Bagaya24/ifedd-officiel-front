export interface AppInfo {
    readonly slug: string;
    readonly name: string;
    readonly description: string;
    readonly image: string;
    readonly apkPath: string;
    readonly accent: string;
}


export const applications: readonly AppInfo[] = [
    {
        slug: "akiba-heri",
        name: "Akiba Heri",
        description: "AKIBA-HERI est une application mobile dédiée à la gestion financière des AVEC et GCEC. Elle facilite l'enregistrement des épargnes, des prêts et des remboursements, tout en renforçant la transparence, la traçabilité et la bonne gourvenance des groupes communautaires.",
        image: "/images/applications/akiba-heri.png",
        apkPath: "applications/Akiba%20Heri.apk",
        accent: "#2e7d32"
    },
    {
        slug: "efficacity-library",
        name: "Efficacity Library",
        description: "Efficacity-Library est une application de lecture et d'apprentissage conçue par IFEDD-RDC pour renforcer les capacités des acteurs communautaires et institutionnels.",
        image: "/images/applications/efficacity-library.png",
        apkPath: "applications/Efficacity%20Library.apk",
        accent: "#1769aa",
    }
]


export const installSteps = [
    {
        title: "Téléchargez le fichier",
        text: "Touchez « Télécharger » : le fichier .apk arrive dans le dossier Téléchargements de votre téléphone.",
    },
    {
        title: "Autorisez l’installation",
        text: "Si Android vous le demande, autorisez l’installation d’applications depuis votre navigateur.",
    },
    {
        title: "Ouvrez et installez",
        text: "Ouvrez le fichier téléchargé, puis suivez les étapes affichées à l’écran.",
    },
] as const;