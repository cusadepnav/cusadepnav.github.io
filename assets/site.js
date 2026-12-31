const config = window.SITE_CONFIG;
if (!config) throw new Error('The website content directory did not load.');

const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);
// Only runs of pipes supplied in public copy become opaque bars. The hidden words are never stored.
const rich = value => String(value ?? '').split(/(\|{3,})/g).map(part => /^\|{3,}$/.test(part)
  ? `<span class="inline-redaction" role="img" aria-label="Redacted information" style="--bars:${Math.min(part.length, 24)}"></span>`
  : esc(part)).join('');
const safeUrl = value => {
  const url = String(value ?? '');
  const allowed = /^(?:https:\/\/[^\s]+$|(?:[a-z0-9_-]+\/)+(?:#[a-z0-9_-]+)?$|\.\/$|assets\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:png|jpe?g|webp|svg|avif)$|#[a-z0-9_-]+$)/i.test(url);
  if (!allowed) return '#';
  const prefix = ['../', '../../'].includes(document.body.dataset.rootPrefix) ? document.body.dataset.rootPrefix : '';
  return esc(url.startsWith('https://') || url.startsWith('#') ? url : url === './' ? (prefix || './') : `${prefix}${url}`);
};
const org = id => config.organizations[id];
const unit = id => config.units[id];
const entity = id => org(id) || unit(id);
const branchForUnit = id => {
  let item = unit(id);
  while (item && !org(item.parentId)) item = unit(item.parentId);
  return item?.parentId || null;
};
const positionIdsFor = id => {
  const item = entity(id);
  return item.headquartersId ? unit(item.headquartersId).positionIds : item.positionIds || [];
};
const copy = id => config.copy[id];
const link = (href, label, className = 'text-link') => `<a class="${esc(className)}" href="${safeUrl(href)}">${esc(label)} <span aria-hidden="true">↗</span></a>`;
const eyebrow = (number, label) => `<div class="eyebrow"><span>${esc(number)}</span><span class="eyebrow-line"></span><span>${esc(label)}</span></div>`;
const pageHero = (number, label, title, intro) => `<section class="page-hero wrap">${eyebrow(number, label)}<h1>${esc(title)}</h1><p>${esc(intro)}</p></section>`;
const lineBreakTitle = value => esc(value).replace(/\. /, '.<br>');

function image(id, modifier = '', priority = false) {
  const item = config.images[id];
  if (!item) return '';
  if (item.src) return `<img class="media-asset ${esc(modifier)}" src="${safeUrl(item.src)}" alt="${esc(item.alt)}" loading="${priority ? 'eager' : 'lazy'}" ${priority ? 'fetchpriority="high"' : ''}>`;
  return `<div class="image-placeholder ${esc(modifier)}" role="img" aria-label="${esc(item.alt)} graphic"><span class="placeholder-mark" aria-hidden="true">✳</span><strong>${esc(item.placeholder)}</strong></div>`;
}

function emblem(id, className) {
  const item = config.images[id];
  return item?.src ? `<img class="${esc(className)}" src="${safeUrl(item.src)}" alt="" aria-hidden="true" loading="lazy">` : '';
}

function position(id) {
  const role = config.positions[id];
  const people = (role.personIds || (role.personId ? [role.personId] : [])).map(personId => config.people[personId]).filter(Boolean);
  const person = people[0];
  return { ...role, people, name: role.vacant ? 'Vacant' : role.na ? 'N/A' : role.tbc ? 'TBC' : people.map(item => item.displayName).join(' & ') || 'Unassigned', portrait: people.length === 1 ? person.portrait : null, portraitAlt: person?.portraitAlt || person?.displayName || '' };
}

const roleHeading = role => `${role.grade ? `<span class="role-grade">[${esc(role.grade)}]</span> ` : ''}${esc(role.title)}`;

function personLinks(role) {
  if (!role.people.length) return esc(role.name);
  return role.people.map(person => person.profileUrl
    ? `<a href="${safeUrl(person.profileUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(person.displayName)} on Roblox">${esc(person.displayName)} <span aria-hidden="true">↗</span></a>`
    : esc(person.displayName)).join(' <span aria-hidden="true">&amp;</span> ');
}

function portrait(person) {
  const picture = person.portrait
    ? `<img class="portrait-image" src="${safeUrl(person.portrait)}" alt="${esc(person.portraitAlt || `Roblox avatar of ${person.displayName}`)}" loading="lazy">`
    : '<div class="portrait-placeholder" aria-hidden="true"><span>◌</span></div>';
  return person.profileUrl ? `<a class="portrait-link" href="${safeUrl(person.profileUrl)}" target="_blank" rel="noopener noreferrer" aria-label="View ${esc(person.displayName)} on Roblox">${picture}</a>` : picture;
}

function roleCard(id, groupId) {
  const role = position(id);
  const portraits = role.people.length
    ? `<div class="portrait-collection ${role.people.length > 1 ? 'multiple' : ''}">${role.people.map(portrait).join('')}</div>`
    : '<div class="portrait-placeholder" aria-hidden="true"><span>◌</span></div>';
  const organization = entity(groupId === 'department' ? 'department' : role.organizationId);
  return `<article class="leader-card">${portraits}<div class="leader-copy"><span class="section-label">${esc(organization.name)}</span><h3>${roleHeading(role)}</h3><p class="leader-people">${personLinks(role)}</p>${role.reportsToPositionId ? `<small>Reports to ${esc(position(role.reportsToPositionId).title)}</small>` : ''}${role.summary ? `<small>${esc(role.summary)}</small>` : ''}</div></article>`;
}

function header(page) {
  const nav = config.navigation;
  const navLink = item => `<a href="${safeUrl(item.href)}" ${page === item.page ? 'aria-current="page"' : ''}>${esc(item.label)}</a>`;
  const branchLinks = config.branchOrder.map(id => link(org(id).page, org(id).name, 'nav-sub-link')).join('');
  return `<a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header"><div class="header-inner wrap">
      <a class="brand" href="${safeUrl('./')}" aria-label="${esc(config.site.name)} home">${emblem('department', 'brand-seal')}<span class="brand-copy"><strong>${esc(config.site.name.toUpperCase())}</strong><small>${esc(config.site.community.toUpperCase())}</small></span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="Open navigation"><span></span><span></span><span></span></button>
      <nav id="primary-nav" class="primary-nav" aria-label="Main navigation">${nav.slice(0, 2).map(navLink).join('')}<details class="nav-dropdown"><summary ${config.branchOrder.includes(page) ? 'aria-current="page"' : ''}>Branches</summary><div class="nav-submenu">${branchLinks}</div></details>${nav.slice(2).map(navLink).join('')}</nav>
    </div></header>`;
}

function footer() {
  const footerLink = page => {
    const item = config.navigation.find(nav => nav.page === page);
    return item ? `<a href="${safeUrl(item.href)}">${esc(item.label)}</a>` : '';
  };
  return `<footer class="site-footer"><div class="wrap footer-grid"><div><div class="footer-brand">DEPARTMENT<br>OF THE NAVY<span class="footer-period">.</span></div><p>${esc(config.site.disclaimer)}</p></div><div><h2>Explore</h2>${config.branchOrder.map(id => `<a href="${safeUrl(org(id).page)}">${esc(org(id).name)}</a>`).join('')}${footerLink('organization')}${footerLink('join')}</div><div><h2>Information</h2>${['leadership', 'newsroom', 'media', 'faq'].map(footerLink).join('')}${config.site.contact ? `<span class="footer-placeholder">${esc(config.site.contact)}</span>` : ''}</div></div><div class="wrap footer-bottom"><span>© <span id="year"></span> ${esc(config.site.fullName)}</span><span>${esc(config.site.footerStatus)}</span></div></footer>`;
}

function branchPanel(id, compact = false) {
  const data = org(id);
  return `<article class="branch-panel ${esc(id)} ${compact ? 'compact' : ''}"><div class="branch-panel-top"><span class="branch-index">${esc(data.kicker)}</span><span class="branch-code">${esc(data.code)}</span></div>${emblem(data.imageId, 'branch-panel-art')}<div class="branch-panel-body"><span class="branch-rule"></span><h2>${esc(data.name)}</h2><p>${esc(data.description)}</p>${link(data.page, `Explore the ${data.shortName}`, 'button button-light')}</div><div class="branch-panel-bottom"><span>${esc(data.strapline)}</span><span aria-hidden="true">↗</span></div></article>`;
}

function leadershipInline(ids) {
  return `<div class="inline-leaders">${ids.map(id => {
    const role = position(id);
    return `<div><span>${role.grade ? `[${esc(role.grade)}] ` : ''}${esc(role.title)}</span><strong>${personLinks(role)}</strong></div>`;
  }).join('')}</div>`;
}

function home() {
  const text = copy('home');
  return `<section class="home-intro wrap"><div class="home-hero-line" aria-hidden="true"></div><h1>${esc(text.titleFirst)}<br><em>${esc(text.titleSecond)}</em></h1><div class="intro-bottom"><p>${esc(text.intro)}</p><a href="${config.homeFeature ? '#home-feature' : '#branches'}" class="round-arrow" aria-label="${config.homeFeature ? 'View the DEPNAV Wide Wedge' : 'Explore the three branches'}">↓</a></div></section>
    ${homeFeature()}
    <section class="home-section-heading wrap"><div><span class="section-label">THE THREE BRANCHES</span><h2>One department. Three services.</h2></div><p>Start with the Navy, Marine Corps, or NCIS to see what each branch does and how it is organised.</p></section>
    <section id="branches" class="branch-grid wrap" aria-label="The three branches">${config.branchOrder.map(id => branchPanel(id)).join('')}</section>
    ${homeCommands()}
    <section class="home-people wrap"><div><span class="section-label">THE PEOPLE</span><h2>${esc(text.peopleTitle)}</h2><p>${esc(text.peopleText)}</p>${leadershipInline(positionIdsFor('department'))}${link('leadership/', 'Meet the leadership')}</div><div class="home-directory-card"><span class="section-label">PUBLIC DIRECTORY</span><h3>Looking for someone or somewhere specific?</h3><p>Search leaders, headquarters, divisions, and units by name or abbreviation.</p>${link('directory/', 'Search the directory', 'button button-light')}</div></section>
    <section class="home-paths wrap" aria-labelledby="home-paths-title"><div class="home-paths-heading"><span class="section-label">MORE TO EXPLORE</span><h2 id="home-paths-title">Choose your next stop.</h2></div><div class="home-path-grid">
      ${homePath('about/', '01 / ABOUT', 'Get to know DEPNAV', 'Learn how the three branches fit within the Department.', 'Read about the Department')}
      ${homePath('newsroom/', '02 / NEWSROOM', 'Follow the updates', 'Visit the newsroom for Department updates as they are published.', 'Visit the newsroom')}
      ${homePath('faq/', '03 / FAQ', 'Find an answer', 'Start with the common questions about the Department and its branches.', 'Read the FAQ')}
    </div></section>
    <section class="action-strip wrap"><div><span class="section-label">${esc(text.actionLabel)}</span><h2>${esc(text.actionTitle)}</h2><p>${esc(text.actionText)}</p></div>${link('join/', 'See how to join', 'button button-dark')}</section>`;
}

function homeCommands() {
  const groups = config.branchOrder.filter(id => org(id).unitIds.some(unitId => unit(unitId)?.page)).map(id => {
    const branch = org(id);
    return `<div class="home-command-group"><h3>${esc(branch.shortName)}</h3><div>${branch.unitIds.filter(unitId => unit(unitId)?.page).map(unitId => {
      const item = unit(unitId);
      return `<a href="${safeUrl(item.page)}"><span>${esc(item.code)}</span><strong>${esc(item.name)}</strong><span aria-hidden="true">↗</span></a>`;
    }).join('')}</div></div>`;
  }).join('');
  return `<section class="home-commands wrap" aria-labelledby="home-commands-title"><div class="home-commands-intro"><span class="section-label">INSIDE THE DEPARTMENT</span><h2 id="home-commands-title">Follow the command structure.</h2><p>Go directly to a division, or see how every branch, headquarters, and unit connects.</p>${link('organization/', 'View the organisation chart')}</div><div class="home-command-groups">${groups}</div></section>`;
}

function homePath(href, label, title, description, action) {
  return `<article class="home-path"><span class="section-label">${esc(label)}</span><h3>${esc(title)}</h3><p>${esc(description)}</p>${link(href, action)}</article>`;
}

function homeFeature() {
  const feature = config.homeFeature;
  if (!feature || !config.images[feature.imageId]?.src) return '';
  return `<figure id="home-feature" class="home-photo-feature wrap">${image(feature.imageId, 'home-feature-image', true)}<figcaption><div><span class="section-label">${esc(feature.label)}</span><h2>${esc(feature.title)}</h2><p>${esc(feature.caption)}</p></div>${link('media/', feature.linkLabel)}</figcaption></figure>`;
}

function about() {
  const text = copy('about');
  const children = config.departmentChildren.map((id, index) => `<div><dt>${String(index + 1).padStart(2, '0')}</dt><dd><a href="${safeUrl(org(id).page)}">${esc(org(id).name)}</a> <small>${esc(org(id).type)}</small></dd></div>`).join('');
  return `${pageHero('01 / ABOUT', 'The department', text.heroTitle, text.heroIntro)}
    <section class="wrap twin-content"><div><span class="section-label">AT A GLANCE</span><h2>${lineBreakTitle(text.sectionTitle)}</h2><p>${esc(text.sectionText)}</p><dl class="facts">${children}${config.site.mission ? `<div><dt>Mission</dt><dd>${esc(config.site.mission)}</dd></div>` : ''}${config.site.values ? `<div><dt>Values</dt><dd>${esc(config.site.values)}</dd></div>` : ''}</dl></div>${image('department')}</section>
    <section class="wrap about-leadership"><div><span class="section-label">THE PEOPLE</span><h2>${esc(text.leadershipTitle)}</h2><p>${esc(text.leadershipText)}</p>${link('leadership/', 'View all leadership')}</div>${leadershipInline(positionIdsFor('department'))}</section>
    <section class="branch-grid wrap section-gap">${config.branchOrder.map(id => branchPanel(id, true)).join('')}</section>`;
}

function unitRow(id, index, depth = 0) {
  const item = unit(id);
  return `<article class="unit-row ${depth ? 'unit-child' : ''}"><span class="unit-number">${String(index + 1).padStart(2, '0')}</span><div>${emblem(item.imageId, 'unit-emblem')}<span class="unit-code">${esc(item.code)} / ${esc(item.type)}</span><h3>${item.page ? `<a href="${safeUrl(item.page)}">${esc(item.name)}</a>` : esc(item.name)}</h3>${item.description ? `<p>${esc(item.description)}</p>` : ''}</div></article>${(item.unitIds || []).map((childId, childIndex) => unitRow(childId, childIndex, depth + 1)).join('')}`;
}

function ncisPublicSection() {
  const details = config.ncisPublic;
  return `<section class="wrap ncis-public"><div class="ncis-intro"><span class="section-label">NCIS</span><h2>${esc(details.heading)}</h2><p>${rich(details.intro)}</p></div><div class="ncis-entry"><span class="section-label">ENTRY</span><h3>${esc(details.entryHeading)}</h3><p>${esc(details.entryText)}</p></div></section>
    <section class="wrap ncis-questions"><div class="section-heading"><div>${eyebrow('NCIS', 'Frequently asked')}<h2>Questions and answers.</h2></div></div><div class="ncis-question-grid">${details.questions.map(item => `<article><h3>${esc(item.question)}</h3><p>${rich(item.answer)}</p></article>`).join('')}</div></section>`;
}

function commandRoster(id, heading) {
  const data = org(id);
  const command = unit(data.headquartersId);
  return `<section class="wrap units-section ${esc(id)}"><div class="section-heading"><div>${eyebrow(data.code, 'Organization')}<h2>${esc(heading)}</h2></div></div>
    <div class="command-sequence"><div class="command-headquarters"><span class="section-label">${esc(command.type)}</span><h3>${esc(command.name)}</h3>${command.description ? `<p>${esc(command.description)}</p>` : ''}${leadershipInline(command.positionIds)}</div></div>
    <div class="subordinate-label">${esc(data.subordinateLabel)}</div><div class="unit-list">${data.unitIds.map((unitId, index) => unitRow(unitId, index)).join('')}</div></section>`;
}

function branchPage(id) {
  const data = org(id);
  const otherBranches = config.branchOrder.filter(branch => branch !== id);
  return `<section class="branch-hero ${esc(id)}"><div class="wrap branch-hero-inner">${eyebrow(data.kicker, config.site.name)}<span class="giant-code" aria-hidden="true">${esc(data.code)}</span>${emblem(data.imageId, 'branch-hero-art')}<h1>${esc(data.name)}</h1><p>${esc(data.description)}</p></div></section>
    <section class="wrap branch-overview"><div><span class="section-label">THE BRANCH</span><h2>An overview.</h2></div><div><p>${rich(data.note)}</p>${leadershipInline(positionIdsFor(id))}</div></section>
    ${id === 'ncis' ? ncisPublicSection() : ''}
    ${commandRoster(id, `Inside the ${data.shortName}.`)}
    <section class="wrap branch-tail">${image(data.imageId)}<div><span class="section-label">THE DEPARTMENT</span><h2>Explore the<br>other branches.</h2>${otherBranches.map(otherId => link(org(otherId).page, `View the ${org(otherId).shortName}`)).join('<br><br>')}</div></section>`;
}

function orgItem(id) {
  const item = unit(id);
  return `<div class="org-item"><div class="org-item-label"><b>${esc(item.code)}</b><span class="org-item-identity">${emblem(item.imageId, 'org-unit-art')}${item.page ? `<a href="${safeUrl(item.page)}">${esc(item.name)}</a>` : esc(item.name)}</span><small>${esc(item.type)}</small></div>${item.unitIds?.length ? `<div class="org-subitems">${item.unitIds.map(orgItem).join('')}</div>` : ''}</div>`;
}

function orgColumn(id) {
  const data = org(id);
  const command = unit(data.headquartersId);
  const children = `<div class="org-items">${data.unitIds.map(orgItem).join('')}</div>`;
  return `<div class="org-column"><a href="${safeUrl(data.page)}" class="org-branch ${esc(id)}">${emblem(data.imageId, 'org-branch-art')}<small>${esc(data.type.toUpperCase())}</small><strong>${esc(data.name)}</strong></a><div class="org-command-stack"><div class="org-hq"><small>${esc(command.type.toUpperCase())}</small><strong>${esc(command.name)}</strong>${leadershipInline(command.positionIds)}</div>${children}</div></div>`;
}

function explorerNode(id) {
  const item = unit(id);
  const heading = `<span class="explorer-code">${esc(item.code)}</span><strong>${esc(item.name)}</strong><small>${esc(item.type)}</small>`;
  if (!item.unitIds?.length) return `<div class="explorer-leaf">${heading}${item.page ? `<a href="${safeUrl(item.page)}">View division ↗</a>` : ''}</div>`;
  return `<details class="explorer-node" open><summary>${heading}</summary><div class="explorer-children">${item.page ? `<a class="explorer-profile-link" href="${safeUrl(item.page)}">View ${esc(item.name)} ↗</a>` : ''}${item.positionIds?.length ? leadershipInline(item.positionIds) : ''}${item.unitIds.map(explorerNode).join('')}</div></details>`;
}

function commandExplorer() {
  return `<section class="command-explorer wrap" aria-labelledby="explorer-title"><div class="section-heading"><div><span class="section-label">COMMAND EXPLORER</span><h2 id="explorer-title">Explore the structure.</h2></div><p>Select a branch, then open its divisions and units.</p></div><div class="explorer-controls"><div class="explorer-branches" aria-label="Choose a branch">${config.branchOrder.map((id, index) => `<button type="button" data-explorer-button="${esc(id)}" aria-pressed="${index === 0}" aria-controls="explorer-${esc(id)}">${esc(org(id).shortName)}</button>`).join('')}</div><div class="explorer-actions"><button type="button" data-explorer-action="open">Expand all</button><button type="button" data-explorer-action="close">Collapse all</button></div></div>${config.branchOrder.map((id, index) => {
    const data = org(id), command = unit(data.headquartersId);
    return `<div class="explorer-panel ${esc(id)}" id="explorer-${esc(id)}" data-explorer-panel="${esc(id)}" ${index ? 'hidden' : ''}><div class="explorer-branch-intro">${emblem(data.imageId, 'explorer-branch-art')}<div><span>${esc(data.code)} / ${esc(data.type)}</span><h3>${esc(data.name)}</h3>${link(data.page, 'View branch')}</div></div><div class="explorer-command"><span class="section-label">${esc(command.type)}</span><h4>${esc(command.name)}</h4>${leadershipInline(command.positionIds)}</div><div class="explorer-tree">${data.unitIds.map(explorerNode).join('')}</div></div>`;
  }).join('')}</section>`;
}

function organization() {
  const text = copy('organization');
  return `${pageHero('02 / ORGANIZATION', 'How we fit together', text.heroTitle, text.heroIntro)}
    <section class="wrap org-chart" aria-label="Department structure"><div class="org-superiors">${config.organizationChartSuperiors.map(title => `<div class="org-superior"><strong>${esc(title)}</strong></div>`).join('')}</div><div class="org-root">${emblem('department', 'org-root-art')}<strong>${esc(org('department').name)}</strong>${leadershipInline(positionIdsFor('department'))}</div><div class="org-stem" aria-hidden="true"></div><div class="org-branches">${config.departmentChildren.map(orgColumn).join('')}</div></section>
    ${commandExplorer()}
    <section class="wrap directory-promo"><div><span class="section-label">PUBLIC DIRECTORY</span><h2>Looking for someone or a unit?</h2></div>${link('directory/', 'Search the directory')}</section>
    <section class="wrap info-note"><strong>${esc(text.noteTitle)}</strong><p>${esc(text.noteText)}</p></section>`;
}

function divisionPage(id) {
  if (!config.divisionOrder.includes(id)) return pageHero('DIVISION', 'Department of the Navy', 'Page unavailable.', '');
  const item = unit(id), branchId = branchForUnit(id), branch = org(branchId), command = unit(item.parentId);
  const siblings = branch.unitIds.filter(otherId => otherId !== id);
  const children = (item.unitIds || []).map(unitId => unit(unitId));
  return `<nav class="division-crumbs wrap" aria-label="Breadcrumb"><a href="${safeUrl('./')}">Department</a><span aria-hidden="true">/</span><a href="${safeUrl(branch.page)}">${esc(branch.shortName)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(item.name)}</span></nav>
    <section class="division-hero ${esc(branchId)}"><div class="wrap division-hero-inner"><div><span class="section-label">${esc(branch.name)} / ${esc(item.type)}</span><h1>${esc(item.name)}</h1><p>${esc(item.name)} sits under ${esc(command.name)} within the ${esc(branch.name)}.</p></div>${item.imageId ? emblem(item.imageId, 'division-hero-art') : `<span class="division-hero-code" aria-hidden="true">${esc(item.code)}</span>`}</div></section>
    <section class="wrap division-overview"><div><span class="section-label">COMMAND STRUCTURE</span><h2>Where it fits.</h2></div><ol class="division-chain"><li>${esc(org('department').name)}</li><li><a href="${safeUrl(branch.page)}">${esc(branch.name)}</a></li><li>${esc(command.name)}</li><li aria-current="page">${esc(item.name)}</li></ol></section>
    ${item.positionIds?.length ? `<section class="wrap division-command"><div class="section-heading"><div><span class="section-label">${esc(item.code)} / LEADERSHIP</span><h2>Division High Command.</h2></div></div><div class="leaders-grid">${item.positionIds.map(roleId => roleCard(roleId, id)).join('')}</div></section>` : ''}
    ${children.length ? `<section class="wrap units-section division-units"><div class="section-heading"><div><span class="section-label">${esc(item.code)} / UNITS</span><h2>Listed units.</h2></div><p>${esc(item.name)} contains the units shown below.</p></div><div class="unit-list">${item.unitIds.map((unitId, index) => unitRow(unitId, index)).join('')}</div></section>` : ''}
    <section class="wrap division-related"><div><span class="section-label">${esc(branch.shortName.toUpperCase())} / COMMAND</span><h2>Explore the branch.</h2><p>${esc(command.name)} sits above the listed divisions.</p>${link(branch.page, `View the ${branch.shortName}`)} ${link('leadership/', 'Branch leadership')}</div><div><span class="section-label">OTHER DIVISIONS</span>${siblings.map(otherId => `<a class="related-division" href="${safeUrl(unit(otherId).page)}">${emblem(unit(otherId).imageId, 'related-division-art')}<span>${esc(unit(otherId).name)}<small>${esc(unit(otherId).code)}</small></span><span aria-hidden="true">↗</span></a>`).join('')}</div></section>`;
}

function leadership() {
  const text = copy('leadership');
  const groups = ['department', ...config.branchOrder.map(id => org(id).headquartersId)];
  return `${pageHero('03 / LEADERSHIP', 'The people', text.heroTitle, text.heroIntro)}
    ${groups.map(id => `<section class="wrap leader-group ${esc(id)}"><span class="section-label">${esc(entity(id).name)}</span><div class="leaders-grid">${positionIdsFor(id).map(roleId => roleCard(roleId, id)).join('')}</div></section>`).join('')}`;
}

function directory() {
  const text = copy('directory');
  const roleIds = [...new Set(config.leadershipGroups.flatMap(positionIdsFor))];
  const people = roleIds.map(id => {
    const role = position(id);
    const branches = config.leadershipGroups.filter(groupId => positionIdsFor(groupId).includes(id)).map(groupId => groupId === 'department' ? groupId : branchForUnit(groupId));
    const branchIds = [...new Set(branches)];
    const branchLabels = branchIds.map(branchId => org(branchId).shortName).join(' / ');
    const commandName = unit(role.organizationId)?.name || '';
    const pictures = role.people.length ? role.people.map(portrait).join('') : '<div class="directory-vacant-mark" aria-hidden="true">◌</div>';
    const search = `${role.title} ${role.grade || ''} ${role.name} ${branchLabels} ${commandName} ${id}`.toLowerCase();
    return `<article class="directory-entry" data-directory-entry data-kind="people" data-branches="${esc(branchIds.join(' '))}" data-search="${esc(search)}"><div class="directory-portrait ${role.people.length > 1 ? 'multiple' : ''}">${pictures}</div><div><span class="directory-meta">${esc([branchLabels, commandName, 'LEADERSHIP'].filter(Boolean).join(' / '))}</span><h3>${roleHeading(role)}</h3><p>${personLinks(role)}</p></div></article>`;
  });
  const units = Object.entries(config.units).filter(([, item]) => !/REDACTED/i.test(item.name)).map(([id, item]) => {
    const branchId = branchForUnit(id), branch = org(branchId), parent = unit(item.parentId);
    const target = item.page || parent?.page || branch.page;
    const search = `${item.name} ${item.code} ${item.type} ${branch.name} ${branch.shortName}`.toLowerCase();
    return `<article class="directory-entry" data-directory-entry data-kind="units" data-branches="${esc(branchId)}" data-search="${esc(search)}"><div class="directory-unit-mark">${item.imageId ? emblem(item.imageId, 'directory-unit-art') : `<span>${esc(item.code)}</span>`}</div><div><span class="directory-meta">${esc(branch.shortName)} / ${esc(item.type)}</span><h3>${esc(item.name)}</h3><a href="${safeUrl(target)}">Explore ${esc(parent?.page && !item.page ? parent.name : item.name)} ↗</a></div></article>`;
  });
  return `${pageHero('DIRECTORY', 'People and commands', text.heroTitle, text.heroIntro)}
    <section class="wrap directory-section"><div class="directory-controls"><label>Search by name, role, or abbreviation<input type="search" data-directory-search placeholder="Try NETC, CMC, or Marine" autocomplete="off"></label><label>Branch<select data-directory-branch><option value="all">All branches</option><option value="department">Department</option>${config.branchOrder.map(id => `<option value="${esc(id)}">${esc(org(id).name)}</option>`).join('')}</select></label><label>Show<select data-directory-kind><option value="all">All entries</option><option value="people">Leadership</option><option value="units">Commands and units</option></select></label></div><p class="directory-count" data-directory-count role="status" aria-live="polite">${people.length + units.length} public entries</p><div class="directory-results">${people.join('')}${units.join('')}</div><p class="directory-empty" data-directory-empty hidden>No public entries match your search.</p></section>`;
}

function newsroom() {
  const text = copy('newsroom');
  const stories = config.news.length
    ? `<div class="news-columns">${config.news.map(story => `<article class="news-entry"><span class="section-label">${esc(story.date)} / ${esc(org(story.organizationId).name)}</span><h3>${esc(story.title)}</h3><p>${esc(story.summary)}</p>${story.url ? link(story.url, 'Read announcement') : ''}</article>`).join('')}</div>`
    : `<div class="news-columns">${config.branchOrder.map(id => `<div><span class="section-label">${esc(org(id).code)}</span><h3>${esc(org(id).name)}</h3><p>${esc(org(id).description)}</p>${link(org(id).page, 'Explore branch')}</div>`).join('')}</div>`;
  return `${pageHero('04 / NEWSROOM', 'Public updates', text.heroTitle, text.heroIntro)}<div class="wrap news-page">${stories}</div>`;
}

function join() {
  const text = copy('join');
  return `${pageHero('05 / JOIN', 'Your next step', text.heroTitle, text.heroIntro)}
    <section class="wrap join-grid">${config.branchOrder.map((id, index) => {
      const data = org(id), recruitment = data.recruitment;
      return `<article class="join-card ${esc(id)}"><span class="section-label">BRANCH ${String(index + 1).padStart(2, '0')} / ${esc(data.code)}</span><h2>${esc(data.name)}.</h2><p>${esc(data.description)}</p>${recruitment.route ? `<p class="join-route">${esc(recruitment.route)}</p>` : ''}${recruitment.applicationUrl ? link(recruitment.applicationUrl, 'Apply now', 'button button-light') : link(data.page, 'Explore branch', 'button button-light')}</article>`;
    }).join('')}</section>`;
}

function media() {
  const text = copy('media');
  const photos = config.galleryPhotos.filter(item => org(item.organizationId) && config.images[item.imageId]?.src);
  return `${pageHero('06 / MEDIA', 'The gallery', text.heroTitle, text.heroIntro)}
    ${photos.length ? `<section class="wrap photo-gallery" aria-labelledby="photo-gallery-title"><div class="section-heading"><div><span class="section-label">DEPARTMENT MEDIA</span><h2 id="photo-gallery-title">${esc(text.photoTitle)}</h2></div></div><div class="photo-grid">${photos.map(item => `<figure class="photo-card">${image(item.imageId)}<figcaption><span>${esc(org(item.organizationId).code)}${item.date ? ` / <time datetime="${esc(item.date)}">${esc(item.date)}</time>` : ''}</span><strong>${esc(item.caption || config.images[item.imageId].alt)}</strong>${item.credit ? `<small>Photo: ${esc(item.credit)}</small>` : ''}</figcaption></figure>`).join('')}</div></section>` : ''}
    <section class="wrap media-grid insignia-gallery" aria-label="Branch and division insignia">${config.mediaGroups.map((group, index) => `<div><div class="media-heading"><span class="section-label">${String(index + 1).padStart(2, '0')} / ${esc(org(group.organizationId).name.toUpperCase())}</span><h2>${esc(group.title)}</h2></div>${group.imageIds.map((id, imageIndex) => `<figure class="gallery-item">${image(id, imageIndex === 0 ? 'media-large' : '')}<figcaption>${esc(config.images[id].alt)}</figcaption></figure>`).join('')}</div>`).join('')}</section>`;
}

function faq() {
  const text = copy('faq');
  return `${pageHero('07 / FAQ', 'Quick answers', text.heroTitle, text.heroIntro)}
    <section class="wrap faq-list">${config.faq.map((item, index) => `<details ${index === 0 ? 'open' : ''}><summary><span class="faq-index">${String(index + 1).padStart(2, '0')}</span><span>${esc(item.question)}</span><span class="faq-plus" aria-hidden="true">+</span></summary><p>${esc(item.answer)}</p></details>`).join('')}</section>`;
}

const render = { home, about, navy: () => branchPage('navy'), marines: () => branchPage('marines'), ncis: () => branchPage('ncis'), organization, division: () => divisionPage(document.body.dataset.division), directory, leadership, newsroom, join, media, faq };
const page = Object.prototype.hasOwnProperty.call(render, document.body.dataset.page) ? document.body.dataset.page : 'home';
document.getElementById('app').innerHTML = `${header(page)}<main id="main">${render[page]()}</main>${footer()}`;
document.getElementById('year').textContent = new Date().getFullYear();

const menuButton = document.querySelector('.menu-toggle');
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  document.querySelector('.primary-nav').classList.toggle('is-open', open);
});
document.querySelectorAll('.primary-nav a').forEach(anchor => anchor.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', 'false');
  document.querySelector('.primary-nav').classList.remove('is-open');
}));

document.querySelectorAll('[data-explorer-button]').forEach(button => button.addEventListener('click', () => {
  const selected = button.dataset.explorerButton;
  document.querySelectorAll('[data-explorer-button]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  document.querySelectorAll('[data-explorer-panel]').forEach(panel => { panel.hidden = panel.dataset.explorerPanel !== selected; });
}));
document.querySelectorAll('[data-explorer-action]').forEach(button => button.addEventListener('click', () => {
  const panel = [...document.querySelectorAll('[data-explorer-panel]')].find(item => !item.hidden);
  panel?.querySelectorAll('.explorer-node').forEach(item => { item.open = button.dataset.explorerAction === 'open'; });
}));

const directorySearch = document.querySelector('[data-directory-search]');
if (directorySearch) {
  const branchSelect = document.querySelector('[data-directory-branch]');
  const kindSelect = document.querySelector('[data-directory-kind]');
  const entries = [...document.querySelectorAll('[data-directory-entry]')];
  const updateDirectory = () => {
    const terms = directorySearch.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    entries.forEach(entry => {
      const matchesText = terms.every(term => entry.dataset.search.includes(term));
      const matchesBranch = branchSelect.value === 'all' || entry.dataset.branches.split(' ').includes(branchSelect.value);
      const matchesKind = kindSelect.value === 'all' || entry.dataset.kind === kindSelect.value;
      entry.hidden = !(matchesText && matchesBranch && matchesKind);
      if (!entry.hidden) visible += 1;
    });
    document.querySelector('[data-directory-count]').textContent = `${visible} public ${visible === 1 ? 'entry' : 'entries'}`;
    document.querySelector('[data-directory-empty]').hidden = visible > 0;
  };
  directorySearch.addEventListener('input', updateDirectory);
  branchSelect.addEventListener('change', updateDirectory);
  kindSelect.addEventListener('change', updateDirectory);
}
