# Reference site notes: CUSA DHS

Observed on 24 December 2026: [cusadhs.com/home](https://www.cusadhs.com/home), plus its Information, FAQ, Organization, Newsroom, Recruitment, and Media pages. This is a study of useful patterns for the CUSA Department of Navy website, not a design specification to copy. Seasonal content, officeholders, and counts may change.

## Overall impression

The site presents a fictional department with the formality of a public institution. A large branded hero establishes identity, while the content pages explain what the department does, who leads it, how its units fit together, what is new, and how to join. The visual language is dark navy, white, muted blue, and deep red, with large serif display headings and simpler sans-serif navigation and body text.

## Site structure

| Area | What it does well | Navy adaptation |
| --- | --- | --- |
| Home | Clear identity first; current seasonal feature followed by department overview and reporting guidance. | Lead with a Navy-specific mission and a few direct routes such as explore commands, join, and latest notices. Keep temporary campaigns modular. |
| Information | Short introduction followed by a leadership directory grouped by office, with links to individual role pages. | Create a command directory that can be updated from structured data; explain responsibilities and reporting lines on role pages. |
| FAQ | Direct answers to membership and process questions. | Organize Navy questions by topic, with concise answers and links to the full policy. |
| Organization | Introductory explanation and an interactive, linked chart with zoom, fit, reset, expand, and collapse controls. | Provide an accessible command hierarchy with links to command profiles; pair the graphic with a readable list or tree. |
| Newsroom | Dated release feed, latest label, summaries, source links, and some document previews. | Use dated Navy notices with type, issuing office, summary, and a full article or document link. |
| Recruitment | Explains two entry routes and gives a next step. | Show current entry routes, eligibility, process stages, and one unmistakable action for each open route. |
| Media | Galleries grouped by component, with image credits. | Group approved photos and videos by command or event; include captions and credits. |

The top navigation exposes the main destinations and search. A narrow announcement bar promotes one timely item. The footer repeats important links, contact information, and a clear fictional-roleplay disclaimer. The navigation remains visible while scrolling.

## Visual and interaction patterns worth learning from

- **Strong entry point:** The homepage uses a full-width, image-led hero, a large centered title, a smaller context line, and a scroll cue. Inner pages repeat a consistent title-banner pattern.
- **Clear hierarchy:** Small uppercase labels, large display headings, bold section titles, and compact body text make long pages scannable. A restrained accent color draws attention to dates, links, and category labels.
- **Content grouping:** Leadership is divided by office; recruitment routes sit side by side; news has a chronological rhythm; media is grouped by unit. Visitors can understand the department without reading every paragraph.
- **Useful interactivity:** The organization chart is an exploration tool, not merely decoration: its nodes link to deeper explanations. The seasonal tree is a community participation feature, and the news feed links back to source material.
- **Public-facing trust cues:** The site identifies the maintaining office, dates official material, gives contacts, and states its roleplay status. These details make content easier to interpret and maintain.
- **Consistent shell:** The header, page-title treatment, dark content field, and footer make different content types feel related.

## Things to improve in our version

- The large banners consume much of the first screen on several pages. Our first viewport should show a useful action or content preview as well as the page title.
- Some dense text is small, and the FAQ layout showed horizontal overflow at the inspected desktop width. Use comfortable line lengths, generous type sizes, and responsive layouts that never require sideways scrolling.
- Several major sections are custom embeds inside Google Sites. The delayed loading and separate visual systems can make the experience feel uneven. Build shared components in the main site where practical, with graceful loading states.
- A chart should still be understandable through keyboard navigation and a plain text hierarchy. Avoid depending on dragging and zooming alone.
- The page should make the current recruitment status and next action immediately obvious. Avoid sending visitors through an ambiguous chain of external links.
- Keep news, leadership, and seasonal features easy to update so dated content does not dominate the homepage after it expires.

## Direction for the Navy project

Take the **principles**: official-feeling clarity, consistent navigation, linked command structure, timely updates, and a clear route to participation. Develop a separate Navy identity with its own palette, typography, imagery, layout proportions, iconography, and language. Use Navy-specific content and original assets; do not reuse the DHS seal, hero artwork, exact page compositions, wording, or custom widgets.

An initial information architecture could be: **Home · About · Commands · Leadership · News · Join · Media**, with policies and FAQ available from relevant pages and search. This is a working proposal, to adjust when the Navy's real content and priorities are defined.
