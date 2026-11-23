// The app's card hover (primary outline, no lift, no background change), shown for keyboard focus too. Cards whose
// title link is stretched over them (after:absolute after:inset-0) need the relative.
export const CARD_HOVER_CLASS =
  'relative h-full transition-shadow duration-200 focus-within:ring-2 focus-within:ring-primary hover:ring-2 hover:ring-primary';
