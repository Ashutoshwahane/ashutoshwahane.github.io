// Screenshots and tints the card uses for each app (small webp copies in /home/).
export const SHOTS: Record<string, { src: string; w: number; h: number; tint: string }> = {
  glasspad: { src: '/home/glasspad.webp', w: 240, h: 520, tint: '#3D7BF0' },
  dialback: { src: '/home/dialback.webp', w: 240, h: 534, tint: '#9DB44B' },
  'leonida-insider': { src: '/home/leonida.webp', w: 240, h: 521, tint: '#D9417A' },
  bookmyworkshop: { src: '/home/bookmyworkshop.webp', w: 240, h: 521, tint: '#1F9BE0' },
};
// "Get it on the App Store ↗" -> "App Store ↗", as in the approved drill-in preview
export const shortCta = (label: string) => label.replace(/^Get it on (the )?/i, '');
