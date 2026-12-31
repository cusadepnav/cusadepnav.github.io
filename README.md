# DEPNAV website

Static, dependency-free GitHub Pages site for the Department of the Navy (DEPNAV) in CUSA. The three branches are the United States Navy, United States Marine Corps, and Naval Criminal Investigative Service.

## Pages

- `index.html`: homepage with routes to branches, divisions, leadership, directory, organization, media, and public information
- `about/index.html`: department overview
- `navy/index.html`, `marines/index.html`, and `ncis/index.html`: branch profiles
- `organization/index.html`, `directory/index.html`, and `leadership/index.html`: command explorer, searchable public directory, and leadership
- `navy/{ffc,netc,nswc}/index.html` and `marines/{marines-division,mrr,tecom,mesg}/index.html`: division profiles
- `newsroom/index.html`, `join/index.html`, `media/index.html`, `faq/index.html`: shared public pages

The layout is in `assets/styles.css`; the rendering templates are in `assets/site.js`. There is no training page. Staff scripts, assessment material, private links, and classified operational details do not belong in this repository.

## Edit content in one place

Edit [`assets/config.js`](assets/config.js) for all public information and repeated lists:

- `people`: a person's display name, Roblox user ID, profile URL, and portrait. Updating `devilalji11.displayName` updates every place the Secretary appears. Portraits live in `assets/avatars/` under numeric Roblox user IDs; links and images also render separately for roles with two holders.
- `positions`: each role's title, organization, and `personId`. Use `personIds` if a role has multiple holders; `vacant: true` displays “Vacant,” `na: true` displays “N/A,” and an optional `grade` displays a rank code such as `[O10]`. DNIS has `reportsToPositionId: 'undersecretary'` and the same role ID appears in Department leadership and NCIS High Command.
- `organizations`: Department and three branches. `parentId` records their Department relationship. Each branch has a `headquartersId` and an ordered `unitIds` list of divisions or direct units.
- `units`: Navy Headquarters, Marine Corps Headquarters, NCIS High Command, divisions, and their units. Each division's `unitIds` nests its subordinate units. Its `page` route powers the division profile, chart links, explorer, and directory. The three NCIS units remain distinct entries displayed as `[REDACTED]`. Command levels have their own `positionIds` lists.
- `ncisPublic`: overview, entry text, and branch-specific questions. A run of pipe characters (`||||`) in the NCIS copy renders as an opaque bar. Never put the hidden text behind the bar in the config or HTML.
- `navigation`, `leadershipGroups`, `divisionOrder`, `news`, `mediaGroups`, `images`, `galleryPhotos`, `homeFeature`, `faq`, `copy`, and branch recruitment fields: other editable lists and public copy.

The Department's direct children are listed in `departmentChildren`; the homepage, navigation, Join, and footer use `branchOrder`. Both lists contain all three branches. The organization chart renders command levels above divisions, units, and any nested units. Keep `unitIds` consistent with each child's `parentId`. The configuration file is public browser code, so never add classified NCIS names, internal information, or credentials to it.

`organizationChartSuperiors` contains the unnamed offices above the Secretary of the Navy. These titles appear only in the organization chart and do not create people or leadership directory entries.

For a portrait or gallery image, place an approved file under `assets/` and set its `src` to a relative path such as `assets/portrait.png`; also set descriptive `alt` text. Leave `src: null` for the graphic panel. Roblox portraits use consistent 420×420 avatar-bust PNGs from Roblox's public thumbnail endpoint. The Undersecretary's Roblox username is `DrPoopBoyVv`; the central person ID remains `DrPoopyBoyVv` so existing position references continue to work. To publish a news item, add an object with `organizationId`, `date`, `title`, `summary`, and an approved `url` to `news`. To activate a branch application button, set that branch's `recruitment.applicationUrl` to the verified current public HTTPS link. The older NCIS application notice is not presented as a current opening.

Branch and division insignia live under `assets/logos/`. Their paths and alt text are centralized in `images` inside `assets/config.js`; the `imageId` on a branch or division selects its logo in cards, branch pages, the organization chart, and the gallery. The site palette is in `assets/styles.css`: navy blue for the department and Navy, red for Marine Corps, and black for NCIS.

The command explorer and directory read the same `organizations`, `units`, `positions`, and `people` entries. Division `positionIds` populate their division profiles, the directory, and the explorer. The Leadership page shows Department leadership followed by the headquarters of each branch in `branchOrder`. Add future division roles to `positions`, its unit's `positionIds`, and `leadershipGroups` so they appear in the directory. For a named person without a verified Roblox profile, leave `robloxId`, `profileUrl`, and `portrait` null; the name remains visible without an invented link or image. The directory excludes entries explicitly named `[REDACTED]` while the organization chart still shows their place in the structure. The homepage division links come from each branch's `unitIds` and each division's `page`.

The DEPNAV Wide Wedge and front-view photos live in `assets/photos/`. `homeFeature.imageId` selects the homepage flagship photo; `galleryPhotos` places both full images on the Media page. To add a public gallery photo, first place the approved file under `assets/`, then add an `images` entry with a descriptive `src` and `alt`. Add a `galleryPhotos` item such as `{ imageId: 'fleet_event', organizationId: 'navy', date: '2026-12-24', caption: 'Public event caption', credit: 'Photographer or group' }`. Optional dates and credits appear only when provided. Use only material cleared for public display.

## Review before launch

Confirm the command structure, leaders, recruitment routes, news, images, and disclaimer with the relevant owners. Every page currently has `noindex, nofollow`; remove that only when publication is authorized.

Run a static file server from this directory to preview the clean page URLs. Each page uses its folder's `index.html`, so visitors see `/navy/`, `/navy/ffc/`, and similar paths. Branch pages set `data-root-prefix="../"`; division pages set `data-root-prefix="../../"` so shared navigation and image paths resolve correctly.

The planned future GitHub Pages address is `https://cusadepnav.github.io/`. The current repository remote still points to `cusadon/cusadon.github.io`; migrate the repository or deploy target when that address is ready. No canonical URL or site links are hardcoded to the old address.
