/**
 * ════════════════════════════════════════════════════════════════════════
 *  PAGE TEXT · final build spec v2, section 8 ("content fill list")
 * ════════════════════════════════════════════════════════════════════════
 *  Every text slot on the new pages has an ID (F001 … F096). Its label, owner, limit and guidance live in
 *  site_content.json (a copy of the build package's content/site_content.json).
 *
 *  HOW TO FILL A SLOT: put the approved words in FINAL below, under the slot's ID, and rebuild. Nothing else
 *  changes. Until a slot has text, the page shows a grey dashed box naming what is still needed (set
 *  SHOW_EMPTY_SLOTS to false to hide those boxes instead).
 *
 *  DRAFTS holds the suggested wording the spec already gives (status DRAFT). It is shown until FINAL replaces it.
 *  Prices are NOT here: they come from src/config/pricing.json, as before.
 */

/** Approved final text, by fill ID. Example: F002: 'We put your banner in front of buyers in India and the USA, and show you who saw it.' */
export const FINAL = {
  // Decided by Aryan, 14 Dec 2026
  F034: 'One vote per person per week. Votes close every Sunday at 23:59 IST. The top 3 are shown on Home.',
  F035: 'Every Sunday, 23:59 IST',
  F075: 'show', // ceo@spotontop.com is shown on Contact Us
  F076: 'Within 24 hours on working days',
  F087: 'Aryan, Director, Orator Hype Private Limited · sales@spotontop.com · reply within 48 hours', // temporary until the lawyer reviews
};

/** Show grey dashed "to be supplied" boxes for empty slots. */
export const SHOW_EMPTY_SLOTS = true;

/** Suggested wording from the spec (DRAFT items). Review, then copy the final version into FINAL. */
export const DRAFTS = {
  // About Us
  F001: 'Brands deserve to be seen.',
  F007: 'Hemant Mehta · Founder',
  F015: 'A product of Orator Hype Private Limited, Mumbai.',
  F023: [
    { title: 'Tell us your brand', text: 'Send an enquiry with Book a spot. It takes about a minute.' },
    { title: 'We approve and you pay', text: 'Our team checks your details, sends the quote, then the payment details.' },
    { title: 'Your banner goes live', text: 'It goes live on the agreed date with its own live views and clicks.' },
  ],
  F029: 'sales@spotontop.com',
  F031: 'Ready to be seen on top?',
  // Connect
  F034: 'One vote per person per week. Votes close Sunday 23:59 IST [to be confirmed]. The top 3 are shown on Home.',
  // Connect text supplied by the owner, 15 Dec 2026 (draft, needs Hemant/Aryan approval)
  F033: 'A place where brands and founders meet. Vote for your favourite brand every week, and join the community when it opens.',
  F039: { title: 'Meet other founders', text: 'Connect with business owners, founders and creators in one place. Founders meet founders.' },
  F040: { title: 'Meetups (coming soon)', text: 'Members will be invited to meetups where brands and founders actually meet in person.' },
  F041: { title: 'Be first to know', text: 'Join the waitlist and hear first when membership opens, with early-member updates by email.' },
  // Shown in "Join the community" in place of the "Phase 2: price" line until F042 (price and period) is set.
  F043: "Membership opens soon. Add your email and we'll tell you first, including the price and how to join.",
  F045: [
    'Be respectful to every member.',
    'No spam and no selling in community spaces.',
    'Share only what you have the right to share.',
    'Members are shown on the site only with their consent.',
    'Moderators can remove posts that break these rules.',
    'The website Terms and Privacy Policy apply to the community too.',
  ],
  F046: [
    { q: 'Who can join?', a: 'Business owners, founders, creators and brands who want to meet and grow with others. Membership opens soon.' },
    { q: 'What does it cost?', a: 'The price will be shared before membership opens. Joining the waitlist is free.' },
    { q: 'What is shown about me?', a: 'Nothing is shown publicly without your consent.' },
    { q: 'How do emails work?', a: 'We only email you about the community, and you can stop the emails at any time.' },
    { q: 'How do I leave the waitlist?', a: 'Write to sales@spotontop.com and we will remove you.' },
  ],
  // Commercial Terms
  F048: 'Simple, transparent terms.',
  F052: [
    { title: 'Enquiry', text: 'Send your details with Book a spot. No price is asked for and nothing is charged.' },
    { title: 'Approval', text: 'Our team checks your brand and banner, then emails your quote.' },
    { title: 'Payment', text: 'Smaller amounts by UPI; larger ones by a secure Razorpay link from our team.' },
    { title: 'Go live', text: 'Your banner goes live on the agreed date with its own views and clicks.' },
  ],
  F054: 'GST at 18% is added on India invoices. For USD customers, taxes as applicable [CA to confirm].',
  F057: 'Smaller amounts are paid by UPI to the company account, with your booking reference in the UPI note. For larger amounts, our team talks to you first and then sends a secure Razorpay payment link. A person from our team is always involved before any money is requested.',
  F059: [
    'You get a unique brand ID (for example SOT-BR-0001).',
    'You get a GST invoice by email.',
    'Your banner goes live on the agreed date.',
    'Your brand name and company name are locked after payment. Headline, pitch, link, image and contact details stay editable and are re-checked within 24 hours.',
  ],
  F060: [
    'Before payment: you may cancel an enquiry or a quote at any time at no cost.',
    'After payment, before go-live: write to sales@spotontop.com. We refund [__]% of the amount within [__] working days, less payment-gateway charges.',
    'After go-live: days already run are not refunded. If you cancel during the term, unused full months may be refunded [confirm].',
    'If we cannot run your banner (content rejected, or a fault on our side): full refund or a free new start date, as you prefer.',
    'How refunds are paid: to the original payment method; GST is adjusted by a credit note.',
  ],
  F061: [
    'No illegal content.',
    'No misleading claims: every claim on a banner must be provable.',
    'No adult content.',
    'No hateful or discriminatory content.',
    'You must own, or have the right to use, every image, logo and word on your banner.',
    'Banners are always labelled “Sponsored” or “Founding Partner”.',
    'We may ask for changes before a banner goes live.',
    'We may refuse or remove a banner that breaks these rules.',
  ],
  // Blog
  F064: 'Notes on being seen.',
  F066: ['How it works', 'Brand tips', 'Numbers', 'Founder notes'],
  // Contact Us
  F073: 'Talk to a real person.',
  // Home
  F090: 'Be Seen On Top',

  // ── Founder broadcast script (Hemant Mehta with Nadeem Memon), added 15 Dec 2026 ──
  // All drafts below need Hemant/Aryan approval before they move to FINAL.

  // About Us
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F002: 'A business media platform for brands, local shopkeepers and creators, across India and the USA.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F003: 'Even very good brands stay invisible. Everyone is shouting, the noise is so loud that customers simply cannot find you. And the money spent on ads rarely comes back with a clear account.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F004: 'Imagine a big billboard where every poster has a report card beside it, showing how many people looked at it. Spot On Top is that billboard, on the internet, and the report card is real.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F005: 'A website where your banner sits on a real, live spot, and its views and clicks are counted openly. Advertising stops being a guess and becomes something you can check.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F008: 'Being seen is not enough. Be seen with proof.',
  // Founder's journey milestones (F009–F013). SAMPLE TEXT written as a stand-in on 15 Dec 2026, NOT real facts:
  // Hemant must replace these with his real years and events before the site goes live.
  F009: '2022 · Started working closely with small and mid-size brands in Mumbai, and saw how many good businesses stay invisible.',
  F010: '2023 · Began looking for a way to give smaller brands visibility with clear proof behind it.',
  F011: '2024 · Shaped the idea of a digital billboard where every banner has its own report card.',
  F012: '2025 · Planned Spot On Top with the team at Orator Hype Private Limited.',
  F013: '2026 · Launched Spot On Top on social media and opened the website with live banner spots.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F024: 'Numbers marked Sample data · demo are examples. Real numbers start after go-live, and we always show where traffic comes from.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F025: 'We do not promise sales. We give you proof, and you decide.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F026: 'No fake followers. Real people, counted openly. Paid traffic is always shown in the split, and paid spots are clearly marked "Sponsored".',
  // Founder broadcast script (draft, needs Hemant/Aryan approval). New key: About Us · Where we are, text above the email.
  NEW_ABOUT_WHERE: 'Spot On Top starts in India, our main focus, with a small test in the USA. We settle in one place first, then grow.',

  // Home
  // Founder broadcast script (draft, needs Hemant/Aryan approval). Two lines: shown with whitespace-pre-line in Trust.jsx.
  F093: 'A digital billboard that shows its proof.\nBeing seen is not enough. Be seen with proof.',

  // Commercial Terms
  // Founder broadcast script (draft, needs Hemant/Aryan approval). New key: hero line under "Simple, transparent terms."
  F048_INTRO: 'What you see is what you pay. The price depends on the spot, how long you book and the audience, with no hidden extras.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F049: 'Your banner on a real, live spot on the website.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F050: "Proof, not guesswork: your banner's views and clicks are counted openly. We do not use fake or bot traffic.",
  // Founder broadcast script (draft, needs Hemant/Aryan approval)
  F051: 'A clear price before you book. No hidden extras: what you see is what you pay.',

  // Contact Us
  // Founder broadcast script (draft, needs Hemant/Aryan approval). New key: hero line under "Talk to a real person."
  F073_INTRO: 'If your business is good but people cannot see you, talk to us.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval). New key: Contact Us · Direct, text above the emails.
  NEW_CONTACT_DIRECT: 'Call or email us directly. Ask your questions first, then decide.',
  // Founder broadcast script (draft, needs Hemant/Aryan approval; confirm this is also the WhatsApp number)
  F074: '+91 98194 24944',

  // Blog
  // Founder broadcast script (draft, needs Hemant/Aryan approval). New key: hero line under "Notes on being seen."
  F064_INTRO: 'Visibility comes from effort. Here we share how it works, and the proof behind it.',
  // Founder broadcast script, founder answers joined into a post (draft, needs Hemant/Aryan approval)
  F067: `A small business does not need a big budget, it needs transparency.

The problem of being invisible

Social media is like a railway station: every kind of person, a huge crowd, and your ad gets lost in the noise.

Many audiences, one site

Spot On Top is like the lobby of a business club. Fewer people come, but they are people who run businesses or make decisions.

Real estate firms, wholesalers, manufacturers, shopkeepers, creators, founders and bigger brands, all in one place, in front of business people. Different businesses see each other, and that is where new connections begin.

An example brand

Every product has its own audience. A wholesaler needs buyers and retailers, real estate needs serious buyers and investors, a big brand needs partners and decision-makers. Being shown to everyone does not help; being shown to the right people does.

How its banner is seen

A small business can see the price before booking, and afterwards see how many people saw its banner.

What to do next

Spot On Top is not for sales. It is for visibility and brand awareness. Trust comes first, customers come after.

Want your brand in front of business people? Book a spot, or talk to our team first.`,
  // Founder broadcast script, founder answers + the site's counting rules (draft, needs Hemant/Aryan approval)
  F068: `Every banner's views and clicks are counted openly, in plain language. No confusing charts.

What a view is

A view is counted when at least half of the banner is on screen for 1 second. It is counted once per banner per page view.

Bots and team visits are not counted.

What a click is

A click is a tap on the banner that opens the brand's website.

Click rate

Click rate = clicks ÷ views. For example, 46 clicks ÷ 1,203 views = 3.8%.

What is normal

A new website will have lower traffic in the beginning, and that is the truth. Whatever numbers you see will be real, and you will see them grow week by week.

How to judge your banner

Match the numbers with your real results: did your phone calls go up, did WhatsApp messages go up, did people visit your shop.

We do not promise sales. We give you the proof, and the decision stays in your hands: you decide whether it is working for you.

Want to see your own numbers? Book a spot, or talk to our team first.`,
  // Founder broadcast script, founder answers joined into a post (draft, needs Hemant/Aryan approval)
  F069: `Being seen is not enough. Be seen with proof. This is why Spot On Top exists.

The moment

I saw that even very good brands stay invisible. Everyone is shouting, the noise is so loud that customers simply cannot find you. And the money spent on ads rarely comes back with a clear account. That bothered me, and that is where Spot On Top began.

What we tried

The gap is trust. Money goes into advertising, but the result is not clearly visible. Small and mid-size brands have few places where they can be seen and also get proof of being seen. We are building exactly that place.

What we learned

Building trust is the biggest challenge. People trust something new only when they see real results. That is why I do not rush into big promises. The plan is to start small, show real numbers, and then move ahead.

The promise

Today we are starting with social media. Then the website opens, with its live banner spots. After that come meetups, where founders and creators actually meet, and later a community app. The dream is big, but we will walk it one step at a time.

An invitation

If your business is good but people cannot see you, talk to me. Be seen on top

Book a spot, or talk to our team first.`,
};

/** Contact Us FAQ (spec section 7, draft for the lawyer / Aryan to confirm). Answers must match Commercial Terms. */
export const FAQ_ALL = [
  { q: 'How does booking work?', a: 'Send an enquiry. We approve your banner and send a quote. You pay, and your banner goes live on the agreed date.' },
  { q: 'Who approves my banner?', a: 'Our team checks content and details. We may ask for changes.' },
  { q: 'When do I pay?', a: 'After approval. Smaller amounts by UPI; larger ones by a secure Razorpay link sent by our team.' },
  { q: 'How are views and clicks counted?', a: 'A view counts when a banner is at least half visible for one second. A click is a tap on your banner link. Click rate = clicks ÷ views.' },
  { q: 'Can I change my banner later?', a: 'Yes: headline, pitch, link, image and contact details. We re-check changes within 24 hours.' },
  { q: 'Can I change my brand or company name after paying?', a: 'Names lock after payment. Write to us with proof (registration or trademark) and we will update them.' },
  { q: 'How do currencies and taxes work?', a: 'Prices are shown in ₹ or $. GST at 18% is added on India invoices. [CA to confirm for USD]' },
  { q: 'Are banners labelled as ads?', a: 'Yes. Banners are labelled “Sponsored” or “Founding Partner”.' },
];

/**
 * Home FAQ: 3 questions (F094: "pick the 3 most asked"). Home must carry no price or payment wording (spec section 6),
 * so the payment question stays on Contact Us and the booking answer is phrased without it.
 */
export const FAQ_HOME = [
  { q: 'How does booking work?', a: 'Send an enquiry with Book a spot. Our team checks your details, approves your banner and emails you a quote. Your banner then goes live on the agreed date.' },
  { q: 'Who approves my banner?', a: 'Our team checks content and details. We may ask for changes.' },
  { q: 'How are views and clicks counted?', a: 'A view counts when a banner is at least half visible for one second. A click is a tap on your banner link. Click rate = clicks ÷ views.' },
];

/**
 * Starter blog posts (F067–F069). Author and date set by the owner, 15 Dec 2026 (date as YYYY-MM-DD).
 * Images: see POST_IMAGES in pages/BlogPage.jsx, keyed by slug.
 */
export const BLOG_POSTS = [
  {
    slug: 'how-a-shared-audience-helps-small-brands',
    title: 'How a shared audience helps small brands',
    category: 'Brand tips',
    author: 'Hemant Mehta',
    date: '2026-12-15',
    fill: 'F067',
    outline: ['The problem of being invisible', 'Many audiences, one site', 'An example brand', 'How its banner is seen', 'What to do next'],
  },
  {
    slug: 'how-to-read-your-banner-numbers',
    title: 'How to read your banner numbers',
    category: 'Numbers',
    author: 'Hemant Mehta',
    date: '2026-12-15',
    fill: 'F068',
    outline: ['What a view is', 'What a click is', 'Click rate', 'What is normal', 'How to improve your banner'],
  },
  {
    slug: 'why-we-built-spot-on-top',
    title: 'Why we built Spot On Top',
    category: 'Founder notes',
    author: 'Hemant Mehta',
    date: '2026-12-15',
    fill: 'F069',
    outline: ['The moment', 'What we tried', 'What we learned', 'The promise', 'An invitation'],
  },
];

/** Founding Partner logos for Home (F092): add { name, src } ONLY after the company's written OK. Empty = placeholder boxes. */
export const FOUNDING_PARTNER_LOGOS = [];

/**
 * UPI / Razorpay threshold shown on Commercial Terms (₹, incl. GST). The backend's own value is the admin setting
 * PAYMENT_THRESHOLD_INR (default 50,000): keep the two the same.
 */
export const PAYMENT_THRESHOLD_INR = 50000;
