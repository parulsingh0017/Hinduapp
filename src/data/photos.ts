/**
 * Modern photographs of real murtis, under free licences (CC0 / CC BY / CC BY-SA),
 * found through Openverse. Each carries the credit its licence asks for; the
 * credits screen lists them all. Photos come before the old paintings wherever
 * a deity picture is shown.
 */
export type Photo = {
  id: string;
  deityId: string;
  src: number;
  /** Where to anchor a crop, 0 = top. */
  focus: number;
  /** Where to anchor a crop sideways, 0 = left edge (default 0.5, the centre). */
  focusX?: number;
  /** Good as the single centrepiece on the altar (a whole murti, plain background). */
  altar?: boolean;
  /** A transparent cut-out: used only on the 3D altar, standing without a frame. */
  cutout?: boolean;
  /** A real photo of this temple's own deity, usable as that temple's darshan picture. */
  temple?: string;
  credit: { title: string; creator: string; license: string; url: string };
};

export const PHOTOS: Photo[] = [
  {
    id: 'shiva-shrine',
    deityId: 'shiva',
    src: require('../../assets/photos/shiva-shrine.jpg'),
    focus: 0.35,
    credit: { title: 'Shivling decoration', creator: 'Kasyap', license: 'CC0 1.0', url: 'https://commons.wikimedia.org/w/index.php?curid=187098005' },
  },
  {
    id: 'mahakal-shringar',
    deityId: 'shiva',
    src: require('../../assets/photos/mahakal-shringar.jpg'),
    focus: 0.3,
    temple: 'mahakal',
    credit: { title: 'Mahakaleshwar Temple', creator: 'Ritikgarg2107', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/w/index.php?curid=63292411' },
  },
  {
    id: 'lakshmi-altar',
    deityId: 'lakshmi',
    src: require('../../assets/photos/lakshmi-altar.jpg'),
    focus: 0.3,
    altar: true,
    credit: { title: 'Lakshmi on Alpana', creator: 'Arnab Dutta (Jonoikobangali)', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/w/index.php?curid=4996766' },
  },
  {
    id: 'radha-krishna-iskcon',
    deityId: 'krishna',
    src: require('../../assets/photos/radha-krishna-iskcon.jpg'),
    focus: 0.2,
    credit: { title: 'New Mayapur Radha Krishna murtis', creator: 'Ilya Mauter', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/w/index.php?curid=16168376' },
  },
  {
    id: 'krishna-bal',
    deityId: 'krishna',
    src: require('../../assets/photos/krishna-bal-cutout.png'),
    focus: 0.5,
    altar: true,
    cutout: true,
    credit: { title: 'Silver-plated blue Laddu Gopal idol (background removed)', creator: 'HanumanSevak2025', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/w/index.php?curid=172180815' },
  },
  {
    id: 'durga-pandal',
    deityId: 'durga',
    src: require('../../assets/photos/durga-pandal.jpg'),
    focus: 0.25,
    altar: true,
    credit: { title: 'Bagbazar Sarbojanin, 2010', creator: 'Arnab Dutta (Jonoikobangali)', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/w/index.php?curid=11774784' },
  },
  {
    id: 'durga-close',
    deityId: 'durga',
    src: require('../../assets/photos/durga-close.jpg'),
    focus: 0.2,
    credit: { title: 'Divya Maa Durga Pratima, Malda', creator: 'Dibyaindu', license: 'CC BY 4.0', url: 'https://commons.wikimedia.org/w/index.php?curid=154091610' },
  },
  {
    id: 'vishnu-lotus',
    deityId: 'vishnu',
    src: require('../../assets/photos/vishnu-lotus.jpg'),
    focus: 0.2,
    altar: true,
    credit: { title: 'Vishnu, Kumartuli Park Sarbojanin, 2010', creator: 'Arnab Dutta (Jonoikobangali)', license: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/w/index.php?curid=11815786' },
  },
  {
    id: 'ganesha-lalbaug',
    deityId: 'ganesha',
    src: require('../../assets/photos/ganesha-lalbaug.jpg'),
    focus: 0.2,
    focusX: 0, // his face is on the left of the frame
    credit: { title: 'Lalbaghcha Raja 1', creator: 'myriad ways', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/10788901@N04/4992475663' },
  },
  {
    id: 'ganesha-pink-idol',
    deityId: 'ganesha',
    src: require('../../assets/photos/ganesha-pink-idol.jpg'),
    focus: 0.3,
    altar: true,
    credit: { title: 'I saw the angel in the marble and carved until I set him free', creator: 'legends2k', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/36674132@N02/5273187645' },
  },
  {
    id: 'hanuman-ram-in-heart',
    deityId: 'hanuman',
    src: require('../../assets/photos/hanuman-ram-in-heart.jpg'),
    focus: 0.3,
    credit: { title: 'Hanuman Murti, Pamarth Ashram', creator: 'deepaknaik1988', license: 'CC BY-SA 2.0', url: 'https://www.flickr.com/photos/198545202@N05/52988942922' },
  },
  {
    id: 'hanuman-brass',
    deityId: 'hanuman',
    src: require('../../assets/photos/hanuman-brass.jpg'),
    focus: 0.4,
    altar: true,
    credit: { title: 'Hanuman', creator: 'justfluff', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/75398626@N08/6775794095' },
  },
];

export const photosFor = (deityId: string) => PHOTOS.filter((p) => p.deityId === deityId);
/** A real photo of a temple's own deity, by temple id. */
export const templePhoto = (templeId: string) => PHOTOS.find((p) => p.temple === templeId)?.src;

/** The sideways crop anchor for a picture: the photo's own focusX, else the centre. */
export function cropX(src: unknown): `${number}%` {
  const p = PHOTOS.find((x) => x.src === src);
  return `${Math.round((p?.focusX ?? 0.5) * 100)}%`;
}
