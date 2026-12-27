# Shopify setup for the FURSD storefront

The storefront reads everything from Shopify's Storefront API. Until
`SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN` are set in
`.env.local`, it uses placeholder data instead.

## 1. Fragrance bag details (product metafields)

Shopify Admin > Settings > Custom data > Products > Add definition.
Create each with namespace `fursd` and turn on **Storefronts** access.

| Name | Namespace and key | Type | Notes |
| --- | --- | --- | --- |
| Scent family | `fursd.scent_family` | Single line text | Limit to preset choices: Floral, Fresh, Woody, Citrus, Amber, Herbal |
| Scent notes | `fursd.scent_notes` | List of single line text | One note per entry, e.g. Cedarwood, Fresh Linen. Comma-separated single line text also works |
| Spaces | `fursd.spaces` | List of single line text | Preset choices: Closets, Drawers, Dressers, Cars, Every room |
| Longevity | `fursd.longevity` | Single line text | Optional, max 60 characters, e.g. `Up to 8 weeks`. Shown exactly as written |

Pack sizes (for example "Single bag" and "Set of 3") are product **variants**
with an option named `Pack`, so each has its own price and stock.

A scent family or space outside the preset choices fails validation, so use
preset choices in Shopify to prevent typos. To add a scent family, add it to
`SCENT_FAMILIES` in `src/lib/shopify/schema.ts` and to Shopify's choices.

## 2. Announcement bar (metaobject)

The bar is edited at **/admin/announcement**. Until the Admin API is connected
that screen works on sample data: changes show on the site at once but are lost
when the server restarts. With a store connected, edit it in Shopify as below
until `src/lib/admin/announcement-store.ts` is switched to the Admin API.

Shopify Admin > Settings > Custom data > Metaobjects > Add definition.

- Name: `Announcement bar`, type: `fursd_announcement_bar`
- Turn on **Storefronts** access, and **Active/draft status**.

| Field name | Key | Type | Validation |
| --- | --- | --- | --- |
| Is active | `is_active` | True or false | |
| Content | `content` | Single line text | Required, max 500 characters |
| Link | `link` | Single line text | Optional. A site path such as `/products/noir-ambre`, or an `https://` URL |
| Speed | `speed` | Integer | Min 10, max 1000 (seconds for the message to pass once) |
| Background | `background` | Color | |
| Text color | `text_color` | Color | |
| Direction | `direction` | Single line text | Preset choices: `left`, `right` |

Then Content > Metaobjects > Announcement bar > Add entry. Set its **handle to
`storefront`** and its status to **Active**. The storefront reads only that
one entry.

Behaviour:

- Changes appear on the site within about a minute.
- Unticking **Is active** hides the bar.
- If the active entry has an invalid value (for example a `javascript:` link
  or a colour that is not a hex code), the bar is hidden and the reason is
  logged on the server, rather than the site breaking.

## 3. Homepage "Most wanted" row

The row shows up to 12 products in Shopify's **best-selling** order, worked
out from real orders. There is nothing to set up for the order itself.

**Badges.** Tag a product with one of these exact labels (any capitalisation)
to show a badge on its card:

| Tag | Shown as |
| --- | --- |
| `Limited edition` | LIMITED EDITION |
| `New scent` | NEW SCENT |
| `New` | NEW |
| `Award winner` | AWARD WINNER |
| `Bestseller` | BESTSELLER |

A product with several of these tags shows the first one in the table.

**Star ratings.** Cards show stars only when a reviews app has written
Shopify's standard review metafields, `reviews.rating` and
`reviews.rating_count`. Judge.me, Okendo, Yotpo and Shopify's Product Reviews
all do this. Products with no reviews show no stars. The same rating is added
to the product page's search-engine data, so Google can show review stars.

**Filters.** The space chips above the row (Closets, Drawers…) come from each
product's `fursd.spaces` metafield (section 1). A space only appears as a
chip when at least one product in the row is made for it.

## 4. Journal (blog)

The homepage Journal section shows the three newest posts from the blog whose
**handle is `journal`**.

1. Online Store > Blog posts > Manage blogs > Add blog. Title it "Journal" and
   check that its handle (under the search engine listing) is `journal`.
2. Add posts to that blog and make them **Visible**.

### Journal categories (created by the admin)

Categories are not typed in as tags. The admin creates each one once, as an
entry, and every post points to one of them. Until a store is connected, the
storefront shows four sample categories and eight sample stories.

One-time setup in Shopify admin:

1. Settings > Custom data > Metaobjects > Add definition.
   - Name: **Journal category**, type: `fursd_journal_category`
   - Fields:

     | Key | Type | Notes |
     | --- | --- | --- |
     | `title` | Single line text | Required, up to 60 characters |
     | `description` | Multi-line text | Optional, up to 280 characters |
     | `sort_order` | Integer | Chapter order on /journal, lowest first |

   - Turn on **Storefronts** access.
2. Settings > Custom data > Blog posts > Add definition.
   - Name: **Category**, namespace and key: `fursd.category`
   - Type: **Metaobject**, reference to **Journal category**, one entry.
   - Turn on **Storefronts** access.

The entry's **handle** is the chapter's address: an entry with the handle
`home-fragrance-guides` is at `/journal#home-fragrance-guides`. The site menu
links to `home-fragrance-guides` and `behind-the-scenes`, so keep those two
handles.

The FURSD admin (/admin/journal) writes, schedules and deletes stories, and
adds, orders and deletes categories. It works on sample data kept in the
server's memory: changes are lost on restart and don't reach the storefront.
To connect it, replace the functions in `src/lib/admin/journal-store.ts` with
Admin API calls. Its editor doesn't support images inside a post yet, so add
that first: saving a post that has them would remove them.

For each post:

- **Featured image** becomes the cover. Without one, a styled linen cover is
  shown.
- The **Category** field picks its chapter. A post without one, or whose
  category is incomplete, still appears, in a final chapter called "Notes".
- Tags no longer set the category.
- The **excerpt** is shown on the lead story. Without one, the opening of the
  post is used.
- The reading time is worked out from the post's length.

New posts appear within the hour.

### The Journal page (/journal)

The Journal page is laid out as an edition, built entirely from the posts
in the `journal` blog:

- The newest post is the **cover story**. The edition is named after its
  season, e.g. "Winter 2026 edition".
- Each category is a **chapter**, shown with its title and description.
  Chapters follow the categories' `sort_order`; ties go alphabetically.
  Inside a chapter, the newest post comes first.
- The words drifting across the dark band are the scent notes from your
  products' `fursd.scent_notes` metafields.

### A story's page (/journal/<post handle>)

- The body keeps headings, lists, quotes, links, images, captions and simple
  tables, in FURSD's own styling. Colours, fonts, embedded videos and scripts
  from the editor are left out.
- Two or more **Heading 2** headings create the "In this story" list.
- "Bags for this story" picks up to three available bags: ones the post links
  to first, then bags for a space it links to (e.g. `/shop?space=cars`), then
  bags whose scent notes it mentions. **To feature a bag, link to it.** With no
  match, the most popular bags are shown.
- The post's search engine listing sets the page title and description.

### The bag (/cart)

The bag is a Shopify cart, and "Checkout" goes to Shopify's hosted checkout.
Until a store is connected, a sample bag is kept in a cookie on the visitor's
browser, and checkout is switched off. The Storefront access token needs the
`unauthenticated_read_checkouts` and `unauthenticated_write_checkouts` scopes.

## 5. Homepage reviews (metaobject)

The homepage Reviews section shows real customer quotes, entered by the
admin. Until a store is connected it shows three sample quotes, clearly
labelled "Sample reviews". With a store connected and no reviews entered, the
section is hidden.

One-time setup: Settings > Custom data > Metaobjects > Add definition.

- Name: **Testimonial**, type: `fursd_testimonial`
- Fields:

  | Key | Type | Notes |
  | --- | --- | --- |
  | `quote` | Multi-line text | Required, up to 400 characters |
  | `author` | Single line text | Required, e.g. "Amara O." |
  | `location` | Single line text | Optional, e.g. "Austin, TX" |
  | `rating` | Integer | Optional, 1 to 5 |
  | `product` | Product reference | Optional: the bag being reviewed |

- Turn on **Storefronts** access.

Only enter words a customer actually wrote, with their permission. The newest
entries are shown first. The overall star score beside the heading comes from
the products' `reviews.rating` metafields (section 3) and only appears once
products have reviews.

## 6. Newsletter

The homepage section, the footer and the pop-up share one sign-up form
(`src/components/newsletter/`). It is not yet connected to an email provider,
so it tells visitors so rather than pretending to work. Connecting it means
filling in `subscribeToNewsletter` in `src/components/newsletter/actions.ts`
with the chosen provider (for example Shopify customer email marketing through
the Admin API on the server, or Klaviyo).

The pop-up opens once a visitor scrolls halfway down the homepage or the
Journal. Closing it keeps it away for 30 days; joining keeps it away for good.

## 7. Help and legal pages

Shipping & returns, Privacy and Terms are drafts.

- **Business details** (email, delivery times, return period and so on) are in
  `src/lib/info/details.ts`. **They are invented samples for now.** Replace them
  all, then set `DETAILS_ARE_SAMPLES` to `false`. Every page updates, and the
  scent assistant and product pages start quoting them. An empty detail is
  highlighted on the page.
- **Wording** is in `src/lib/info/pages.ts`. When a
  page is agreed, set its `approved` to `true`. The draft notice then goes, and
  search engines may list the page, once the details are real and complete. Have a lawyer
  check Privacy and Terms first.
- **Contact form:** not connected to an email provider yet, and says so when
  someone sends a message. Connect it in `src/components/contact/actions.ts`.
- **Accounts:** set `SHOPIFY_CUSTOMER_ACCOUNT_URL` to the address in Shopify
  Admin > Settings > Customer accounts, and /account sends people there.

## 8. Questions and answers (metaobject)

The FAQ section on the homepage and About page is edited at **/admin/faq**.
Until the Admin API is connected that screen works on sample data: changes show
on the site at once but are lost when the server restarts. A page with no
questions chosen for it hides the section.

With a store connected, the site reads questions from Shopify. One-time setup:
Settings > Custom data > Metaobjects > Add definition.

- Name: **Question**, type: `fursd_question`, with **Storefronts** access on.

  | Key | Type | Notes |
  | --- | --- | --- |
  | `question` | Single line text | Required, up to 140 characters |
  | `answer` | Multi-line text | Required, up to 1,200 characters. A blank line starts a paragraph; `[Contact us](/contact)` makes a link to a page on this site |
  | `show_on_home` | True or false | |
  | `show_on_about` | True or false | |
  | `sort_order` | Integer | Lowest first |

To connect the admin screen, replace the functions in
`src/lib/admin/faq-store.ts` with Admin API calls.
