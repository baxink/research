import { z } from 'astro/zod';

export const imageSchema = z.object({
  src: z.string(),
  alt: z.string(),
  position: z.string().optional(),
  mobile_position: z.string().optional(),
  credit: z.string().optional(),
  source: z.url().optional(),
  license: z.url().optional(),
  caption: z.string().optional(),
});

export type Artwork = z.infer<typeof imageSchema>;

export const artwork = {
  harbour: {
    src: '/assets/img/editorial/refuge.webp',
    alt: '水彩画中一艘明轮拖船拖带帆船驶出怀特黑文港',
    credit: '明轮拖船 Refuge 驶出怀特黑文港 · Charles J. de Lacey · 1901 · Royal Museums Greenwich',
    source: 'https://commons.wikimedia.org/wiki/File:Paddle_tug_Refuge_towing_out_of_Whitehaven_Harbour,_1901_RMG_PY9121.jpg',
    position: '38% 51%',
  },
  tug: {
    src: '/assets/img/editorial/tug-engraving.webp',
    alt: '十九世纪版画描绘明轮拖船拖带一艘帆装军舰',
    credit: '明轮拖船拖带帆装军舰 · 1855 · Library of Congress',
    source: 'https://commons.wikimedia.org/wiki/File:Stern_paddle-wheel_steam_tugboat_towing_British_warship_LCCN2006691756.jpg',
    position: '56% 60%',
    mobile_position: '14% 60%',
  },
  packet: {
    src: '/assets/img/editorial/steam-packet.webp',
    alt: '石版画中的客运蒸汽船顶着风浪穿过英吉利海峡',
    credit: '加来至多佛的蒸汽邮船 · 约 1823 · British Museum',
    source: 'https://commons.wikimedia.org/wiki/File:The_Mail_Steam_Packet_from_Calais_to_Dover,_Crossing_the_Channel_Against_Wind_and_Tide_(BM_1876,0510.263).jpg',
    position: '55% 56%',
  },
  engine: {
    src: '/assets/img/editorial/marine-engine.webp',
    alt: '十九世纪的船用蒸汽机版画',
    credit: '船用蒸汽机 · 约 1861 · Wellcome Collection',
    source: 'https://commons.wikimedia.org/wiki/File:Engineering;_a_steam_engine,_on_board_a_ship._Engraving_c.18_Wellcome_V0024629.jpg',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    position: '50% 45%',
  },
  dock: {
    src: '/assets/img/editorial/dry-dock.webp',
    alt: '干船坞的历史剖面版画',
    credit: '干船坞剖面 · William Miller，据 Walter Ferrier · 1848 · Wellcome Collection',
    source: 'https://commons.wikimedia.org/wiki/File:Ship-building;_a_dry_dock._Engraving_by_W._Miller,_1848,_aft_Wellcome_V0024377.jpg',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    position: '48% 33%',
  },
} satisfies Record<string, Artwork>;
