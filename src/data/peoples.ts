/** The nine group pictures at the top of the gallery: three soldiers of each people, rendered from the game's models. */
export type People = {
  name: string;
  /** Kingdom id: the page /factions/<id>/. */
  faction: string;
  /** File name in public/images/peoples, without the ending. */
  picture: string;
  alt: string;
};

export const PEOPLES: People[] = [
  {
    name: 'Gondor, the Ithil Guard',
    faction: 'empire_w',
    picture: 'gondor',
    alt: 'Three Ithil Guards of Gondor in silver plate with tall black shields that bear the White Tree; the one in the middle wears a black winged helmet.',
  },
  {
    name: 'Rohan',
    faction: 'vlandia',
    picture: 'rohan',
    alt: 'Three warriors of Rohan with round green shields, brown leather and mail, and green cloaks; two raise swords, one holds a spear.',
  },
  {
    name: 'Lothlórien',
    faction: 'lothlorien',
    picture: 'lothlorien',
    alt: 'Three elves of Lothlórien in engraved armour and green cloaks: a swordsman, a spearman with a pale curved shield and an archer.',
  },
  {
    name: 'Erebor',
    faction: 'erebor',
    picture: 'erebor',
    alt: 'Three dwarves of Erebor in heavy steel and masked helmets, with a two-handed axe, a long spear and eight-sided shields.',
  },
  {
    name: 'Rhûn',
    faction: 'khuzait',
    picture: 'rhun',
    alt: 'Three soldiers of Rhûn in black, red and gold with tall curved shields and masked helmets, one with wide horns.',
  },
  {
    name: 'Mordor',
    faction: 'empire_s',
    picture: 'mordor',
    alt: 'Three soldiers of Mordor in dark steel and torn cloth with long swords; one shield bears the red Eye.',
  },
  {
    name: 'Isengard',
    faction: 'isengard',
    picture: 'isengard',
    alt: 'Three Uruk-hai of Isengard with the White Hand on their armour and tall shields, holding hooked blades.',
  },
  {
    name: 'Gundabad',
    faction: 'gundabad',
    picture: 'gundabad',
    alt: 'Three pale orcs of Gundabad in rough iron and fur, with spiked maces.',
  },
  {
    name: 'Dol Guldur',
    faction: 'dolguldur',
    picture: 'dolguldur',
    alt: 'Three warriors of Dol Guldur in black armour over green cloth, one with a fan of dark feathers on the helmet.',
  },
];

export function peoplePicture(people: People, width?: 960): string {
  return `/images/peoples/${people.picture}${width ? `-${width}w` : ''}.webp`;
}
