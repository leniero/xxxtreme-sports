import { Img, Product, Variant } from './types';

interface ItemImageSpec {
  name: string;
  alt: string;
  w: number;
  h: number;
  dw: number;
  dh: number;
}

interface ItemSpec {
  handle: string;
  title: string;
  subtitle: string;
  price: string;
  paragraphs: string[];
  tags: string[];
  images: ItemImageSpec[];
}

const SIZES = ['XS', 'S', 'M', 'L', 'XL'] as const;

const ITEMS: ItemSpec[] = [
  {
    handle: 'team-palestine-i',
    title: 'Team Palestine I',
    subtitle: 'LS Printed Jersey Top',
    price: '150.00',
    paragraphs: [
      "The 'Team Palestine I' Print is the first in a series of narrative-driven prints designed by Esaadi for XXXtremeSports. Drawing from cultural references across the Pan-Arab region, Queer communities and youth-lead aesthetics, the printed tops bring together Functionality and identity, bringing culturally relevant storytelling and artistry into functional and reliable garments and staple sportswear pieces.",
      'Tight-fitted long sleeve shirt with turtleneck cutout collar in heavyweight matte Lycra, Featuring an inspired Palestinian flag print, designed and developed in-house and Locally in London. The shirt is made in stretch fabric and is designed to be compressed On the user. **Please refer to size guidance for accurate fitting notes**',
    ],
    tags: ['print', 'jersey', 'featured'],
    images: [
      { name: 'img1_front', alt: 'Team Palestine I — front view on model', w: 371, h: 1237, dw: 244.9, dh: 816.4 },
      { name: 'img2_side', alt: 'Team Palestine I — side view on model', w: 387, h: 1383, dw: 255.4, dh: 912.8 },
      { name: 'img3_back', alt: 'Team Palestine I — back view on model', w: 513, h: 1346, dw: 338.6, dh: 888.4 },
      { name: 'img4_flat_front', alt: 'Team Palestine I — flat lay front', w: 1040, h: 892, dw: 465.9, dh: 399.6 },
      { name: 'img5_flat_spread', alt: 'Team Palestine I — flat lay spread', w: 1040, h: 508, dw: 799.4, dh: 390.5 },
      { name: 'img6_warp', alt: 'Team Palestine I — warped detail', w: 1040, h: 705, dw: 745.2, dh: 505.2 },
    ],
  },
  {
    handle: 'power-tank-top',
    title: 'Power (Tank) Top',
    subtitle: 'Knitted Tank Top',
    price: '150.00',
    paragraphs: [
      'The Power (Tank) Top is the hero piece of the XXXtremeSports brand, leveraging innovative knitwear technology and construction developed by Esaadi, and provides the base for all future knitwear developments for the brand, utilising curated, quality yarns for shaping, endurance and mobility providing functionality and sexuality to its wearer.',
      'Fitted knitted-tank top with shoulder cutouts, 2-3ply pima cotton base in black, and illusion-ribbing on the neckline, armholes and hem, composed of 4ply mercerised cotton in black and gray, and fine elastic yarn in black, linked in a contrasting 4ply mercerised cotton in blue. **Please refer to size guidance for accurate fitting notes**',
    ],
    tags: ['knitwear', 'hero', 'featured'],
    images: [
      { name: 'img1_front', alt: 'Power (Tank) Top — front view on model', w: 492, h: 1403, dw: 324.7, dh: 926.0 },
      { name: 'img2_side', alt: 'Power (Tank) Top — side view on model', w: 447, h: 1438, dw: 295.0, dh: 949.1 },
      { name: 'img3_back', alt: 'Power (Tank) Top — back view on model', w: 490, h: 1272, dw: 323.4, dh: 839.5 },
      { name: 'img4_flat_front', alt: 'Power (Tank) Top — flat lay front', w: 1041, h: 1640, dw: 373.8, dh: 588.8 },
      { name: 'img5_flat_back', alt: 'Power (Tank) Top — flat lay back', w: 1192, h: 1640, dw: 373.5, dh: 513.8 },
      { name: 'img6_flat_back_hivis', alt: 'Power (Tank) Top — flat lay back hi-vis detail', w: 1404, h: 1640, dw: 408.7, dh: 477.5 },
    ],
  },
  {
    handle: 'team-omar',
    title: 'Team Omar',
    subtitle: 'LS Printed Jersey Top',
    price: '150.00',
    paragraphs: [
      "The 'Team Omar' Print is part of a series of narrative-driven prints designed by Esaadi for XXXtremeSports. Drawing from cultural references across the Pan-Arab region, Queer communities and youth-lead aesthetics, the printed tops bring together Functionality and identity, bringing culturally relevant storytelling and artistry into functional and reliable garments and staple sportswear pieces.",
      'Tight-fitted long sleeve shirt with turtleneck cutout collar in heavyweight matte Lycra, featuring a customised polka dot portrait print of the designer, designed and developed in-house and Locally in London. The shirt is made in stretch fabric and is designed to be compressed On the user. **Please refer to size guidance for accurate fitting notes**',
    ],
    tags: ['print', 'jersey'],
    images: [
      { name: 'img1_front', alt: 'Team Omar — front view on model', w: 493, h: 1407, dw: 325.4, dh: 928.6 },
      { name: 'img2_side', alt: 'Team Omar — side view on model', w: 416, h: 1406, dw: 274.6, dh: 928.0 },
      { name: 'img3_back', alt: 'Team Omar — back view on model', w: 633, h: 1371, dw: 417.8, dh: 904.9 },
      { name: 'img4_flat_front', alt: 'Team Omar — flat lay front', w: 1640, h: 1244, dw: 509.6, dh: 386.6 },
      { name: 'img5_warp', alt: 'Team Omar — warped detail', w: 1640, h: 1429, dw: 599.9, dh: 522.7 },
    ],
  },
  {
    handle: 'team-palestine-ii',
    title: 'Team Palestine II',
    subtitle: 'LS Printed Jersey Top',
    price: '150.00',
    paragraphs: [
      "The 'Team Palestine II' Print is part of a series of narrative-driven prints designed by Esaadi for XXXtremeSports. Drawing from cultural references across the Pan-Arab region, Queer communities and youth-lead aesthetics, the printed tops bring together Functionality and identity, bringing culturally relevant storytelling and artistry into functional and reliable garments and staple sportswear pieces.",
      'Tight-fitted long sleeve shirt with turtleneck cutout collar in heavyweight matte Lycra, featuring a reinterpreted kuffieyeh print, designed and developed in-house and Locally in London. The shirt is made in stretch fabric and is designed to be compressed On the user. **Please refer to size guidance for accurate fitting notes**',
    ],
    tags: ['print', 'jersey'],
    images: [
      { name: 'img1_front', alt: 'Team Palestine II — front view on model', w: 430, h: 1282, dw: 283.8, dh: 846.1 },
      { name: 'img2_side', alt: 'Team Palestine II — side view on model', w: 429, h: 1294, dw: 283.1, dh: 854.0 },
      { name: 'img3_back', alt: 'Team Palestine II — back view on model', w: 478, h: 1237, dw: 315.5, dh: 816.4 },
      { name: 'img4_flat_front', alt: 'Team Palestine II — flat lay front', w: 1640, h: 1287, dw: 494.8, dh: 388.3 },
      { name: 'img5_flat_spread', alt: 'Team Palestine II — flat lay spread', w: 1640, h: 776, dw: 789.8, dh: 373.7 },
      { name: 'img6_warp', alt: 'Team Palestine II — warped detail', w: 1640, h: 1252, dw: 627.5, dh: 479.0 },
    ],
  },
  {
    handle: 'team-poppers',
    title: 'Team Poppers',
    subtitle: 'LS Printed Jersey Top',
    price: '150.00',
    paragraphs: [
      "The 'Team Poppers' Print is part of a series of narrative-driven prints designed by Esaadi for XXXtremeSports. Drawing from cultural references across the Pan-Arab region, Queer communities and youth-lead aesthetics, the printed tops bring together Functionality and identity, bringing culturally relevant storytelling and artistry into functional and reliable garments and staple sportswear pieces.",
      'Tight-fitted long sleeve shirt with turtleneck cutout collar in heavyweight matte Lycra, featuring a chemically inspired print, designed and developed in-house and Locally in London. The shirt is made in stretch fabric and is designed to be compressed On the user. **Please refer to size guidance for accurate fitting notes**',
    ],
    tags: ['print', 'jersey'],
    images: [
      { name: 'img1_front', alt: 'Team Poppers — front view on model', w: 533, h: 1438, dw: 351.8, dh: 949.1 },
      { name: 'img2_side', alt: 'Team Poppers — side view on model', w: 715, h: 968, dw: 471.9, dh: 638.9 },
      { name: 'img3_back', alt: 'Team Poppers — back view on model', w: 548, h: 1313, dw: 361.7, dh: 866.6 },
      { name: 'img4_flat_front', alt: 'Team Poppers — flat lay front', w: 1640, h: 1483, dw: 493.3, dh: 446.1 },
      { name: 'img5_flat_spread', alt: 'Team Poppers — flat lay spread', w: 1640, h: 816, dw: 783.8, dh: 390.0 },
      { name: 'img6_warp', alt: 'Team Poppers — warped detail', w: 1640, h: 920, dw: 820.0, dh: 460.0 },
    ],
  },
];

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function paragraphsToHtml(paragraphs: string[]): string {
  return paragraphs
    .map((p) => {
      const html = escapeHtml(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      return `<p>${html}</p>`;
    })
    .join('');
}

export const MOCK_PRODUCTS: Product[] = ITEMS.map((item, i) => {
  const money = { amount: item.price, currencyCode: 'GBP' };
  const images: Img[] = item.images.map((spec) => ({
    url: `products/${item.handle}/${spec.name}.png`,
    glowUrl: `products/${item.handle}/${spec.name}_glow.png`,
    altText: spec.alt,
    width: spec.w,
    height: spec.h,
    designWidth: spec.dw,
    designHeight: spec.dh,
  }));
  // Use the flat front shot for shop grid thumbnails / cutouts if available, else front model shot.
  const thumb = images.find((img) => img.url.includes('flat_front')) ?? images[0];
  const variants: Variant[] = SIZES.map((size, s) => ({
    id: `gid://mock/ProductVariant/${i}-${s}`,
    title: size,
    availableForSale: true,
    price: money,
    selectedOptions: [{ name: 'Size', value: size }],
    image: thumb,
  }));

  return {
    id: `gid://mock/Product/${item.handle}`,
    handle: item.handle,
    title: item.title,
    subtitle: item.subtitle,
    description: item.paragraphs.map((p) => p.replace(/\*\*/g, '')).join('\n\n'),
    descriptionHtml: paragraphsToHtml(item.paragraphs),
    vendor: 'XXXtreme Sports',
    tags: item.tags,
    featuredImage: thumb,
    images,
    cutout: thumb,
    motion: { depth: 0.3 + (i % 3) * 0.25, spin: (i % 2 === 0 ? 1 : -1) * 4, scale: 1 },
    options: [{ name: 'Size', values: [...SIZES] }],
    variants,
    priceRange: { min: money, max: money },
  };
});
