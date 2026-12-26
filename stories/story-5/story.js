// STORY: the tent camp.
// Edit the words between the quote marks. Keep the quote marks and the commas.
// To use an apostrophe inside '...', put a backslash first, or wrap the text in "..." instead.

frontPage.addStory({
  title: 'The camp in Corrigan Park',
  summary: '35 people, a public park and a deadline.',
  subject: 'the people in the tents',   // completes: "Readers will see the people in the tents as ___."
  date: 'Thursday 12 November',   // printed on the front page

  facts: [
    'About 35 people are living in tents in Corrigan Park. The youngest is 5, the oldest is 74 and eleven of them have jobs.',
    'The council has told them to leave by 5 pm on Friday. The Port Ansell Garden Festival opens in the park on Saturday. Its theme is "Home".',
    'The camp began in April with two tents, after a boarding house in Quay Street was sold. The building is now a hotel.',
    'Rent for a two-bedroom flat in Port Ansell has gone up by $190 a week in two years. There are 2,300 households waiting for public housing.',
    'The council has had 214 complaints about noise and rubbish. Police have been called 17 times and two people have been charged with theft.',
    'The council has locked the park toilets at night since June. In July, a man aged 61 died in his tent.',
    'The council offered everyone two weeks in a motel. Nine people said yes.',
    'The camp has a cooking roster, a cleaning roster and a library of about 300 books. It serves a free breakfast on Sundays.'
  ],

  // file:   the name of the picture inside this story's "photos" folder
  // needed: what the photo shows. Also read out by screen readers.
  photos: [
    { file: 'photo-01.jpg', needed: 'Wide shot of the park. A cluster of tents under big old trees, apartment towers behind them.' },
    { file: 'photo-02.jpg', needed: "From inside a tent, looking out. A council ranger's dark shape fills the doorway, holding a sheet of paper. Same moment as photo 3." },
    { file: 'photo-03.jpg', needed: "From outside. The ranger is crouching on the grass with a mug of tea, talking to the woman in the tent. The notice is in the ranger's other hand. Same moment as photo 2." },
    { file: 'photo-04.jpg', needed: 'Close-up of a man in his seventies with a white beard. He could be laughing or wincing.' },
    { file: 'photo-05.jpg', needed: 'Detail. An overflowing park bin, a broken chair and an empty bottle beside the path.' },
    { file: 'photo-06.jpg', needed: 'A girl of about five doing a drawing at a folding table, by the light of a camping lantern.' },
    { file: 'photo-07.jpg', needed: 'The camp library. Shelves of books under a tarpaulin, with a handwritten sign.' },
    { file: 'photo-08.jpg', needed: 'Night. A police car parked between the tents, its lights on, two officers with torches.' },
    { file: 'photo-09.jpg', needed: 'Festival workers putting up a giant sign made of flowers that says HOME. The tents are right behind it.' },
    { file: 'photo-10.jpg', needed: 'Dawn. A man in a high-visibility shirt stepping out of his tent with a lunch box, on his way to work.' }
  ],

  quotes: [
    { name: 'Maureen Tully', role: '68, lives in the camp',
      text: "I paid rent for forty-six years and I was never late once. People walk past and look at the ground. I don't want a motel for two weeks, I want an address. In the meantime I run the library, and yes, I do charge for late returns." },
    { name: 'Aaron Vella', role: '34, lives in the camp, works nights in a warehouse',
      text: "I stack shelves with things for other people's houses. Then I come back here and try to sleep while somebody mows around me. I'm not brave and I'm not a victim. I'm just tired, and I've got a shift at ten." },
    { name: 'Philippa Crane', role: 'lives opposite the park',
      text: "I feel for them, I really do. But I've had a man asleep in my driveway and my bike's been stolen, and I don't let my daughter cut through there any more. You're not allowed to say that without people thinking you're a monster." },
    { name: 'Councillor Neil Faraday', role: 'mayor of Port Ansell',
      text: "This is a park, not a campground. We've offered beds and most of them have been turned down. The festival brings forty thousand visitors to this city, and I make no apology for wanting it to look its best." },
    { name: 'Jo Kasprzak', role: 'council ranger',
      text: "My job is to hand out the notices. I've done it every day this week and every day somebody's made me a cup of tea. I know all their names. On Friday I'll have to come back with a truck." },
    { name: 'Hugh Lindqvist', role: 'director, Port Ansell Garden Festival',
      text: "We chose the theme eighteen months ago. We could hardly have known. There's a very moving display of birdhouses. I've been asked whether anyone could sleep in the giant teapot, and the answer from our insurer is no." }
  ],

  headlines: [
    'Council orders Corrigan Park camp to leave by Friday',
    'Eleven have jobs. None has a home',
    'Home, until Friday',
    'Carry on camping',
    'Give us our park back',
    'Tent city terror'
  ]
});
