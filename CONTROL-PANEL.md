# StartupDuniya control panel (Google Sheet)

Add these 3 tabs to your **public main sheet** (the one in `sheetId`). Tab names are exact and case-sensitive.
Row 1 of each tab is the column headings. Leave a value blank and the site keeps its built-in default.
Changes show on the site within about 5 minutes (visitors' browsers keep a short copy).

## Tab 1: `Settings`  (columns: key | value | note)
One setting per row. Type the key exactly as written. `note` is only for you.

| key | what it changes |
|---|---|
| name | Site name (browser tab title) |
| logo_text | Name shown next to the logo in the header, footer and hero. Ends in "Duniya" = Duniya shown in colour |
| tagline | Tagline |
| description | Short description shown in the footer |
| copyright_name | Name after the © in the footer |
| hide_empty_contacts | yes / no. Hide footer contact lines that are blank |
| colour.accent | Highlight colour, e.g. #ff6b1a (the orange buttons in the hero are fixed) |
| contact.email, contact.phone, contact.whatsapp, contact.address | Footer "Get in touch". WhatsApp = digits with country code |
| social.linkedin, social.twitter, social.instagram, social.facebook, social.youtube, social.discord, social.blog | Footer social links (full https:// address). Blank = icon hidden or dimmed |

**Home hero (dark opening screen)**

| key | what it changes |
|---|---|
| hero.kicker | Small line above the big name |
| hero.line1, hero.line2, hero.line3 | The three lines that change as you scroll |
| hero.btn1, hero.btn1_link | First button text and where it goes |
| hero.btn2, hero.btn2_link | Second button text and where it goes |

**Home page text**

| key | what it changes |
|---|---|
| home.h1, home.lead | Big headline and paragraph under the hero |
| home.audience_title, home.audience_sub | "Built for everyone" heading and sentence |
| home.dirs_title, home.dirs_sub | "Seven directories, one search" heading and sentence (next to the search bar) |
| home.featured_title, home.featured_sub | Featured startups heading and sentence |
| home.blog_title, home.blog_sub | Blog heading and sentence |
| home.portfolio_title, home.portfolio_sub | Portfolio heading and sentence |
| home.newsletter_title, home.newsletter_sub | Newsletter box heading and sentence |
| home.cta_note, home.cta_word | Closing band: small sentence and the big word |

**About page:** about.title, about.lead, about.mission_title, about.mission_text

**Show or hide home sections** (value `no` hides, `yes` or blank shows):
show.space (dark hero), show.audiences, show.directories, show.featured, show.blog, show.portfolio, show.newsletter

## Tab 2: `Nav`  (columns: label | link | order | visible | highlight)
The top menu, left to right by `order` (1, 2, 3...).
- `link`: a page like `solutions.html`, a full `https://...` address (opens in a new tab), or the word `directories` for the Directories dropdown.
- `visible`: type `no` to hide a row. Blank = shown.
- `highlight`: `yes` makes it the orange button (use for Community).
Starter rows: Directories (directories) 1 · Solutions (solutions.html) 2 · Community (community.html, highlight yes) 3 · Blog (blog.html) 4 · About (about.html) 5 · Contact us (contact.html) 6

## Tab 3: `Footer`  (columns: column | label | link | order | visible)
Each row is one footer link. Rows with the same `column` go in the same column; columns appear in the order of their lowest `order`.
If this tab is missing or empty the built-in footer is used.
Starter rows: Company: About, Team (about.html#team-section), FAQ, Add your startup, Contact · Directories: the seven directory pages (directory.html?type=startups, angels, vcs, incubators, govt, banks, coworking) · Resources: Community, Blog, Solutions, Terms (legal.html#terms), Privacy (legal.html#privacy)
The "Get in touch" column always comes from the contact.* settings.

## Text on the other pages

How to use any key below: **add a row to the Settings tab, type the key in column `key` and your text in column `value`.** Type the key exactly as written. If you leave the row out or the value blank, the site keeps the default text shown in the last column. Plain text only (no formatting). The default text is what visitors see until you add a row.

### Solutions page
| key | where it appears | default text |
|---|---|---|
| solutions.h1 | Solutions page, big headline | Solutions for every role |
| solutions.lead | Solutions page, sentence under the headline | Pick the one that sounds like you. |
| solutions.startups_title | Solutions page, heading of the "For startups & founders" block | For startups & founders |
| solutions.startups_text | Solutions page, sentence in that block | Find investors, programmes and funding that fit your stage. |
| solutions.startups_btn | Solutions page, button in that block | Find angels |
| solutions.investors_title | Solutions page, heading of the "For investors" block | For investors |
| solutions.investors_text | Solutions page, sentence in that block | Scan startups by sector, stage and city, and keep your portfolio visible. |
| solutions.investors_btn | Solutions page, button in that block | Scan startups |
| solutions.incubators_title | Solutions page, heading of the "For incubators & accelerators" block | For incubators & accelerators |
| solutions.incubators_text | Solutions page, sentence in that block | Reach high-potential startups and showcase your cohort. |
| solutions.incubators_btn | Solutions page, button in that block | See incubators |
| solutions.orgs_title | Solutions page, heading of the "For organisations" block | For organisations |
| solutions.orgs_text | Solutions page, sentence in that block | Find partners for innovation and keep a pulse on the ecosystem. |
| solutions.orgs_btn | Solutions page, button in that block | See schemes |
| solutions.researchers_title | Solutions page, heading of the "For researchers & students" block | For researchers & students |
| solutions.researchers_text | Solutions page, sentence in that block | Fresh, structured data on startups and funding. |
| solutions.researchers_btn | Solutions page, button in that block | Explore VCs |

### Terms & privacy page
| key | where it appears | default text |
|---|---|---|
| legal.h1 | Terms & privacy page, headline | Terms & privacy |
| legal.terms_tab | Terms & privacy page, first tab | Terms |
| legal.privacy_tab | Terms & privacy page, second tab | Privacy |
| legal.terms_title | Terms section, heading | Terms of use |
| legal.terms_notice | Terms section, bold line at the top | Placeholder text. Have a qualified professional review before launch. |
| legal.terms_text1 | Terms section, first paragraph | The information on this site is provided for general reference only. We try to keep it accurate but do not guarantee completeness. Nothing here is investment, legal or financial advice. |
| legal.terms_text2 | Terms section, second paragraph | Startups and organisations are listed based on information they or public sources provide. To request a correction or removal, contact us using the details in the footer. |
| legal.privacy_title | Privacy section, heading | Privacy policy |
| legal.privacy_notice | Privacy section, bold line at the top | Placeholder text. Have a qualified professional review before launch. |
| legal.privacy_text1 | Privacy section, first paragraph | We collect only what you choose to submit (for example, your email for a newsletter, or a message through the contact form). We do not sell personal data. |
| legal.privacy_text2 | Privacy section, second paragraph | To ask us to delete your data, contact us using the details in the footer. |

### FAQ page
The questions and answers themselves come from the `faq` tab of your sheet.

| key | where it appears | default text |
|---|---|---|
| faq.h1 | FAQ page, headline | Frequently asked questions |
| faq.lead | FAQ page, short intro sentence under the headline (nothing is shown until you add a row) | (empty, no intro shown) |

### Contact page
| key | where it appears | default text |
|---|---|---|
| contact.h1 | Contact page, headline | Contact us |
| contact.lead | Contact page, sentence under the headline | Questions, corrections or partnership ideas? Send a note. |
| contact.btn | Contact page, form button | Send message |

### Add your startup page
| key | where it appears | default text |
|---|---|---|
| add.h1 | Add your startup page, headline | Add your startup |
| add.lead | Add your startup page, sentence under the headline | Fill in what you know. We review every entry before it goes live. It is free and takes about five minutes. |
| add.about_title | Form box 1, heading | About the startup |
| add.founders_title | Form box 2, heading | Founders |
| add.founders_sub | Form box 2, sentence under heading | Add everyone who founded the company, up to five. |
| add.contact_title | Form box 3, heading | Your contact |
| add.contact_sub | Form box 3, sentence under heading | We use this only to check the details with you. It is never shown on the website. |
| add.submit_btn | Form box 3, submit button | Submit startup |
| add.done_title | Thank-you screen after sending, heading | Thanks, we have it |
| add.done_text | Thank-you screen, sentence | We will review your entry and it appears on the site once approved. We may email you if something needs checking. |

### Blog page
| key | where it appears | default text |
|---|---|---|
| blog.h1 | Blog page, headline | Blog |
| blog.lead | Blog page, sentence under the headline | Straight talk on startups, funding and the ecosystem. |
| blog.empty | Blog page, message shown when there are no articles | No articles yet. |

### Directory pages
One headline and sentence for each directory (the page shows whichever directory the visitor picked).

| key | where it appears | default text |
|---|---|---|
| directory.startups_title | Directory page for Startups, headline | Startups |
| directory.startups_lead | Directory page for Startups, sentence under the headline | Scan the landscape and discover startups by sector, stage and city. |
| directory.angels_title | Directory page for Angels, headline | Angels |
| directory.angels_lead | Directory page for Angels, sentence under the headline | Find the right angel investors for your idea and stage. |
| directory.vcs_title | Directory page for VCs & Networks, headline | VCs & Networks |
| directory.vcs_lead | Directory page for VCs & Networks, sentence under the headline | Shortlist funds and angel networks that fit your startup. |
| directory.incubators_title | Directory page for Incubators, headline | Incubators |
| directory.incubators_lead | Directory page for Incubators, sentence under the headline | Compare incubators and accelerators and apply to the right one. |
| directory.govt_title | Directory page for Govt. Schemes, headline | Govt. Schemes |
| directory.govt_lead | Directory page for Govt. Schemes, sentence under the headline | Central and state funding schemes, all in one place. |
| directory.banks_title | Directory page for Banks & FIs, headline | Banks & FIs |
| directory.banks_lead | Directory page for Banks & FIs, sentence under the headline | Loan and debt-funding options available to startups. |
| directory.coworking_title | Directory page for Coworking, headline | Coworking |
| directory.coworking_lead | Directory page for Coworking, sentence under the headline | Find coworking spaces by city, price and amenities. |
| directory.clear_filters | Directory pages, link under the filters | Clear filters |
| directory.show_more | Directory pages, button at the bottom of the list | Show more |

### Compare page
| key | where it appears | default text |
|---|---|---|
| compare.h1 | Compare page, headline (leave blank to keep "Compare" + the directory name, e.g. "Compare Startups") | Compare Startups |
| compare.lead | Compare page, sentence under the headline | Side by side, up to four at a time. Tick “Compare” on cards to build your list. |
| compare.empty_title | Compare page, heading shown when fewer than two items are picked | Pick at least two to compare |

### Community page
| key | where it appears | default text |
|---|---|---|
| community.hero_kicker | Community page, small line above the first headline | The StartupDuniya Community |
| community.hero_line1 | Community page, story chapter 1 headline | Founding is lonely. |
| community.hero_line2 | Community page, story chapter 2 headline | The right person is one intro away. |
| community.hero_line3 | Community page, story chapter 3 headline | So we are building the room. |
| community.join_title | Community page, heading above the sign-up box | Step inside. |
| community.join_sub | Community page, sentence under that heading | Free to join. Members only inside, so conversations stay useful. |
| community.faq_title | Community page, FAQ heading | Good to know. |

Show or hide parts of the Community page (value `no` hides, `yes` or blank shows):

| key | where it appears | default |
|---|---|---|
| community.show_story | Community page, the scroll story at the top (no hides it) | yes (shown) |
| community.show_games | Community page, the Games tab inside the community (no hides it) | yes (shown) |

## Not yet controlled from the sheet
The FAQ questions and answers (they come from the `faq` tab), blog articles, directory entries, form field labels and the small hint texts inside forms.


## New directory tab: `Coworking`
Add a tab named exactly `Coworking` to the public sheet. Row 1 headings (any order, extra columns are ignored):
Space Name | Description | City | Locality | Address | Space Types | Amenities | Starting Price | Pricing | Seats | Opening Hours | Phone | Email | Website | Booking URL | Google Maps URL | Logo URL | Tags | Status | Visible | Added On
- `Space Types` and `Amenities` take several values separated by commas, for example `Hot desk, Dedicated desk, Private cabin`.
- Only rows with `Visible` = yes are shown.
- Until the tab has the `Space Types`, `Amenities`, `Starting Price` or `Seats` heading, the Coworking directory stays empty (it never shows another tab by mistake).

## Search
The magnifier in the top bar (or the `/` key, or Ctrl or Cmd + K) and the bar next to "Seven directories, one search" search all seven directories at once. No settings needed.

## Startups from usefulstartups (js/useful-config.js)
Not a sheet setting. Fill in `url`, `anonKey` and `table` in `js/useful-config.js` and the Startups directory also lists the startups in that Supabase project.
