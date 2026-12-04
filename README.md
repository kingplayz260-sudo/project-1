# Birthday Wish Experience (`project-1`)

A modern, mobile-first, 3-stage interactive birthday experience styled in **Dreamy Glassmorphism & Rose Gold**.

## Flow
1. **Opening Pop-up Panel:** Launches immediately with custom animated birthday graphics and a **Click Here to Open** button.
2. **Greetings Interface:** Displays personalized wishes, an optional portrait/monogram frame, and a scroll-down reveal leading to the surprise vault.
3. **4-Corner Gift Unlock Vault:** Features 4 corner **Click Here** seals (top-left, top-right, bottom-left, bottom-right). Unlocking all 4 opens the gift box with confetti and reveals the **Amazon Gift Card** with a one-click **Copy Code** button.

## How to Personalize
Edit [`config.js`](./config.js) to replace the placeholders:
- `recipientName`, `recipientNickname`, and `birthdayDate`
- `photoUrl` (optional path like `./images/photo.jpg`, or leave `""` to keep the rose-gold monogram)
- `popup` and `greetings.cards` messages
- `giftStage.giftCard.amount`, `message`, and `claimCode`

## Hosting on GitHub Pages
Because `index.html` is at the repository root, enable **Settings → Pages → Deploy from a branch (`main` / `/root`)** and your site will go live directly at your GitHub Pages URL.
