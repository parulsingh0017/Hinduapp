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
  /** Good as the single centrepiece on the altar (a whole murti, plain background). */
  altar?: boolean;
  credit: { title: string; creator: string; license: string; url: string };
};

export const PHOTOS: Photo[] = [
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
