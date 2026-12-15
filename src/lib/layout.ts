/**
 * Conteneur « large » : 72 rem (comme `max-w-6xl`) sur mobile et tablette, puis 90 % de la
 * largeur de l'écran à partir de la taille ordinateur (plafonné à 2400 px sur les écrans géants).
 * À utiliser pour les sections qui doivent occuper presque tout l'écran.
 */
export const WIDE_CONTAINER = "mx-auto w-full max-w-6xl lg:max-w-[min(90vw,2400px)]";