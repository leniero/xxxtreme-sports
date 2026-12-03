/**
 * Brand contact details and copy used across the inner pages.
 * Taken from Omar Esaadi's portfolio (omar-esaadi.com) — confirm with the client before launch.
 */
export const SITE = {
  email: 'oesaadi@gmail.com',
  instagram: { handle: '@xtremesportsxx', url: 'https://www.instagram.com/xtremesportsxx/' },
  designerSite: 'https://www.omar-esaadi.com',
} as const;

export const RECOGNITION = [
  { name: 'DAZED', note: 'Press recognition for the graduate collection.' },
  { name: '3EIB', note: 'London-based grassroots collective for Arab designers and creatives.' },
  { name: 'The Rage Mag', note: 'Press recognition for the graduate collection.' },
  {
    name: 'Institute of Digital Fashion × Oakley',
    note: "Runner-up for the 'Future 5' project.",
  },
] as const;

export interface MediaImage {
  src: string;
  alt: string;
  w: number;
  h: number;
}

export const LOOKBOOK: MediaImage[] = [
  { src: 'media/warp-palestine-i.jpg', alt: 'Team Palestine I jersey, twisted flat lay', w: 1400, h: 1050 },
  { src: 'media/warp-palestine-ii.jpg', alt: 'Team Palestine II jersey, twisted flat lay', w: 1050, h: 1400 },
  { src: 'media/warp-poppers.jpg', alt: 'Team Poppers jersey, twisted flat lay', w: 1400, h: 1050 },
  { src: 'media/warp-omar.jpg', alt: 'Team Omar jersey, twisted flat lay', w: 1400, h: 1050 },
];

export const ARCHIVE: MediaImage[] = [
  { src: 'media/sock-orange.jpg', alt: 'Orange knitted sock-shoe on a white sole', w: 1400, h: 933 },
  { src: 'media/sock-blue.jpg', alt: 'Blue ribbed knitted sock-shoe, side view', w: 1400, h: 933 },
  { src: 'media/sock-white.jpg', alt: 'White open-knit sock-shoe', w: 1400, h: 933 },
  { src: 'media/sock-blue-insole.jpg', alt: 'Blue knitted sock beside its moulded insole', w: 1400, h: 933 },
  { src: 'media/sock-blue-detail.jpg', alt: 'Blue knitted sock-shoe, detail', w: 1400, h: 933 },
  { src: 'media/process-knit.jpg', alt: 'Knit tank top development on the stand and in the sketchbook', w: 1156, h: 612 },
  { src: 'media/process-footwear.jpg', alt: 'Footwear development: fitting, sketchbook and sole', w: 1220, h: 512 },
];

export const RESEARCH: MediaImage[] = [
  { src: 'media/research-board-1.jpg', alt: 'Research board: sportswear, club and community references', w: 1400, h: 775 },
  { src: 'media/research-board-2.jpg', alt: 'Research board: dove motif, skateboards and print notes', w: 1400, h: 808 },
  { src: 'media/research-board-3.jpg', alt: 'Research board: nightlife, cycling and collage references', w: 1332, h: 802 },
  { src: 'media/print-panels-palestine.jpg', alt: 'Print panels for the Team Palestine jerseys', w: 1400, h: 642 },
  { src: 'media/print-panels-saints.jpg', alt: 'Print panels with the saint motif in green, blue and yellow', w: 1400, h: 646 },
];
