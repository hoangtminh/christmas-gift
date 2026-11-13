export interface ChristmasSong {
  id: string;
  title: string;
  artist: string;
  youtubeId: string;
  icon: string;
  isDefault?: boolean;
}

export const CHRISTMAS_SONGS_PLAYLIST: ChristmasSong[] = [
  {
    id: 'jingle-bell-rock',
    title: 'Jingle Bell Rock',
    artist: 'Bobby Helms (1957)',
    youtubeId: 'itcMLwMEeMQ',
    icon: '🔔',
    isDefault: true,
  },
  {
    id: 'all-i-want-for-christmas',
    title: 'All I Want for Christmas Is You',
    artist: 'Mariah Carey',
    youtubeId: 'yXQViqx6GMY',
    icon: '💖',
  },
  {
    id: 'last-christmas',
    title: 'Last Christmas',
    artist: 'Wham!',
    youtubeId: 'E8gmARGvPlI',
    icon: '❄️',
  },
  {
    id: 'feliz-navidad',
    title: 'Feliz Navidad',
    artist: 'José Feliciano',
    youtubeId: 'xMtuVP8Mj4o',
    icon: '🌟',
  },
  {
    id: 'santa-tell-me',
    title: 'Santa Tell Me',
    artist: 'Ariana Grande',
    youtubeId: 'jnXxxKZ57Tw',
    icon: '🎁',
  },
  {
    id: 'let-it-snow',
    title: 'Let It Snow! Let It Snow! Let It Snow!',
    artist: 'Frank Sinatra',
    youtubeId: 'sE3uRRFVsmc',
    icon: '☃️',
  },
  {
    id: 'its-beginning-to-look-like-christmas',
    title: "It's Beginning to Look a Lot Like Christmas",
    artist: 'Michael Bublé',
    youtubeId: 'QJ5DOWPGxwg',
    icon: '🎄',
  },
  {
    id: 'we-wish-you-a-merry-christmas',
    title: 'We Wish You a Merry Christmas',
    artist: 'Christmas Carol & Songs',
    youtubeId: 'g-OF7KGyDis',
    icon: '🕯️',
  },
  {
    id: 'silent-night',
    title: 'Silent Night (Holy Night - Relaxing Piano)',
    artist: 'Instrumental Music',
    youtubeId: 'HXAZOG-ghP4',
    icon: '🎹',
  },
  {
    id: 'snowy-lofi',
    title: 'Snowy Christmas Days (Lo-Fi Hip Hop / Chillhop)',
    artist: 'Holiday Cozy Beats',
    youtubeId: 'Rnx08JFs6nQ',
    icon: '☕',
  },
];

/**
 * Bóc tách YouTube Video ID 11 ký tự từ nhiều định dạng URL khác nhau hoặc chuỗi ID trực tiếp
 */
export function extractYouTubeVideoId(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();

  // Nếu là ID 11 ký tự hợp lệ
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // watch?v=XXXXXXXXXXX
  const vMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (vMatch) return vMatch[1];

  // youtu.be/XXXXXXXXXXX
  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return shortMatch[1];

  // embed/XXXXXXXXXXX
  const embedMatch = trimmed.match(/embed\/([a-zA-Z0-9_-]{11})/);
  if (embedMatch) return embedMatch[1];

  // shorts/XXXXXXXXXXX
  const shortsMatch = trimmed.match(/shorts\/([a-zA-Z0-9_-]{11})/);
  if (shortsMatch) return shortsMatch[1];

  return null;
}

/**
 * Chuyển đổi cấu hình musicTrack của cây thành đối tượng bài hát ChristmasSong
 */
export function resolveSongFromTrackConfig(trackConfig?: string | null): ChristmasSong {
  const defaultSong = CHRISTMAS_SONGS_PLAYLIST[0]; // Jingle Bell Rock
  if (!trackConfig || trackConfig === 'jingle-bells') {
    return defaultSong;
  }

  // Tìm trong playlist có sẵn theo id
  const foundById = CHRISTMAS_SONGS_PLAYLIST.find((s) => s.id === trackConfig);
  if (foundById) return foundById;

  // Tìm theo YouTube ID
  const foundByYtId = CHRISTMAS_SONGS_PLAYLIST.find((s) => s.youtubeId === trackConfig);
  if (foundByYtId) return foundByYtId;

  // Nếu là YouTube ID hoặc URL tuỳ chỉnh
  const ytId = extractYouTubeVideoId(trackConfig);
  if (ytId) {
    const known = CHRISTMAS_SONGS_PLAYLIST.find((s) => s.youtubeId === ytId);
    if (known) return known;

    return {
      id: `custom-${ytId}`,
      title: `Nhạc Giáng Sinh Tùy Chọn (${ytId})`,
      artist: 'YouTube Video',
      youtubeId: ytId,
      icon: '🎶',
    };
  }

  return defaultSong;
}

