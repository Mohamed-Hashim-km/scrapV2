// Apple Music India links, artwork and streaming previews for the listening room.
export const tracks = [
  {
    title: "Ghost",
    artist: "Justin Bieber",
    href: "https://music.apple.com/in/album/ghost/1556175419?i=1556175854",
    audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/26/5e/56/265e5608-89e3-57bb-1a75-76cd713c6c9e/mzaf_6189811643293728539.plus.aac.p.m4a",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/f5/7a/9e/f57a9e6a-31c8-0784-dfbd-4a0120bfd4af/21UMGIM17517.rgb.jpg/300x300bb.jpg",
  },
  {
    title: "Dynamite",
    artist: "BTS",
    href: "https://music.apple.com/in/album/dynamite/1596532185?i=1596532400",
    audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/a3/a0/a6/a3a0a6b5-4715-b872-1aff-21e42634d9cd/mzaf_7224423421767640589.plus.aac.p.m4a",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/22/f3/8f/22f38fb9-1690-326a-d891-7aa946c2b06f/195497623273_Cover.jpg/300x300bb.jpg",
  },
  {
    title: "Stitches",
    artist: "Shawn Mendes",
    href: "https://music.apple.com/in/album/stitches/1440849566?i=1440849573",
    audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/94/21/b6/9421b693-1988-e473-2b1e-d28e41f9761e/mzaf_1875733691541207963.plus.aac.p.m4a",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/ef/06/de/ef06deeb-3890-e06f-905c-5686e23c2b88/15UMGIM06404.rgb.jpg/300x300bb.jpg",
  },
  {
    title: "The Happiest Girl",
    artist: "BLACKPINK",
    href: "https://music.apple.com/in/album/the-happiest-girl/1644020437?i=1644020445",
    audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/fa/9c/96/fa9c96e5-d513-28cb-e2cf-f9c8be6e1c5a/mzaf_14759574727439900216.plus.aac.p.m4a",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/a1/ad/94/a1ad94e7-4ef7-69ad-5c12-8318ba6fb6ca/BLACKPINK_BORN_PINK.jpg/300x300bb.jpg",
  },
  {
    title: "Shape of You",
    artist: "Ed Sheeran",
    href: "https://music.apple.com/in/album/shape-of-you/1193701079?i=1193701392",
    audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/44/c7/4f/44c74f0d-72dc-6143-d4d0-ba14d661ca0d/mzaf_9566898362556366703.plus.aac.p.m4a",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/15/e6/e8/15e6e8a4-4190-6a8b-86c3-ab4a51b88288/190295851286.jpg/300x300bb.jpg",
  },
  {
    title: "Faded",
    artist: "Alan Walker",
    href: "https://music.apple.com/in/album/faded/1196294554?i=1196294581",
    audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ab/18/d9/ab18d9e9-01f0-27ea-3a51-6e08585a0072/mzaf_14299744081264843911.plus.aac.p.m4a",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/0d/a3/1a/0da31af7-d0ff-9bee-c427-1b6d0336f6fc/886446321981.jpg/300x300bb.jpg",
  },
  {
    title: "Single Soon",
    artist: "Selena Gomez",
    href: "https://music.apple.com/in/album/single-soon/1703517713?i=1703517719",
    audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ac/1a/fb/ac1afb99-65e4-c17c-c104-dd1e3b74751c/mzaf_12834660421071390040.plus.aac.p.m4a",
    cover: "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/37/21/45/37214531-57d0-b6d2-5dcd-0a4b6318d86f/23UMGIM91977.rgb.jpg/300x300bb.jpg",
  },
].map(track => ({ ...track, id: track.title.toLowerCase().replaceAll(" ", "-"), note: track.artist }));

// A failed remote cover should never suspend the entire 3D room. Start with
// a labelled sleeve and paint the artwork onto it when the image arrives.
function useRecordCover(React, Three, track) {
  const texture = React.useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 300;
    const context = canvas.getContext("2d");
    context.fillStyle = "#6d261f";
    context.fillRect(0, 0, 300, 300);
    context.fillStyle = "#ffe2d2";
    context.font = "bold 36px sans-serif";
    context.fillText(track.title, 20, 230, 260);
    context.font = "22px sans-serif";
    context.fillText(track.artist, 20, 265, 260);
    return new Three.CanvasTexture(canvas);
  }, [track, Three]);

  React.useEffect(() => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      texture.image.getContext("2d").drawImage(image, 0, 0, 300, 300);
      texture.needsUpdate = true;
    };
    image.src = track.cover;
    return () => {
      image.onload = null;
      texture.dispose();
    };
  }, [texture, track]);
  return texture;
}

function updateScene(text) {
  // Both the shelf and the turntable use the same catalogue as the framed links.
  const start = text.indexOf(text.includes("function useRecordCover(")
    ? "function useRecordCover("
    : "function iP(g,I,C){return{id:g,title:I,artist:C,audio:");
  const end = text.indexOf("function i_(g,I)", start);
  if (start < 0 || end < 0) throw new Error("Could not locate the record catalogue in the reference scene.");
  const catalogue = useRecordCover.toString() + "\nlet iq=oP.PLAYLISTS;";
  return (text.slice(0, start) + catalogue + text.slice(end))
    .replace("(0,eX.F)(eM,g.cover)", "useRecordCover(X,v,g)")
    .replace("ix,{cover:g.cover,", "ix,{cover:g,")
    .replace("l=(0,eX.F)(eM,g);(0,X.useMemo)(()=>{l.anisotropy", "l=useRecordCover(X,v,g);(0,X.useMemo)(()=>{l.anisotropy")
    .replace('g.preload="none",g.volume=Z.current', 'g.preload="none",g.crossOrigin="anonymous",g.volume=Z.current')
    .replace("0===C?1.9:1.3,A=e+.44", "1,A=e+.44")
    .replace("g+=A+.3,{playlist:I", "g+=A+.2,{playlist:I")
    .replace('"On Spotify","My playlists"', '"On Apple Music","My picks"')
    .replaceAll("ON SPOTIFY", "ON APPLE MUSIC")
    .replace("THE HOUSE SOUNDTRACK", "TEAM PLAYLIST");
}

function updateMiniPlayer(text) {
  return text
    .replace("let S=x&&!!c&&e&&(t||k)", "let S=(x||r)&&!!c&&e&&(t||k)")
    .replace('"In the Listening corner"', '"Listen on Apple Music"')
    .replace('onClick:()=>{r||(0,l.enterRoom)("listening")}', 'onClick:()=>r?window.open(c.href,"_blank","noopener,noreferrer"):(0,l.enterRoom)("listening")')
    .replace('"playing"===C?"Now spinning"', 'r?"Apple Music ↗":"playing"===C?"Preview"')
    .replace('"Pause music":"Play music"', '"Pause preview":"Play preview"');
}

export function updateMusicRuntime(text, filename) {
  if (filename.endsWith("aef356c78dd7cad3.js")) return updateScene(text);
  if (filename.endsWith("4881949fc213495e.js")) return updateMiniPlayer(text);
  return text;
}
