// Invented albums, listeners and entries. Nothing here is a real record or a
// real person. Dates are offsets from today so "recent" always means recent.

import type {
  Comment,
  Concert,
  Entry,
  Profile,
  SpotifyAlbum,
  SpotifyArtist,
  SpotifyTrack,
  TopAlbum,
} from "@/types";

const DAY = 86_400_000;
const now = Date.now();
const day = (ago: number) =>
  new Date(now - ago * DAY).toISOString().slice(0, 10);
const stamp = (ago: number) => new Date(now - ago * DAY).toISOString();

// ----------------------------------------------------------------- catalogue

type Row = [
  slug: string,
  title: string,
  artist: string,
  genre: string,
  releasedDaysAgo: number,
  popularity: number,
  tracks: number,
  label: string,
];

const ROWS: Row[] = [
  [
    "harbour-office",
    "Harbour Office",
    "Nell Aldous",
    "indie",
    21,
    84,
    11,
    "Quayside",
  ],
  [
    "second-shift",
    "Second Shift",
    "The Lowry Exchange",
    "rock",
    34,
    79,
    10,
    "Tin Roof",
  ],
  [
    "paper-weather",
    "Paper Weather",
    "Ines Okafor",
    "r&b",
    12,
    91,
    12,
    "Marlowe",
  ],
  // Awkward on purpose: a title of exactly 70 characters.
  [
    "long-title",
    "Everything We Meant to Say Before the Ferry Pulled Away From the Shore",
    "Small Hours Committee",
    "indie",
    48,
    66,
    9,
    "Quayside",
  ],
  [
    "night-bus",
    "Night Bus to Anywhere",
    "Dov Marchetti",
    "electronic",
    60,
    72,
    14,
    "Halfstep",
  ],
  [
    "copper-kettle",
    "Copper Kettle",
    "Ruth & the Vandermeers",
    "country",
    75,
    58,
    10,
    "Long Field",
  ],
  // Missing artwork.
  [
    "untitled-demo",
    "Kitchen Tapes",
    "Osei Brandt",
    "hip hop",
    9,
    41,
    8,
    "Self-released",
  ],
  [
    "glass-orchard",
    "Glass Orchard",
    "Ines Okafor",
    "r&b",
    420,
    77,
    11,
    "Marlowe",
  ],
  [
    "municipal",
    "Municipal",
    "Parallel Parking",
    "rock",
    28,
    63,
    12,
    "Tin Roof",
  ],
  ["salt-year", "Salt Year", "Nell Aldous", "indie", 800, 70, 10, "Quayside"],
  [
    "low-ceiling",
    "Low Ceiling",
    "Tomasz Veil Trio",
    "jazz",
    55,
    49,
    6,
    "Blue Stair",
  ],
  [
    "four-doors",
    "Four Doors Down",
    "Osei Brandt",
    "hip hop",
    80,
    82,
    16,
    "Fieldnotes",
  ],
  [
    "velvet-rope",
    "No Velvet Rope",
    "Carmela Ruiz",
    "latin",
    17,
    88,
    13,
    "Costa Alta",
  ],
  [
    "iron-hymnal",
    "Iron Hymnal",
    "Gravemere",
    "metal",
    66,
    54,
    8,
    "Anvil & Son",
  ],
  // Nobody has rated this one.
  [
    "quiet-carriage",
    "The Quiet Carriage",
    "Halden Pike",
    "electronic",
    5,
    38,
    9,
    "Halfstep",
  ],
  // Exactly one rating.
  [
    "one-listener",
    "Allotment Songs",
    "Bea Thornhill",
    "country",
    90,
    22,
    10,
    "Long Field",
  ],
  // Two hundred ratings.
  [
    "big-room",
    "Big Room, Small Lamp",
    "Ada Finch",
    "pop",
    40,
    97,
    12,
    "Marlowe",
  ],
  [
    "first-frost",
    "First Frost",
    "Tomasz Veil Trio",
    "jazz",
    1500,
    45,
    7,
    "Blue Stair",
  ],
  [
    "postcards",
    "Postcards From the Ring Road",
    "Parallel Parking",
    "rock",
    610,
    59,
    11,
    "Tin Roof",
  ],
  ["sugar-static", "Sugar Static", "Ada Finch", "pop", 700, 86, 13, "Marlowe"],
  [
    "tideline",
    "Tideline",
    "Dov Marchetti",
    "electronic",
    980,
    61,
    10,
    "Halfstep",
  ],
  [
    "red-letter",
    "Red Letter Days",
    "Carmela Ruiz",
    "latin",
    390,
    74,
    12,
    "Costa Alta",
  ],
  [
    "complete-works",
    "Complete Works, Vol. 1",
    "Small Hours Committee",
    "indie",
    1200,
    35,
    26,
    "Quayside",
  ],
  [
    "owl-service",
    "Owl Service",
    "Ruth & the Vandermeers",
    "country",
    1900,
    47,
    9,
    "Long Field",
  ],
];

const FIRST = [
  "Lantern",
  "Borrowed",
  "Thursday",
  "Kerosene",
  "Slow",
  "Paper",
  "Winter",
  "Second",
  "Open",
  "Marble",
  "Hollow",
  "Ordinary",
  "Northbound",
];
const LAST = [
  "Coat",
  "Avenue",
  "Letters",
  "Machine",
  "Window",
  "Parade",
  "Company",
  "Light",
  "Tide",
  "Stairs",
  "Season",
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
const image = (i: number) => ({
  url: `/api/fixtures/sleeve/${i}`,
  width: 640,
  height: 640,
});

const genreOf = new Map(ROWS.map((r) => [r[2], r[3]]));
export const artists: SpotifyArtist[] = [...genreOf].map(
  ([name, genre], i) => ({
    id: slugify(name),
    name,
    genres: [genre],
    popularity: 80 - i * 3,
    followers: { total: 1_240_000 - i * 61_517 },
    images: [],
  }),
);

export const albums: SpotifyAlbum[] = ROWS.map(
  ([slug, name, artist, , ago, popularity, count, label], a) => {
    const credit = [{ id: slugify(artist), name: artist }];
    const items: SpotifyTrack[] = Array.from({ length: count }, (_, i) => ({
      id: `${slug}-t${i + 1}`,
      name:
        i === 0
          ? name.split(" ").slice(0, 2).join(" ").replace(/,$/, "")
          : `${FIRST[(a * 3 + i * 5) % FIRST.length]} ${LAST[(a * 7 + i * 3) % LAST.length]}`,
      artists: credit,
      track_number: i + 1,
      duration_ms: 118_000 + ((a * 37 + i * 53) % 220) * 1000,
      popularity: Math.max(1, popularity - i * 4),
    }));
    return {
      id: slug,
      name,
      artists: credit,
      images: slug === "untitled-demo" ? [] : [image(a)],
      release_date: day(ago),
      total_tracks: count,
      album_type: count <= 6 ? "ep" : "album",
      label,
      popularity,
      tracks: { items },
    };
  },
);

export const genreOfArtist = (id: string) =>
  artists.find((a) => a.id === id)?.genres?.[0] ?? "";

// ----------------------------------------------------------------- listeners

const PEOPLE: [
  id: string,
  username: string,
  name: string | null,
  bio: string | null,
][] = [
  [
    "u-mara",
    "mara",
    "Mara Quill",
    "Mostly records made after midnight. I write long about short albums and short about long ones.",
  ],
  [
    "u-teo",
    "teo_b",
    "Teo Brandvold",
    "Drummer, so I am always listening to the wrong thing.",
  ],
  ["u-priya", "priyalistens", "Priya Nair", "One new album a week since 2019."],
  ["u-joss", "joss", null, null],
  ["u-wen", "wen_park", "Wen Park", "I like a chorus. I am not sorry."],
  [
    "u-ali",
    "ali_c",
    "Ali Castellan",
    "Second-hand shop in Leeds. Ask me about pressings.",
  ],
  ["u-fern", "fern", "Fern Oyelaran", "Jazz, metal, nothing in between."],
  ["u-new", "listener7f2c", null, null],
];

export const profiles: Profile[] = PEOPLE.map(
  ([id, username, display_name, bio], i) => ({
    id,
    username,
    display_name,
    bio,
    avatar_url: null,
    created_at: stamp(900 - i * 90),
  }),
);

// ------------------------------------------------------------------- entries

const LONG_OPENERS = [
  "opens on a piano that sounds as if it was recorded from the next room, and she never lets you into that room.",
  "is where the drums finally arrive. They are mixed low, almost apologetic, and the song is better for it.",
  "is the one people will argue about. I skipped it twice and then played it eleven times in a day.",
  "runs a minute too long, but the extra minute is where the good idea is.",
  "has the best bass line on the record and seems slightly embarrassed about it.",
  "is a proper chorus, the kind you find yourself singing at the sink before you know the words.",
];
const LONG_CLOSERS = [
  "I kept thinking about the lyric sheet, which leaves this one blank apart from a date.",
  "Played next to her last album it sounds like the same person with the lights on.",
  "On headphones you can hear someone set a cup down near the end, and I am glad they left it in.",
  "It made more sense on the fourth listen, which is about when I stopped trying to like it.",
];
const long = [
  "I have lived with this for three weeks and I want to go through it properly, track by track, because I think it is being talked about as a big pop record when it is really a small one that happens to be loud.",
  ...albums
    .find((a) => a.id === "big-room")!
    .tracks!.items.flatMap((t, i) => [
      `“${t.name}” ${LONG_OPENERS[i % LONG_OPENERS.length]} ${LONG_CLOSERS[i % LONG_CLOSERS.length]}`,
      `The arrangement on track ${i + 1} keeps changing its mind about how big it wants to be. The verses are close and dry, then the room opens up, then it is gone again before you have settled into it. I counted four different snare sounds.`,
    ]),
].join("\n\n");
const LONG_REVIEW = long.slice(0, 4999).trimEnd().padEnd(4999, ".") + ".";

type E = [
  who: string,
  album: string,
  rating: number | null,
  body: string | null,
  ago: number,
];
const WRITTEN: E[] = [
  [
    "mara",
    "paper-weather",
    4.5,
    "She sings the whole of the second side as if someone is asleep in the next room. I turned it up anyway. The strings on the closer arrive about ten seconds after you have stopped expecting them.",
    1,
  ],
  [
    "teo",
    "second-shift",
    4,
    "Finally a rock record where the drummer is allowed to stop. Half of these songs work because of what is not being hit.",
    1,
  ],
  ["priya", "big-room", 4.5, LONG_REVIEW, 2],
  ["joss", "municipal", 3, "Fine.", 2],
  [
    "wen",
    "big-room",
    5,
    "Twelve songs, nine choruses, no apologies. I have played it on the bus every morning for a fortnight and I still miss my stop on track six.",
    3,
  ],
  [
    "ali",
    "copper-kettle",
    3.5,
    "Side one is the best country record of the year. Side two is a different, worse country record. Buy it for side one.",
    4,
  ],
  [
    "fern",
    "iron-hymnal",
    4.5,
    "Eight tracks, forty minutes, one riff they clearly love more than their families. Correct.",
    4,
  ],
  [
    "mara",
    "long-title",
    4,
    "The title is the only thing here that goes on too long.",
    6,
  ],
  [
    "priya",
    "harbour-office",
    5,
    "I put this on to do the washing up and stood there with my hands in cold water until it finished. The songs are about paperwork, more or less: forms, queues, the person behind the glass. It should be dull. Instead every small detail is somebody's whole life for three minutes.",
    7,
  ],
  [
    "fern",
    "low-ceiling",
    4,
    "Six tracks and not one solo goes on longer than it should. The bass player is having the best time.",
    9,
  ],
  [
    "teo",
    "night-bus",
    2.5,
    "Beautiful sounds, nowhere to go. Which I suppose is the title.",
    10,
  ],
  [
    "wen",
    "velvet-rope",
    4.5,
    "You will dance to this and only later notice how sad track four is.",
    11,
  ],
  [
    "ali",
    "salt-year",
    5,
    "Found the original pressing in a box of cookbooks. Even with the scratch on side two it is the best thing she has done.",
    14,
  ],
  [
    "joss",
    "four-doors",
    4,
    "Sixteen tracks and I would cut two. That is a good ratio.",
    16,
  ],
  [
    "mara",
    "salt-year",
    4.5,
    "Harbour Office made me go back to this. It is rougher and she is trying harder to be liked, but the last three songs are untouchable.",
    20,
  ],
  [
    "priya",
    "complete-works",
    2,
    "Twenty-six tracks is not a collection, it is a filing cabinet.",
    26,
  ],
  [
    "fern",
    "first-frost",
    5,
    "The one I play people who say they do not like jazz. It has worked twice.",
    33,
  ],
  [
    "mara",
    "untitled-demo",
    null,
    "No rating, because I do not think he has finished it. Two of these are going to be extraordinary.",
    5,
  ],
  [
    "teo",
    "sugar-static",
    3,
    "Every fill is where you think it will be. That is the job, I know, but still.",
    44,
  ],
  [
    "wen",
    "red-letter",
    4,
    "A summer record that is still good in the rain.",
    58,
  ],
];
// Bare ratings and logs: enough to give profiles and libraries some depth.
const BARE: E[] = (
  [
    [
      "mara",
      [
        "glass-orchard:4",
        "night-bus:3.5",
        "low-ceiling:4",
        "postcards:3",
        "tideline:4.5",
        "owl-service:",
        "first-frost:3.5",
        "harbour-office:4.5",
        "sugar-static:",
      ],
    ],
    [
      "teo",
      [
        "municipal:3.5",
        "iron-hymnal:4",
        "postcards:4",
        "four-doors:3.5",
        "harbour-office:4",
      ],
    ],
    [
      "priya",
      [
        "glass-orchard:4.5",
        "velvet-rope:4",
        "tideline:3",
        "second-shift:3.5",
        "copper-kettle:3",
        "paper-weather:4.5",
      ],
    ],
    ["joss", ["night-bus:3", "second-shift:2.5", "velvet-rope:3.5"]],
    [
      "wen",
      [
        "sugar-static:4.5",
        "paper-weather:4",
        "glass-orchard:3.5",
        "harbour-office:3.5",
        "long-title:2",
      ],
    ],
    [
      "ali",
      [
        "one-listener:4",
        "owl-service:4.5",
        "first-frost:4",
        "postcards:3.5",
        "municipal:4",
        "complete-works:3.5",
      ],
    ],
    [
      "fern",
      ["tideline:2", "salt-year:3.5", "night-bus:1.5", "harbour-office:4"],
    ],
    ["new", ["paper-weather:5", "big-room:0.5"]],
  ] as [string, string[]][]
).flatMap(([who, list], p) =>
  list.map((item, i): E => {
    const [album, rating] = item.split(":");
    return [who, album, rating ? Number(rating) : null, null, 3 + p + i * 19];
  }),
);

const byId = new Map(albums.map((a) => [a.id, a]));
const entry = (
  id: string,
  user_id: string,
  album_id: string,
  rating: number | null,
  body: string | null,
  ago: number,
): Entry => {
  const album = byId.get(album_id)!;
  return {
    id,
    user_id,
    album_id,
    album_name: album.name,
    artist_name: album.artists[0].name,
    artist_id: album.artists[0].id,
    image_url: album.images[0]?.url ?? null,
    release_date: album.release_date ?? null,
    rating,
    body,
    listened_on: day(ago),
    created_at: stamp(ago),
    updated_at: stamp(ago),
  };
};

export const entries: Entry[] = [...WRITTEN, ...BARE].map(
  ([who, album, rating, body, ago], i) =>
    entry(
      `e-${String(i + 1).padStart(3, "0")}`,
      `u-${who}`,
      album,
      rating,
      body,
      ago,
    ),
);

// One album needs 200 ratings and each listener may rate it once, so the rest
// come from a crowd who only ever rated this. Their entries are old enough to
// stay out of the feed.
const CROWD =
  200 -
  entries.filter((e) => e.album_id === "big-room" && e.rating != null).length;
const SHAPE = [
  4, 4, 4.5, 4, 3.5, 5, 4, 4.5, 3, 4, 5, 3.5, 4.5, 4, 2.5, 4, 5, 4.5, 3.5, 2, 4,
  4.5, 3, 5, 1.5,
];
for (let i = 0; i < CROWD; i++) {
  const n = String(i + 1).padStart(3, "0");
  profiles.push({
    id: `c-${n}`,
    username: `crowd_${n}`,
    display_name: null,
    bio: null,
    avatar_url: null,
    created_at: stamp(400),
  });
  entries.push(
    entry(
      `c-${n}`,
      `c-${n}`,
      "big-room",
      SHAPE[i % SHAPE.length],
      null,
      200 + (i % 90),
    ),
  );
}

// -------------------------------------------------------------------- social

export const comments: Omit<Comment, "profiles">[] = [
  [
    "e-001",
    "u-teo",
    "The strings. Yes. I had to check it was the same song.",
    0.8,
  ],
  [
    "e-001",
    "u-wen",
    "I came to argue and then I played the closer again.",
    0.6,
  ],
  [
    "e-003",
    "u-mara",
    "Four snare sounds is exactly right. I had it as three until the bridge on track nine.",
    1.5,
  ],
  [
    "e-009",
    "u-ali",
    "Mine arrived with the lyric insert folded the wrong way round, which feels appropriate.",
    6,
  ],
  ["e-005", "u-joss", "Track six is where I miss mine too.", 2.5],
].map(([entry_id, user_id, body, ago], i) => ({
  id: `m-${i + 1}`,
  entry_id: entry_id as string,
  user_id: user_id as string,
  body: body as string,
  created_at: stamp(ago as number),
}));

const NAMED = PEOPLE.map(([id]) => id);
export const likes = entries
  .filter((e) => e.body)
  .flatMap((e, i) =>
    NAMED.filter((id, p) => id !== e.user_id && (i * 3 + p * 5) % 7 < 3).map(
      (user_id) => ({ entry_id: e.id, user_id }),
    ),
  );

export const follows = [
  ["u-mara", "u-priya"],
  ["u-mara", "u-teo"],
  ["u-mara", "u-fern"],
  ["u-teo", "u-mara"],
  ["u-teo", "u-fern"],
  ["u-priya", "u-mara"],
  ["u-wen", "u-mara"],
  ["u-wen", "u-priya"],
  ["u-ali", "u-mara"],
  ["u-fern", "u-teo"],
  ["u-joss", "u-wen"],
].map(([follower_id, following_id]) => ({ follower_id, following_id }));

const top = (user_id: string, slugs: string[]): TopAlbum[] =>
  slugs.map((slug, i) => {
    const a = byId.get(slug)!;
    return {
      user_id,
      position: i + 1,
      album_id: a.id,
      album_name: a.name,
      artist_name: a.artists[0].name,
      image_url: a.images[0]?.url ?? null,
    };
  });
export const top_albums: TopAlbum[] = [
  // Mara has three of five, so the empty slots and "3 of 5" are visible.
  ...top("u-mara", ["salt-year", "tideline", "long-title"]),
  ...top("u-priya", [
    "harbour-office",
    "glass-orchard",
    "big-room",
    "paper-weather",
    "velvet-rope",
  ]),
  ...top("u-fern", [
    "first-frost",
    "iron-hymnal",
    "low-ceiling",
    "untitled-demo",
    "salt-year",
  ]),
];

export const concerts: Concert[] = [
  ["Ada Finch", 6, "Corn Exchange", "Leeds"],
  ["Gravemere with Anchorhold", 11, "The Foundry", "Sheffield"],
  ["Ines Okafor", 19, "Union Chapel", "London"],
  [
    "Tomasz Veil Trio: two sets, one table, no phones please",
    19,
    "The Blue Stair",
    "Glasgow",
  ],
  ["Carmela Ruiz", 43, "Olympia", "Dublin"],
  ["The Lowry Exchange", 71, null, "Manchester"],
].map(([name, ahead, venue, city], i) => ({
  id: `show-${i + 1}`,
  name: name as string,
  url: "https://www.ticketmaster.com/",
  date: day(-(ahead as number)),
  venue: venue as string | null,
  city: city as string | null,
}));
