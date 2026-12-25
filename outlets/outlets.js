// OUTLETS
// The words for each outlet. Type, colour and layout style are in outlets.css under the same id.
// "defaults" is only where the headline starts. Students can change all of it.
//   face: block, narrow, heavy, news, plain, typed
//   ink:  black, red, blue, white-on-black, white-on-red, yellow-on-black, black-on-yellow, white (over photos)

frontPage.outlets = [
  {
    id: 'siren',
    name: 'The Daily Siren',
    masthead: '<span class="m-the">The Daily</span> <span class="m-name">Siren</span>',
    description: 'Commercial tabloid. Lives on sales and clicks.',
    issue: '$2.20 inc GST',
    byline: 'Siren reporters',
    more: 'Full story page 4',
    factTitle: 'Fast facts',
    strip: ['Cricket: 16-page lift-out', 'Win a year of fuel p22', 'Your stars p31'],
    inside: ['TV guide p28', 'Crosswords p33', 'Classifieds p36', 'Form guide p41'],
    defaults: { face: 'block', size: 80, ink: 'black', inkPoster: 'white-on-red' }
  },
  {
    id: 'meridian',
    name: 'The Southern Meridian',
    masthead: '<span class="m-name">The Southern Meridian</span>',
    description: 'Commercial broadsheet. Older, wealthier readers and property advertisers.',
    issue: '$4.50 inc GST',
    byline: 'Staff correspondents',
    more: 'Continued page 3',
    factTitle: 'The facts',
    dropCap: true,
    strip: ['Property: the coastal auctions', 'Business: rates on hold p19', 'Arts: summer reading p24'],
    inside: ['World p10', 'Opinion p16', 'Business p19', 'Obituaries p27'],
    defaults: { face: 'news', size: 45, ink: 'black', inkPoster: 'white' }
  },
  {
    id: 'commons',
    name: 'Commons News',
    masthead: '<span class="m-mark"></span><span class="m-name">Commons</span> <span class="m-the">News</span>',
    description: 'Public broadcaster. Taxpayer funded, has to answer complaints.',
    issue: 'Free',
    byline: 'By Commons reporters',
    more: 'More page 2',
    factTitle: 'What we know',
    strip: ['Your region p6', 'Radio and TV p20', 'Weather p24'],
    inside: ['Corrections p2', 'Your region p6', 'How to complain p19', 'Weather p24'],
    defaults: { face: 'plain', size: 45, ink: 'black', inkPoster: 'white-on-black' }
  },
  {
    id: 'loudhailer',
    name: 'Loudhailer',
    masthead: '<span class="m-name">Loudhailer</span>',
    description: 'Independent. Reader funded, openly activist.',
    issue: 'Paid for by 11,204 readers',
    byline: 'Loudhailer collective',
    more: 'Read on, page 2',
    factTitle: 'On the record',
    strip: ['No ads. No owners.', 'What you can do p7', 'Letters p12'],
    inside: ['What you can do p7', 'Who paid for this p9', 'Letters p12', 'Meetings near you p15'],
    defaults: { face: 'heavy', size: 70, ink: 'black', inkPoster: 'black-on-yellow' }
  },
  {
    id: 'noticeboard',
    name: 'The Port Ansell Noticeboard',
    masthead: '<span class="m-the">The Port Ansell</span> <span class="m-name">Noticeboard</span>',
    description: 'Community page. Run by a local, no editor.',
    issue: 'Free, take one',
    byline: 'By Robin, who runs this page',
    more: 'More over the page',
    factTitle: 'For your information',
    strip: ['Bin night is Wednesday', 'Lost cat, see p2', 'Mower for sale p3'],
    inside: ['Lost cat p2', 'Mower for sale p3', 'Bowls results p4', 'Who parked there p4'],
    defaults: { face: 'typed', size: 60, ink: 'black', inkPoster: 'white-on-black' }
  }
];
