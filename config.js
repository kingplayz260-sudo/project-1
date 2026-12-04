/**
 * ============================================================================
 *  BIRTHDAY EXPERIENCE CONFIGURATION
 *  Edit the placeholders below to personalize every stage of the website.
 * ============================================================================
 */
window.BIRTHDAY_CONFIG = {
  // Page title shown in the browser tab
  pageTitle: "Happy Birthday Fatima ✨ | A Little Surprise",

  // Recipient details
  recipientName: "Fatima",
  recipientNickname: "Fatima",
  birthdayDate: "14 FEB",

  // Optional portrait image path (e.g., "./images/photo.jpg").
  // Leave as "" to display the built-in rose-gold monogram emblem instead.
  photoUrl: "",
  photoCaption: "[Add a sweet caption for her photo]",

  // Stage 1: Opening Pop-up Panel
  popup: {
    // Optional photo of you both for the Stage 1 card background (e.g., "./images/us.jpg")
    bgPhotoUrl: "./images/us.jpg",
    eyebrow: "A Special Day",
    heading: "Happy Birthday",
    subtitle: "Made something special just for you. Tap below to begin.",
    buttonText: "Click Here to Open ✨",
  },

  // Stage 2: Greetings Interface
  greetings: {
    heroTitle: "HAPPY BIRTHDAY MADAM JI",
    heroLead:
      "[Write a warm opening sentence here — e.g. Here's to another year of laughter, memories, and everything that makes you shine.]",

    // Add, remove, or edit greeting cards below
    cards: [
      {
        tag: "01 · Main Wish",
        title: "[Your Main Birthday Message Title]",
        body: "[Write your heartfelt birthday wish here. Tell her what you wish for her year ahead, how proud you are of her, and how much she means to you.]",
      },
      {
        tag: "02 · Favorite Memory",
        title: "[A Favorite Memory Together]",
        body: "[Share a sweet or funny memory / inside joke here — something that instantly makes her smile when she reads it.]",
      },
      {
        tag: "03 · For Your Year Ahead",
        title: "[Hopes & Dreams]",
        body: "[Write a short note wishing her happiness, success, peace, and unforgettable adventures this year.]",
      },
    ],

    // Signature at the end of the greetings section
    signatureLabel: "Always cheering for you,",
    signatureName: "[Your Name]",

    // Scroll-down prompt leading to Stage 3
    scrollTeaser: "Scroll a little further — there's one more surprise waiting.",
    nextStageEyebrow: "Almost There",
    nextStageTitle: "Ready to unlock your birthday gift?",
    nextStageButton: "Click Here for Your Gift 🎁",
  },

  // Stage 3: 4-Corner Gift Unlock & Amazon Gift Card Reveal
  giftStage: {
    title: "Unlock Fatima's Birthday Vault",
    instruction:
      "Tap all 4 \"Click Here\" seals in each corner to unwrap your gift.",
    cornerButtonLabel: "Click Here",

    // Final revealed Amazon Gift Card details
    giftCard: {
      badge: "Birthday Gift Unlocked",
      heading: "Surprise, Fatima! Your Gift Is Here",
      brandLabel: "amazon",
      cardType: "Gift Card",
      amount: "[₹ / $ AMOUNT]",
      message:
        "[Write a short note for your gift — e.g. Treat yourself to whatever you've had in your cart! Happy Birthday!]",
      claimCode: "[XXXX-XXXXXX-XXXX]",
      redeemHint:
        "Copy the code above and redeem it in your Amazon account under Gift Cards.",
      redeemUrl: "https://www.amazon.in/gp/css/gc/payment",
      redeemLinkText: "Go to Amazon Redeem",
    },
  },
};
