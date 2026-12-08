/**
 * ============================================================================
 * DIGITAL SCRAPBOOK CONFIGURATION (SHAMMAS & AAILA - 3RD ANNIVERSARY)
 * ============================================================================
 * Flip USE_REAL_PHOTOS to `true` once you drop 1.jpeg–15.jpeg into
 * assets/photos/. Put your song at assets/music.mp3.
 * ============================================================================
 */

const USE_REAL_PHOTOS = true;

function placeholderPhoto(label, bgColor = "#eae4dc") {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <rect width="400" height="400" fill="${bgColor}"/>
      <circle cx="200" cy="165" r="48" fill="#d4ccc2"/>
      <path d="M120 290 C120 235, 280 235, 280 290" fill="#d4ccc2"/>
      <text x="200" y="345" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#8b8278">${label}</text>
    </svg>
  `.trim();
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function photo(filename, bgColor) {
  return USE_REAL_PHOTOS
    ? `assets/photos/${filename}`
    : placeholderPhoto(filename, bgColor);
}

window.SCRAPBOOK_CONFIG = {
  meta: {
    pageTitle: "For Aaila 🤍",
    recipientName: "Aaila",
    senderName: "Shammas"
  },

  music: {
    src: "assets/music.mp3",
    muteLabel: "Mute music",
    unmuteLabel: "Play music"
  },

  // SCENE 1: INTRO ENVELOPE
  intro: {
    cardTitle: "Happy 3rd Anniversary",
    cardSubtitle: "For Aaila, from Shammas",
    promptText: "tap the bouquet to open",
    envelopeAriaLabel: "Open anniversary bouquet and letter"
  },

  // SCENE 2: RING-BINDER BOOK (7 photos: 1.jpeg–7.jpeg)
  book: {
    age: "3",
    coverMessage: "Happy 3rd Anniversary, Aalu!\nEvery 9th December with you is my favorite.",
    coverPhoto: {
      src: photo("1.jpeg", "#efe7dd"),
      caption: "",
      sticker: "My aalu",
      hasTape: true,
      rotation: -2.5
    },
    pages: [
      {
        photos: [
          {
            src: photo("2.jpeg", "#e8e3dc"),
            caption: "",
            sticker: "Day one",
            hasTape: true,
            rotation: 2
          },
          {
            src: photo("3.jpeg", "#ede5df"),
            caption: "",
            hasTape: false,
            rotation: -1.8
          }
        ],
        caption: "Three years of late-night calls, stupid jokes, and falling for you all over again."
      },
      {
        photos: [
          {
            src: photo("4.jpeg", "#e4e8ea"),
            caption: "",
            sticker: "Miles apart",
            hasTape: true,
            rotation: -2.2
          },
          {
            src: photo("5.jpeg", "#ebe4e8"),
            caption: "",
            hasTape: false,
            rotation: 1.9
          }
        ],
        caption: "Even thousands of miles away, one video call with you feels like home."
      },
      {
        photos: [
          {
            src: photo("6.jpeg", "#e7ebe4"),
            caption: "",
            sticker: "Forever",
            hasTape: true,
            rotation: 1.5
          },
          {
            src: photo("7.jpeg", "#ece5e0"),
            caption: "",
            hasTape: false,
            rotation: -2.6
          }
        ],
        caption: "My little hello kitty, my strongest soul, and my favorite person in the world."
      }
    ],
    continueHint: "Scroll down for more"
  },

  // SCENE 3: VERTICAL SCRAPBOOK SCROLL (3 photos: 8.jpeg–10.jpeg)
  scrollSectionHeading: "Little Moments",
  scrollItems: [
    {
      photo: {
        src: photo("8.jpeg", "#eae3dc"),
        caption: "",
        sticker: "My potato",
        hasTape: true,
        rotation: -2
      },
      paragraph: "You taught me patience, self-less love, and how to become a better man just by being you."
    },
    {
      photo: {
        src: photo("9.jpeg", "#e3e8eb"),
        caption: "",
        hasTape: true,
        rotation: 2.4
      },
      paragraph: "From cooking together on video calls to you showing me your outfits and stuffed toys—every little thing you do is my favorite."
    },
    {
      photo: {
        src: photo("10.jpeg", "#ece5e0"),
        caption: "",
        sticker: "9th Dec",
        hasTape: false,
        rotation: -1.5
      },
      paragraph: "This tough distance is only temporary. We will reunite very soon, I promise you baby."
    }
  ],

  // SCENE 4: FILM STRIP (5 photos: 11.jpeg–15.jpeg)
  filmStrip: {
    heading: "3 Years",
    caption: "our favorite moments 📸",
    photos: [
      { src: photo("11.jpeg", "#e8e2da"), caption: "" },
      { src: photo("12.jpeg", "#e2e6e8"), caption: "" },
      { src: photo("13.jpeg", "#eae1e4"), caption: "" },
      { src: photo("14.jpeg", "#e4eae3"), caption: "" },
      { src: photo("15.jpeg", "#ede6dd"), caption: "" }
    ]
  },

  // OPEN WHEN... (3 mini envelopes before the finale)
  openWhenHeading: "Open when...",
  openWhen: [
    {
      label: "Open when u can’t sleep",
      text: "Aalu,\n\nDo you know you are my strongest soul? I am in actual so so proud of you for the woman you are, my little fighter. Managing university and office and household, its not easy, yet you do it so effortlessly. Honestly, meri toh phat jaye ye sab kr k. Your dedication and hardwork inspires me aalu, you are literally so so strong I can’t explain in words. Just know bad times don’t last forever, and you are more than blessed by Allah taala, you have everything my baby, so always be grateful for what you have. Ninnu nai aye, to I am just one call away okay? I love you<3"
    },
    {
      label: "Open when u miss me",
      text: "my baby,\n\nI know you miss me so much right now and trust me I miss you so much all the time too. I know I am oceans away from you physically, but just close your eyes and remember our sweetest memories together. This is just the tough phase of our life right now, which will eventually pass I promise you chanda. Nothing stays forever, we will reunite very very soon I promise you baby. I know everything sucks right now, however, my baby, I am here for you always. Just one text away, whenever you need me, call me, text me, I will make sure to be there for you always, okay?\n\nI love you so much aalu<3"
    },
    {
      label: "Open when u need a smile :)",
      text: "Dear aalu,\n\nYou are the most perfect girl I have ever met, but yes tum mein bhi flaws hain actually, the flaws are that HOW YOU SO EFFORTLESSLY BEAUTIFUL! You know I absolutely love and admire when I am compliment bombing you and you in turn get red and start blushing, its I swear the most elegant view I get in my whole day.\n\nI love being your batman and making you my little hello kitty hehe. I absolutely love when you become bossy around me. I absolutely love when you comfort me when I need it the most. I absolutely love when you show me your new outfits and send me snaps daily of you dressed up and all, I absolutely love when you yap about your whole day to me, I absolutely love when you gossip about stuff to me, I absolutely love when you trust me more than anyone.\n\nAalu, its always the little things you do which are my favorite, be it talking to me cutely or showing me your stuff toys (which I gave to you jbtw hehe) and sleeping with them.\n\nAalu, Ich liebe sie<3"
    }
  ],

  // SCENE 5: FINALE LETTER
  finale: {
    letterText:
      "My dearest aalu,\n\nToday marks our 3rd anniversary. My favorite day of the month after your birthday<3. I can’t believe it’s already been 3 whole years since confessing my love to you, since committing to you for my whole life time. Aalu, I am blessed to share every 9th December with you in my life. Even though, I am thousands of miles away from you, it just takes one video call to feel your breath next to mine, sleeping with you on call, cooking with you on video calls and telling you the most stupid jokes and roasting you is nothing but my love language for you. I wanna let you know, that with you, I grew aalu, you taught me how to become a better man. You taught me patience, love and most importantly you taught me how important it is to be self-less when it comes to people closest to us. I am forever grateful for the self-less love and devotion you have had towards me since forever. I hope that this is just the beginning of our furthermore strengthened bond together.\n\nI will always love you unconditionally, and yes one more thing, shaadi k baad nashta toh aap he banaogi ;D hehe.\n\nI love you so much my potato<3\n\nHappy 3rd anniversary my love.",
    endText: "The End",
    replayText: "Replay"
  }
};
