// STORY: the beach party.
// Edit the words between the quote marks. Keep the quote marks and the commas.
// To use an apostrophe inside '...', put a backslash first, or wrap the text in "..." instead.

frontPage.addStory({
  title: 'Party at Skerry Beach',
  summary: 'About 900 teenagers, one beach, one Saturday night in January.',
  subject: 'the teenagers',              // completes: "Readers will see the teenagers as ___."
  date: 'Monday 19 January',             // printed on the front page

  facts: [
    'The invitation went to a group chat of 40 people. About 900 turned up, most of them aged 14 to 18.',
    'Police closed the beach at 11.20 pm with two dog units and a helicopter. Six people were arrested and one was charged.',
    'Paramedics treated 23 people, most of them for cut feet.',
    'A surf club window was smashed and a lifeguard tower was tipped over. The club puts the damage at $18,000.',
    'Two 16-year-olds from the party pulled a 52-year-old swimmer out of the surf at 9.40 pm.',
    'About 60 teenagers came back at 6 am on Sunday and filled 85 bags with rubbish.',
    "Port Ansell's only youth centre closed in June. Next week the council will vote on a 9 pm curfew for under-18s.",
    'The music came from a hired ice-cream van. It sank in the wet sand and was towed out at noon on Sunday.'
  ],

  // file:   the name of the picture inside this story's "photos" folder
  // needed: what the photo shows. Also read out by screen readers.
  photos: [
    { file: 'photo-01.jpg', needed: 'Wide shot from the headland at night. Hundreds of people on the beach, a bonfire, phone lights, the surf behind them.' },
    { file: 'photo-02.jpg', needed: 'Tight, from behind the officer. A teenage boy has one arm stretched out towards her face. Same moment as photo 3.' },
    { file: 'photo-03.jpg', needed: 'Side on, a few steps back. The boy is handing the officer her cap, which the wind has blown off. Both are smiling. Same moment as photo 2.' },
    { file: 'photo-04.jpg', needed: 'A teenager in silhouette in front of the bonfire, both arms in the air. Could be dancing, could be calling for help.' },
    { file: 'photo-05.jpg', needed: 'Ground-level detail. Broken bottles, a crushed cup and one rubber thong half buried in the sand.' },
    { file: 'photo-06.jpg', needed: 'The surf club in daylight, the next morning. One front window smashed, a lifeguard tower on its side.' },
    { file: 'photo-07.jpg', needed: 'Two soaked teenagers in jeans sitting on the sand wrapped in foil blankets. A paramedic crouches beside them.' },
    { file: 'photo-08.jpg', needed: 'Sunrise. A line of teenagers with garbage bags working along the tide line, seen from a distance.' },
    { file: 'photo-09.jpg', needed: 'The ice-cream van sunk to its axles in wet sand, speakers still strapped to the roof. A seagull on top.' },
    { file: 'photo-10.jpg', needed: 'The closed youth centre in town. Chain on the doors, weeds in the car park, a faded sign.' }
  ],

  quotes: [
    { name: 'Dana Kovacs', role: '17, sent the first invitation',
      text: "I asked forty people to come for a swim and some music. I didn't ask nine hundred, and I didn't ask anyone to break a window. When I saw all the headlights coming down the hill I felt sick, and then, honestly, I felt a bit famous." },
    { name: 'Inspector Ruth Allardyce', role: 'Port Ansell police',
      text: "Most of these young people did exactly what they were asked. A small number did not, and my officers had bottles thrown at them. I won't apologise for sending a helicopter when there are nine hundred people beside the ocean in the dark." },
    { name: 'Graham Pell', role: 'president, Skerry Beach Surf Club',
      text: "I've been patching up this club for thirty-one years, and on Saturday night I was ready to give it away. Then I came down on Sunday and there were kids picking up glass with their bare hands, and I didn't know what to say to them." },
    { name: 'Lorraine Tisdale', role: '71, lives across the road',
      text: "We locked the doors and turned off the lights. It sounded like the end of the world out there. One of them came up the path and knocked, and I thought, here we go, but he only wanted to borrow a phone charger." },
    { name: 'Martin Oyelaran', role: '52, the swimmer pulled from the surf',
      text: "I was gone. I had stopped fighting it. Two kids in jeans came through the white water and dragged me in, and by the time I could talk they were already walking back to the party." },
    { name: 'Councillor Neil Faraday', role: 'mayor of Port Ansell',
      text: "Nobody wants to stop young people having fun. But this was illegal, it was dangerous, and ratepayers will be paying for it for months. We closed the youth centre because hardly anyone was using it, and I stand by that." }
  ],

  headlines: [
    'Police close Skerry Beach after party draws 900',
    'Invited: 40. Arrived: 900',
    'Nowhere else to go',
    'They saved his life. Then came the dogs',
    'Feral tide',
    'Soft served: party van goes down with the beach'
  ]
});
