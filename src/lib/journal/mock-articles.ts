/**
 * Placeholder Journal data in the exact Storefront API shape, used until a
 * Shopify store is connected. The categories stand in for the ones the admin
 * will create, and the stories for the ones the admin will publish.
 */

/** Admin-created categories (metaobjects of type fursd_journal_category). */
export const MOCK_CATEGORIES = {
  guides: category("home-fragrance-guides", "Home fragrance guides", 1,
    "Where to place a bag, how to use it, and how to make a scent last."),
  scents: category("scent-stories", "Scent stories", 2,
    "The notes behind our fragrances, and the memories they carry."),
  studio: category("behind-the-scenes", "Behind the scenes", 3,
    "Inside the FURSD studio, from the linen to the hand-tied ribbon."),
  rituals: category("rituals", "Rituals", 4,
    "Small, slow habits for a home that feels cared for."),
};

function category(handle: string, title: string, sortOrder: number, description: string) {
  return {
    handle,
    fields: [
      { key: "title", value: title },
      { key: "description", value: description },
      { key: "sort_order", value: String(sortOrder) },
    ],
  };
}

type MockStory = {
  handle: string;
  title: string;
  excerpt: string;
  /** The post as Shopify's editor would save it. */
  html: string;
  publishedAt: string;
  category: keyof typeof MOCK_CATEGORIES;
};

function buildArticle(story: MockStory) {
  return {
    handle: story.handle,
    title: story.title,
    excerpt: story.excerpt,
    // Shopify's plain-text version of the same post.
    content: story.html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(),
    contentHtml: story.html,
    seo: null,
    publishedAt: story.publishedAt,
    tags: [],
    image: null,
    authorV2: { name: "FURSD Studio" },
    category: { reference: MOCK_CATEGORIES[story.category] },
  };
}

export const MOCK_ARTICLES: unknown[] = [
  buildArticle({
    handle: "how-to-keep-a-closet-smelling-fresh",
    title: "How to keep a closet smelling fresh all season",
    excerpt:
      "Where to hang a fragrance bag, how many to use, and the small habits that keep clothes and linens smelling clean between washes.",
    html: `
<p>A closet is a small, still space, which is exactly why scent lingers there so well. It is also why anything less than fresh lingers too. The good news is that keeping one sweet takes very little: a bag in the right place, a bit of air, and a few habits that soon become second nature.</p>
<h2>Start with a clean slate</h2>
<p>Fragrance works best when it has nothing to compete with. Before you hang anything new, take ten minutes to reset the space.</p>
<ul><li>Empty the floor and wipe down the shelves and rail.</li><li>Leave the doors open for an hour or two to let the air change.</li><li>Put away only what is clean and <strong>completely dry</strong>.</li></ul>
<h2>Where to hang your bag</h2>
<p>Loop the cord over the rail, near the middle, so the bag hangs among your clothes rather than against the wall. Air moves every time you slide a hanger or open a door, and the scent moves with it.</p>
<p>In a wide wardrobe, two bags spaced apart will feel more even than two side by side. For shelves of folded knits, tuck one behind the stack instead.</p>
<blockquote><p>The best closet scent is the one you only notice when you open the door.</p></blockquote>
<h2>Small habits that help</h2>
<ol><li>Give the bag a gentle squeeze now and then to wake the scent.</li><li>Let worn clothes air overnight before they go back on the rail.</li><li>Leave a little room between hangers, so nothing sits crushed and stale.</li></ol>
<h2>When to change it</h2>
<p>Scent softens slowly, and our noses get used to it, so ask someone else or step outside and come back. If a squeeze no longer brings it to life, it is time for a fresh one. You will find every bag made for wardrobes in our <a href="/shop?space=closets">closets collection</a>.</p>`,
    publishedAt: "2026-12-12T09:00:00Z",
    category: "guides",
  }),
  buildArticle({
    handle: "a-fragrance-bag-for-every-room",
    title: "A fragrance bag for every room",
    excerpt:
      "From the dresser drawer to the car, a room-by-room guide to choosing the right scent for each space.",
    html: `
<p>Every room asks for something a little different from a scent. A drawer wants a whisper. An entryway wants a welcome. Rather than choosing one fragrance for the whole house, think about what each space is for, and let the scent follow.</p>
<h2>The bedroom</h2>
<p>This is the place for softness. Herbal and floral notes such as lavender, chamomile and rose sit quietly in the background, especially from inside a dresser, where the scent gathers in the fabric and greets you in the morning.</p>
<h2>The closet</h2>
<p>Clothes carry whatever they hang beside. Woody and clean notes, like cedarwood and fresh linen, feel at home here and are easy to wear alongside a perfume.</p>
<h2>The entryway</h2>
<p>First impressions are brief, so go a little brighter. Citrus notes read as clean and awake. Hang a bag from a coat hook, where the door stirs the air each time it opens.</p>
<h2>The car</h2>
<p>A small space with changing temperatures needs a light hand. One bag is plenty. We have written a <a href="/journal/scenting-your-car-the-right-way">separate guide to scenting your car</a>.</p>
<h2>Letting rooms speak to each other</h2>
<p>If your rooms open into one another, choose scents that share a note, such as two with cedar or two with vanilla. The change from room to room will feel like a conversation rather than an argument.</p>
<blockquote><p>Choose for the room first, and your own taste a close second.</p></blockquote>
<p>Still undecided? Our <a href="/discover#finder">scent finder</a> narrows it down in a few questions.</p>`,
    publishedAt: "2026-12-04T09:00:00Z",
    category: "scents",
  }),
  buildArticle({
    handle: "inside-the-studio-how-a-bag-is-made",
    title: "Inside the studio: how a FURSD bag is made",
    excerpt: "A look at the linen, the filling and the hand-tied ribbon behind every bag we make.",
    html: `
<p>Each bag starts as a length of natural linen and ends as something you will probably hide in a drawer. We like that. The care is in the making, whether or not anyone sees it.</p>
<h2>The pouch</h2>
<p>Linen is cut, turned and stitched into a soft pouch with a neat hem at the base. The weave matters most here: open enough for fragrance to pass through, close enough to keep everything inside.</p>
<h2>The filling</h2>
<p>The naturally scented filling goes in next. A bag should feel full but still give when you squeeze it, because that gentle press is what wakes the scent later on.</p>
<h2>The ribbon</h2>
<p>The top is gathered by hand and closed with a bronze ribbon. It is the slowest step and our favourite one. No two bows fall in quite the same way.</p>
<blockquote><p>The ribbon is the last thing we do and the first thing you see.</p></blockquote>
<h2>The label</h2>
<p>Finally, the FURSD label is sewn to the front and the cord is checked for length, long enough to loop over a rail, a hook or a mirror. You can read more about each part on <a href="/about#craft">our craft page</a>.</p>`,
    publishedAt: "2026-11-27T09:00:00Z",
    category: "studio",
  }),
  buildArticle({
    handle: "the-sunday-linen-ritual",
    title: "The Sunday linen ritual",
    excerpt:
      "Fresh sheets, an open window and a fragrance bag tucked between the pillowcases: a slow start to the week.",
    html: `
<p>There is a particular calm in folding clean linen on a quiet morning. Nothing about it is urgent. The window is open, the kettle is on, and for half an hour the only task is to make a bed worth getting into.</p>
<h2>Open the window first</h2>
<p>Strip the bed and let the mattress breathe while the sheets are in the wash. Even in winter, a few minutes of cold air changes a room.</p>
<h2>Fold slowly</h2>
<p>Take the pillowcases while they are still warm. Smooth them flat with your hands, fold in thirds, and stack them as a set, so next Sunday takes care of itself.</p>
<h2>Tuck in the scent</h2>
<p>Slip a fragrance bag between the stacks in the linen cupboard. Something clean, like cotton or white tea, or something soft, like lavender. By the time the linen comes out again, it will have taken on just enough.</p>
<blockquote><p>Half an hour on Sunday, and the whole week sleeps better.</p></blockquote>
<p>That is the entire ritual. Leave the last corner of the duvet turned down. It is a small kindness to the person you will be at ten o'clock.</p>`,
    publishedAt: "2026-11-20T09:00:00Z",
    category: "rituals",
  }),
  buildArticle({
    handle: "scenting-your-car-the-right-way",
    title: "Scenting your car the right way",
    excerpt:
      "Why a soft, natural scent beats an overpowering one on the road, and where a bag works best in the car.",
    html: `
<p>A car is the smallest room you spend time in, so a little scent goes a long way. The aim is not to cover anything up. It is to make the space feel as looked after as the rest of your home.</p>
<h2>Clear the air first</h2>
<p>Empty the door pockets, shake out the mats and drive for a few minutes with the windows down. Fragrance on top of last week's takeaway is still last week's takeaway.</p>
<h2>Choose something soft</h2>
<p>Strong scents can be tiring in a closed space, particularly on long drives. Look for bright, airy notes such as bergamot and orange blossom, or a gentle vanilla if you prefer warmth.</p>
<h2>Where to put it</h2>
<ul><li><strong>Rear-view mirror:</strong> the classic spot. Keep the cord short, so the bag never blocks your view, and check that local rules allow it.</li><li><strong>Door pocket or console:</strong> out of the sun, and the scent stays low and subtle.</li><li><strong>Back of a seat:</strong> a good choice for family cars, out of reach of small hands.</li></ul>
<h2>Mind the heat</h2>
<p>Sun and heat make fragrance fade faster. If you park outside all day, move the bag to a shaded pocket and hang it again for the drive home.</p>
<p>See the bags we recommend in our <a href="/shop?space=cars">car collection</a>.</p>`,
    publishedAt: "2026-11-13T09:00:00Z",
    category: "guides",
  }),
  buildArticle({
    handle: "notes-on-cedarwood",
    title: "Notes on cedarwood",
    excerpt:
      "The warm, pencil-shaving softness of cedar, and why it has kept closets fresh for generations.",
    html: `
<p>Cedarwood has a dry, gentle warmth that settles beautifully into fabric. Close your eyes and it might be a pencil freshly sharpened, a wooden chest just opened, or a cabin after rain.</p>
<h2>What it smells like</h2>
<p>Cedar is woody without being heavy. There is a clean edge at the start, then something rounder and almost creamy. It rarely shouts, which is what makes it so easy to live with.</p>
<h2>Why closets love it</h2>
<p>Cedar chests and cedar-lined wardrobes have been part of homes for generations. The scent feels tidy. It suits wool, cotton and linen alike, and it leaves clothes smelling cared for rather than perfumed.</p>
<h2>What it goes with</h2>
<ul><li><strong>Fresh linen</strong> brings out its clean side.</li><li><strong>White musk</strong> softens the edges.</li><li><strong>Vanilla</strong> turns it towards evening.</li></ul>
<blockquote><p>Cedar is the scent of things put away properly.</p></blockquote>
<p>To try it for yourself, start with <a href="/products/cedar-and-linen">Cedar &amp; Linen</a>, made for wardrobes and folded linens.</p>`,
    publishedAt: "2026-11-06T09:00:00Z",
    category: "scents",
  }),
  buildArticle({
    handle: "choosing-our-linen",
    title: "Choosing our linen",
    excerpt: "Why we chose natural linen for every bag, and what it does for the way a scent travels.",
    html: `
<p>Linen breathes, which lets a scent drift out slowly rather than all at once. That one quality is why we kept coming back to it, however many other fabrics crossed the table.</p>
<h2>A fabric that lets go slowly</h2>
<p>A tightly woven bag holds its fragrance in. A very loose one gives everything away in the first week. Linen sits between the two, with small, uneven gaps that let air move at its own pace.</p>
<h2>Texture you can feel</h2>
<p>Linen has slubs, the tiny thicker threads that run through the weave. We could have chosen something smoother, but those marks are what make it look like cloth and not like packaging.</p>
<h2>Made to be handled</h2>
<p>You are meant to touch these bags, to squeeze them, move them and tuck them away. Linen softens with handling, so a bag looks more at home in your drawer the longer it lives there.</p>
<blockquote><p>We wanted a fabric that would look right on a dresser and feel right in the hand.</p></blockquote>
<p>Curious about the rest? Have a look at <a href="/journal/inside-the-studio-how-a-bag-is-made">how a bag is made</a>.</p>`,
    publishedAt: "2026-10-30T09:00:00Z",
    category: "studio",
  }),
  buildArticle({
    handle: "making-a-scent-last-longer",
    title: "Making a scent last longer",
    excerpt:
      "A gentle squeeze, the right spot and a little patience: simple ways to keep a bag smelling its best.",
    html: `
<p>Scent fades fastest in warm, open, sunny places, and lasts longest in cool, closed ones. Almost everything else about making a fragrance bag last follows from that.</p>
<h2>Pick the right spot</h2>
<table><thead><tr><th>Space</th><th>How scent behaves</th></tr></thead><tbody><tr><td>Drawers and boxes</td><td>Gathers and holds</td></tr><tr><td>Closets</td><td>Lingers, and moves when you open the door</td></tr><tr><td>Open rooms</td><td>Spreads out, so it feels lighter</td></tr><tr><td>Cars</td><td>Strong at first, and fades faster in the heat</td></tr></tbody></table>
<h2>Wake it gently</h2>
<p>A soft squeeze moves the filling and releases a fresh breath of fragrance. Once or twice a week is enough. There is no need to shake it or open the ribbon.</p>
<h2>Keep it away from</h2>
<ul><li>Direct sunlight and heaters</li><li>Steam and damp, such as above a bath</li><li>Candles and open flames</li></ul>
<h2>Give your nose a rest</h2>
<p>We stop noticing scents we live with. Before you decide a bag is finished, move it to another room for a day. You may find it has more to give.</p>
<p>There are more tips on our <a href="/discover#care">care page</a>.</p>`,
    publishedAt: "2026-10-23T09:00:00Z",
    category: "guides",
  }),
];
