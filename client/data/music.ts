export interface Song {
  id: number;
  title: string;
  artist: string;
  album: string;
  art: string;
  duration: number;
  streamUrl?: string;
  lyrics?: string[];
}

export interface Album {
  id: number;
  title: string;
  artist: string;
  art: string;
}

export interface Playlist {
  id: number;
  title: string;
  art: string;
  songIds: number[];
}

const B = "https://api.builder.io/api/v1/image/assets/TEMP/";

export const SONGS: Song[] = [
  {
    id: 1,
    title: "Stress Relief",
    artist: "late night drive home",
    album: "late night drive home",
    art: `${B}c4ff9679717c2fb72761e9ae89e34fbfa314cf0f?width=400`,
    duration: 245,
    lyrics: [
      "Give up with me now",
      "long, baby",
      "Not even quicksand could keep you here",
      "with me",
      "I had you in my head,",
      "baby, every day",
      "Towards the end, I just",
      "couldn't hear your",
      "name",
      "It's stress relief from",
      "everything",
      "It's stress relief from",
      "everything",
      "You were the one thing",
      "keeping me sane",
      "Now you're gone and I",
      "feel the rain",
      "Washing over me",
      "cleansing the pain",
      "It's stress relief from",
      "everything",
    ],
  },
  {
    id: 2,
    title: "Jigsaw Falling Into Place",
    artist: "Radiohead",
    album: "In Rainbows",
    art: `${B}ebf64e77a2facf03abd27ce076da111abd7e98e2?width=200`,
    duration: 234,
  },
  {
    id: 3,
    title: "Something About You",
    artist: "Eyedress",
    album: "Mulholland Drive",
    art: `${B}fc2a0571d7d85e664d5938b982507cbd71aa85a5?width=200`,
    duration: 198,
  },
  {
    id: 4,
    title: "Karma Police",
    artist: "Radiohead",
    album: "OK Computer",
    art: `${B}2729c1dfe28a093fe282358713b1b61598e42816?width=200`,
    duration: 261,
  },
  {
    id: 5,
    title: "Impostor Syndrome",
    artist: "Bo Burnham",
    album: "Inside",
    art: `${B}c4ff9679717c2fb72761e9ae89e34fbfa314cf0f?width=200`,
    duration: 187,
  },
  {
    id: 6,
    title: "Until I Know",
    artist: "Panchiko",
    album: "D>E>A>T>H>M>E>T>A>L>",
    art: `${B}ebf64e77a2facf03abd27ce076da111abd7e98e2?width=200`,
    duration: 224,
  },
  {
    id: 7,
    title: "Twilight",
    artist: "Bôa",
    album: "Twilight",
    art: `${B}fc2a0571d7d85e664d5938b982507cbd71aa85a5?width=200`,
    duration: 213,
  },
  {
    id: 8,
    title: "Sweet to Dream",
    artist: "Jordana & TV Girl",
    album: "Something to Eat",
    art: `${B}21f882181eac4443a55f001d26466452e2d4b34e?width=200`,
    duration: 196,
  },
  {
    id: 9,
    title: "Weird Fishes/Arpeggi",
    artist: "Radiohead",
    album: "In Rainbows",
    art: `${B}ebf64e77a2facf03abd27ce076da111abd7e98e2?width=200`,
    duration: 318,
  },
  {
    id: 10,
    title: "End Of Beginning",
    artist: "Djo",
    album: "DECIDE",
    art: `${B}969d45b3971acc11c12ccdfa93398091d5ea7248?width=200`,
    duration: 202,
  },
  {
    id: 11,
    title: "Heart to Heart",
    artist: "Mac DeMarco",
    album: "This Old Dog",
    art: `${B}21f882181eac4443a55f001d26466452e2d4b34e?width=200`,
    duration: 231,
  },
  {
    id: 12,
    title: "Digital Silence",
    artist: "Unknown Mortal Orchestra",
    album: "IC-01 Hanoi",
    art: `${B}262a0542191d965e3e5eb6fe0c0c854880f13b1e?width=200`,
    duration: 178,
  },
  {
    id: 13,
    title: "Song 2",
    artist: "Blur",
    album: "Blur",
    art: `${B}0aad76fffb29678e9400abb5e4c2a33f5fc50d8a?width=200`,
    duration: 122,
  },
  {
    id: 14,
    title: "Flutter",
    artist: "Bonobo",
    album: "Black Sands",
    art: `${B}969d45b3971acc11c12ccdfa93398091d5ea7248?width=200`,
    duration: 243,
  },
];

export const ALBUMS: Album[] = [
  {
    id: 1,
    title: "Impacto",
    artist: "Juanes",
    art: `${B}e7a50ef201affed3396c004e8954f38a300a1de7?width=252`,
  },
  {
    id: 2,
    title: "Good & Evil",
    artist: "Tally Hall",
    art: `${B}17a9cd0d75ff4a8162b6d5b23e1d8d4d19f1e603?width=252`,
  },
  {
    id: 3,
    title: "End of Beginning",
    artist: "Djo",
    art: `${B}d35c329d5656a7275c5f6bd6d14a3f3916388548?width=252`,
  },
];

export const PLAYLISTS: Playlist[] = [
  {
    id: 1,
    title: "Gece Sürüşü",
    art: `${B}e7a50ef201affed3396c004e8954f38a300a1de7?width=252`,
    songIds: [1, 3, 7, 10],
  },
  {
    id: 2,
    title: "Şehir Işıkları",
    art: `${B}17a9cd0d75ff4a8162b6d5b23e1d8d4d19f1e603?width=252`,
    songIds: [2, 4, 6, 9],
  },
  {
    id: 3,
    title: "Melankoli",
    art: `${B}d35c329d5656a7275c5f6bd6d14a3f3916388548?width=252`,
    songIds: [3, 5, 8, 11],
  },
];

export const RECENTLY_PLAYED = [2, 3, 4, 5];

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function getSongById(id: number): Song | undefined {
  return SONGS.find((s) => s.id === id);
}
