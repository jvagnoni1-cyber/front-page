// STORY: the shark.
// Edit the words between the quote marks. Keep the quote marks and the commas.
// To use an apostrophe inside '...', put a backslash first, or wrap the text in "..." instead.

frontPage.addStory({
  title: 'Shark bite at Cutter Beach',
  summary: 'A surfer, a great white and a government cull.',
  subject: 'the shark',   // completes: "Readers will see the shark as ___."
  date: 'Friday 10 April',   // printed on the front page

  facts: [
    'A shark bit surfer Nell Harcourt, 29, on the leg at Cutter Beach at 6.50 am on Thursday. She needed 47 stitches and is in a stable condition.',
    'It was a great white about 3.4 metres long and not yet fully grown. It bit once, let go and swam away.',
    'Researchers tagged the shark two years ago and named it Gerald. It has swum past Cutter Beach at least 26 times since then.',
    'It is the first bite at Cutter Beach in 41 years. Across the state there have been nine in the past two years, and three people have died.',
    'Nine days earlier, the council buried a dead whale in the dunes 300 metres from where Harcourt was bitten.',
    'Great whites are a protected species. The state government has now approved a cull of up to 20 large sharks along this coast.',
    'The last cull, twelve years ago, killed 68 sharks. There were no bites on that coast for the next three summers. The hooks also killed 21 dolphins and turtles.',
    'A drone filmed the shark near the beach again at 4 pm on Thursday. The beach will stay closed until Tuesday.'
  ],

  // file:   the name of the picture inside this story's "photos" folder
  // needed: what the photo should show. Also read out by screen readers.
  photos: [
    { file: 'photo-01.jpg', needed: 'Wide shot from the cliff. A dozen surfers waiting for a wave, and a long dark shape in the water to one side.' },
    { file: 'photo-02.jpg', needed: 'Telephoto from the beach. A fin right behind a surfer on her board. The lens makes them look almost touching. Same moment as photo 3.' },
    { file: 'photo-03.jpg', needed: 'The view from a drone overhead. The surfer and the shark are a long way apart, and the shark is heading out to sea. Same moment as photo 2.' },
    { file: 'photo-04.jpg', needed: "Close-up under water. The shark's head side on, one black eye, the mouth slightly open." },
    { file: 'photo-05.jpg', needed: 'Detail. A surfboard standing in the sand with a half-circle bitten out of it.' },
    { file: 'photo-06.jpg', needed: 'Nell Harcourt in a hospital bed, leg bandaged from knee to ankle, giving a small wave.' },
    { file: 'photo-07.jpg', needed: 'The empty beach. A sign says it is closed. At the foot of the sign are flowers and a surfboard, left for a surfer who was killed last year.' },
    { file: 'photo-08.jpg', needed: 'A fishing boat at dawn. A man in waterproofs is putting bait on a very large hook.' },
    { file: 'photo-09.jpg', needed: "A researcher leaning over the side of a boat, one hand resting on the shark's back, attaching a tag." },
    { file: 'photo-10.jpg', needed: 'A small child on the sand hugging an inflatable shark that is bigger than she is.' }
  ],

  quotes: [
    { name: 'Nell Harcourt', role: '29, the surfer',
      text: "It was like being hit by a car. I looked down and there was this huge grey head, and then it just let go. I'm not angry at it. I was in its kitchen. But I close my eyes and it's there, and I don't know if I'll go back in." },
    { name: 'Dr Imogen Tran', role: 'marine biologist who tagged the shark',
      text: "Gerald has swum past thousands of people and never touched one of them. I'm so sorry for Nell. But three quiet summers after a cull doesn't prove anything, because most summers are quiet. We'd be wiping out an animal the ocean needs so that we can feel as if we did something." },
    { name: 'Colin Straker', role: 'state fisheries minister',
      text: "I love the ocean as much as anyone. But three people are dead in two years, and this animal came back the same afternoon. If I have to choose between a shark and somebody's child, that's not a hard choice. I won't be explaining to a fourth family why we did nothing." },
    { name: 'Sam Whitlock', role: '17, paddled her to shore',
      text: "The water went red and I thought she was gone. It was still there, right underneath us, not doing anything, just looking. It was the most beautiful thing I've ever seen and I never want to see it again." },
    { name: 'Bev Antonelli', role: 'owns the beach cafe',
      text: "First week of the holidays and I've got forty muffins and nobody to eat them. People keep ringing to ask if it's safe to sit outside. It's a shark. It isn't coming in for a flat white." },
    { name: 'Anita Rowe', role: 'her son was killed by a shark last year',
      text: "People tell me it's the shark's ocean. My son was nineteen and he was fifty metres from the sand. I don't hate them, and he wouldn't have wanted this. But there have been two inquiries into protecting sharks, and nobody has held one into protecting him." }
  ],

  headlines: [
    'Surfer stable after shark bite at Cutter Beach',
    'Government approves cull after shark bite',
    'How many more?',
    'Whale buried, shark blamed',
    'Twenty sharks to die for one bite',
    'Gerald, how could you?'
  ]
});
