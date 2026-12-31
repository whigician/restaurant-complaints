import type { Lesson } from './types.ts';

/**
 * A2 Advanced, Unit 4 "Common Complaints", Lesson 2: Restaurant Complaints.
 *
 * Source: the Canva deck supplied with the brief, plus the two Wordwall sets it
 * embeds. The wording is the deck's own. Grammar slips in the neighbor dialogue
 * are corrected, because learners will copy what they read (see README, "Content").
 */
export const lesson: Lesson = {
  title: 'Restaurant Complaints',
  course: 'Boston English Center',
  level: 'A2 Advanced',
  unit: 'Unit 4, Common Complaints',
  lesson: 'Lesson 2',
  intro: 'Your pasta is cold. Learn how to say so politely, and how to get it fixed.',

  opener: {
    id: 'opener',
    voice: 'customer',
    text: 'Excuse me. Could I tell you something about my food?',
  },

  slides: [
    {
      id: 'cover',
      title: 'Restaurant Complaints',
      note: 'Start here',
      tone: 'ice',
      cue: {
        aim: 'Get students talking about bad restaurant experiences before they meet the new language.',
        steps: [
          'Watch the waiter bring the dish. Ask: “What is the problem? How does she feel?”',
          'Press the white bubble to hear them talk. Students guess what she says next.',
          'Ask: “When did you last have a problem in a restaurant?” Collect three or four problems on the board. Come back to them in the last slide.',
        ],
      },
    },
    {
      id: 'warm-up',
      title: 'Warm-up',
      note: 'Match the responses',
      tone: 'dusk',
      cue: {
        aim: 'Review neighbor complaints and notice that a good reply has two parts: sorry, then a promise.',
        steps: [
          'Do the first match together and read both lines aloud.',
          'Ask which words say sorry, and which words promise a change.',
          'In pairs, students read a complaint and answer it in a new way.',
        ],
      },
    },
    {
      id: 'watch',
      title: 'Watch the video',
      note: 'At the restaurant',
      tone: 'teal',
      cue: {
        aim: 'Listen for the main idea first. Reading comes second.',
        steps: [
          'Play once with the script hidden. Ask: “What is the problem? Is the customer polite?”',
          'Play again with the script open. Students follow the lines.',
          'Pairs read the conversation aloud, then swap roles.',
        ],
      },
    },
    {
      id: 'quiz',
      title: 'Do the quiz',
      note: 'Questions during the video',
      tone: 'basil',
      cue: {
        aim: 'Check detail. The video stops seven times, right after each answer is spoken.',
        steps: [
          'Let pairs agree on an answer before anyone touches the screen.',
          'After a wrong answer, choose “Watch that part again” and listen for the exact words.',
          'At the end, students retell the story in four sentences.',
        ],
      },
    },
    {
      id: 'vocabulary',
      title: 'New vocabulary',
      note: '10 words and phrases',
      tone: 'butter',
      cue: {
        aim: 'Connect each word to a sound and a picture before reading its meaning.',
        steps: [
          'Play each word twice. The class repeats, first loudly, then quietly.',
          'Point out the stress: underCOOKED, reMOVE, PAtience.',
          'Play “Listen and find” as a quick team race.',
        ],
      },
    },
    {
      id: 'language',
      title: 'New language',
      note: 'Apologize, accept, refuse',
      tone: 'apricot',
      cue: {
        aim: 'Practice tone as well as words. Polite and firm can go together.',
        steps: [
          'Play a line and ask how the speaker feels.',
          'Pairs: one student apologizes, the other accepts or refuses.',
          'Change the problem each round: cold soup, wrong order, long wait.',
        ],
      },
    },
    {
      id: 'practice',
      title: 'Practice',
      note: 'Put the words in order',
      tone: 'tomato',
      cue: {
        aim: 'Build accurate sentences, then use them in a role-play.',
        steps: [
          'Before students move a word, ask which word comes first and why.',
          'After each sentence, the class answers as the waiter.',
          'Finish with a full role-play: complaint, apology, solution, thank you.',
        ],
      },
    },
  ],

  matchSets: [
    {
      id: 'neighbors',
      tab: 'Five complaints',
      promptName: 'Tenant',
      replyName: 'Neighbor',
      next: 'Next complaint',
      done: 'The building is quiet. You matched all five.',
      pairs: [
        {
          id: 'music',
          prompt: {
            id: 'match-music-prompt',
            voice: 'tenant',
            text: 'Hi, excuse me. Your music is very loud at night. Could you please turn it down?',
          },
          reply: {
            id: 'match-music-reply',
            voice: 'neighbor',
            text: 'Sorry! I’m having a small party tonight, but I’ll lower the music.',
          },
        },
        {
          id: 'dog',
          alsoFits: ['smell'],
          prompt: {
            id: 'match-dog-prompt',
            voice: 'tenant',
            text: 'Your dog keeps barking very early in the morning. I can’t sleep well.',
          },
          reply: {
            id: 'match-dog-reply',
            voice: 'neighbor',
            text: 'I’m sorry about that. I’ll try to keep the dog inside at night.',
          },
        },
        {
          id: 'smell',
          prompt: {
            id: 'match-smell-prompt',
            voice: 'tenant',
            text: 'There is a bad smell coming from your apartment sometimes.',
          },
          reply: {
            id: 'match-smell-reply',
            voice: 'neighbor',
            text: 'Oh, I didn’t realize that. I’ll check the problem.',
          },
        },
        {
          id: 'garage',
          prompt: {
            id: 'match-garage-prompt',
            voice: 'tenant',
            text: 'Could you please stop parking in front of my garage?',
          },
          reply: {
            id: 'match-garage-reply',
            voice: 'neighbor',
            text: 'I’m really sorry. I’ll park somewhere else from now on.',
          },
        },
        {
          id: 'laundry',
          alsoFits: ['smell'],
          prompt: {
            id: 'match-laundry-prompt',
            voice: 'tenant',
            text: 'The washing machine is very loud every evening. Can you do the laundry earlier?',
          },
          reply: {
            id: 'match-laundry-reply',
            voice: 'neighbor',
            text: 'Of course. That is a good idea. I will try to finish before 8 p.m.',
          },
        },
      ],
    },
    {
      id: 'noise',
      tab: 'One long talk',
      promptName: 'Wilson, the tenant',
      replyName: 'Simge, the neighbor',
      next: 'Next part of the talk',
      done: 'The washing machine is off. Wilson can sleep.',
      pairs: [
        {
          id: 'hello',
          prompt: {
            id: 'noise-hello-prompt',
            voice: 'wilson',
            text: 'Hi, I’m Wilson. I live next door to you. I’m your neighbor. How are you?',
          },
          reply: {
            id: 'noise-hello-reply',
            voice: 'simge',
            text: 'Hi Wilson. I’m Simge. I’m OK, thank you, how about you?',
            say: 'Hi Wilson. I’m Simgheh. I’m OK, thank you, how about you?',
          },
        },
        {
          id: 'topic',
          alsoFits: ['when'],
          prompt: {
            id: 'noise-topic-prompt',
            voice: 'wilson',
            text: 'Thank you, I’m fine. I just want to speak with you about excessive noise. I’m not sure if the noise is coming from your flat.',
          },
          reply: {
            id: 'noise-topic-reply',
            voice: 'simge',
            text: 'Oh really? Can you describe the noise that you can hear?',
          },
        },
        {
          id: 'when',
          prompt: {
            id: 'noise-when-prompt',
            voice: 'wilson',
            text: 'Every evening at around 10 o’clock, I hear the sound of a washing machine.',
          },
          reply: {
            id: 'noise-when-reply',
            voice: 'simge',
            text: 'I’m so sorry. That is from my flat. I need to repair the washing machine, but I haven’t had time because I have been working so hard.',
          },
        },
        {
          id: 'morning',
          alsoFits: ['timer'],
          prompt: {
            id: 'noise-morning-prompt',
            voice: 'wilson',
            text: 'Can you use the washing machine in the morning until it is repaired?',
          },
          reply: {
            id: 'noise-morning-reply',
            voice: 'simge',
            text: 'Sorry, Wilson, I can’t because I work in the mornings. But don’t worry. I am going to repair the washing machine this weekend.',
          },
        },
        {
          id: 'timer',
          alsoFits: ['when', 'morning'],
          prompt: {
            id: 'noise-timer-prompt',
            voice: 'wilson',
            text: 'May I suggest something? Can you adjust the timer of the washing machine to start in the morning?',
          },
          reply: {
            id: 'noise-timer-reply',
            voice: 'simge',
            text: 'Yes, of course. That is a good idea. I didn’t think of it. I am going to try to adjust the timer. Thank you for your suggestion.',
          },
        },
        {
          id: 'goodbye',
          alsoFits: ['timer'],
          prompt: {
            id: 'noise-goodbye-prompt',
            voice: 'wilson',
            text: 'Thank you very much for listening to me. Have a great night.',
          },
          reply: {
            id: 'noise-goodbye-reply',
            voice: 'simge',
            text: 'You too.',
          },
        },
      ],
    },
  ],

  video: {
    youtubeId: 'xrjELw1ZKe8',
    title: 'Complaining at a Restaurant',
    channel: 'Speak English with Lingbird',
    // The first 8 seconds are the channel's intro; after 1:03 comes its outro.
    start: 8,
    end: 63,
    audio: 'dialogue',
    // Timings follow the video's own captions. The second line inside a caption
    // is placed by its share of the text.
    lines: [
      { id: 'line-01', voice: 'customer', at: 1, text: 'Excuse me. Could I tell you something about my food?' },
      { id: 'line-02', voice: 'waiter', at: 4.1, text: 'Of course. What’s the problem?' },
      {
        id: 'line-03',
        voice: 'customer',
        at: 6,
        text: 'My chicken pasta is cold and the chicken looks a little undercooked.',
      },
      {
        id: 'line-04',
        voice: 'waiter',
        at: 11,
        text: 'I’m very sorry about that. That shouldn’t happen. Let me take it back to the kitchen.',
      },
      { id: 'line-05', voice: 'customer', at: 16.2, text: 'Thank you.' },
      {
        id: 'line-06',
        voice: 'waiter',
        at: 17,
        text: 'Would you like the same dish again or something different?',
      },
      {
        id: 'line-07',
        voice: 'customer',
        at: 20.4,
        text: 'The same dish is fine, but please make sure it’s cooked well.',
      },
      {
        id: 'line-08',
        voice: 'waiter',
        at: 24,
        text: 'No problem. I’ll tell the chef. Thank you for your patience.',
      },
      { id: 'line-09', voice: 'customer', at: 27.8, text: 'Thanks for helping.' },
      {
        id: 'line-10',
        voice: 'waiter',
        at: 29,
        text: 'While you wait, can I offer you a free drink? Maybe a soft drink or some water?',
      },
      { id: 'line-11', voice: 'customer', at: 34, text: 'A glass of water would be great. Thank you.' },
      { id: 'line-12', voice: 'waiter', at: 36.7, text: 'Of course. I’ll bring that right away.' },
      {
        id: 'line-13',
        voice: 'waiter',
        at: 39,
        text: 'Here is your new chicken pasta. Could you check if it’s okay now?',
      },
      { id: 'line-14', voice: 'customer', at: 42.9, text: 'Yes, it’s hot and tastes good now.' },
      { id: 'line-15', voice: 'waiter', at: 45, text: 'Wonderful. We also removed it from your bill.' },
      { id: 'line-16', voice: 'customer', at: 48.1, text: 'Oh, thank you very much.' },
      { id: 'line-17', voice: 'waiter', at: 50, text: 'You’re welcome. Enjoy the rest of your meal.' },
    ],
    // The deck's seven questions, asked in the order the answers are spoken.
    questions: [
      {
        id: 'q-cold',
        kind: 'choice',
        at: 11,
        replayFrom: 6,
        prompt: 'What was wrong with the pasta?',
        options: ['It was too spicy', 'It was cold', 'It was expensive'],
        answer: 1,
        hint: 'Listen for one word about temperature.',
        explain: 'She says, “My chicken pasta is cold.”',
        short: 'cold',
      },
      {
        id: 'q-cold-gap',
        kind: 'blank',
        at: 17,
        replayFrom: 6,
        prompt: 'Complete the sentence',
        before: 'The chicken pasta was',
        after: '.',
        accept: ['cold'],
        hint: 'It is the opposite of “hot”. It has four letters.',
        explain: 'The pasta was cold, so the waiter took it back to the kitchen.',
        short: 'cold',
      },
      {
        id: 'q-same-dish',
        kind: 'truth',
        at: 24,
        replayFrom: 17,
        prompt: 'The customer asked for a different dish.',
        answer: false,
        hint: 'Listen to what she says after “The same dish…”.',
        explain: 'She says, “The same dish is fine.”',
        short: 'false',
      },
      {
        id: 'q-offer',
        kind: 'choice',
        at: 34,
        replayFrom: 29,
        prompt: 'What did the waiter offer the customer?',
        options: ['A dessert', 'A free drink', 'Another table'],
        answer: 1,
        hint: 'He says it while she is waiting.',
        explain: 'He says, “Can I offer you a free drink?”',
        short: 'a free drink',
      },
      {
        id: 'q-drink-gap',
        kind: 'blank',
        at: 39,
        replayFrom: 29,
        prompt: 'Complete the sentence',
        before: 'The waiter offered a free',
        after: '.',
        accept: ['drink'],
        hint: 'Water and juice are both a kind of…',
        explain: 'The customer chose a glass of water.',
        short: 'drink',
      },
      {
        id: 'q-end',
        kind: 'choice',
        at: 50,
        replayFrom: 45,
        prompt: 'What happened at the end?',
        options: ['The customer left angry', 'The food stayed cold', 'The restaurant removed the dish from the bill'],
        answer: 2,
        hint: 'Listen for the word “bill”.',
        explain: 'He says, “We also removed it from your bill.”',
        short: 'no charge',
      },
      {
        id: 'q-solved',
        kind: 'truth',
        at: 55,
        replayFrom: 45,
        prompt: 'The waiter listened politely and solved the problem.',
        answer: true,
        hint: 'Is the customer happy at the end?',
        explain: 'He apologized, brought a hot dish, and did not charge for it.',
        short: 'true',
      },
    ],
  },

  vocabulary: [
    { id: 'word-undercooked', voice: 'teacher', text: 'undercooked', meaning: 'not cooked enough' },
    { id: 'word-dish', voice: 'teacher', text: 'dish', meaning: 'a type of prepared food' },
    { id: 'word-kitchen', voice: 'teacher', text: 'kitchen', meaning: 'the place where food is cooked' },
    { id: 'word-chef', voice: 'teacher', text: 'chef', meaning: 'the main cook in a restaurant' },
    { id: 'word-patience', voice: 'teacher', text: 'patience', meaning: 'waiting calmly' },
    { id: 'word-offer', voice: 'teacher', text: 'offer', meaning: 'to give something' },
    { id: 'word-free-drink', voice: 'teacher', text: 'free drink', meaning: 'a drink with no cost' },
    { id: 'word-bill', voice: 'teacher', text: 'bill', meaning: 'the paper showing the total cost' },
    {
      id: 'word-remove',
      voice: 'teacher',
      text: 'remove from the bill',
      meaning: 'not charge money for something',
    },
    { id: 'word-make-sure', voice: 'teacher', text: 'make sure', meaning: 'check carefully' },
  ],

  phraseGroups: [
    {
      id: 'apologizing',
      title: 'Apologizing',
      note: 'The staff apologizes for the problem.',
      mood: 'sorry',
      speaker: 'waiter',
      lead: { id: 'say-sorry-0', voice: 'waiter', text: 'I’m very sorry about that.' },
      phrases: [
        { id: 'say-sorry-1', voice: 'waiter', text: 'I’m very sorry for the inconvenience.' },
        { id: 'say-sorry-2', voice: 'waiter', text: 'I apologize for the mistake.' },
        { id: 'say-sorry-3', voice: 'waiter', text: 'That’s our fault.' },
        { id: 'say-sorry-4', voice: 'waiter', text: 'I’m sorry we didn’t meet your expectations.' },
        { id: 'say-sorry-5', voice: 'waiter', text: 'Please accept our apologies.' },
      ],
    },
    {
      id: 'accepting',
      title: 'Accepting an apology',
      note: 'The customer accepts the apology.',
      mood: 'happy',
      speaker: 'customer',
      lead: { id: 'say-accept-0', voice: 'customer', text: 'That’s okay, thank you.' },
      phrases: [
        { id: 'say-accept-1', voice: 'customer', text: 'That’s okay.' },
        { id: 'say-accept-2', voice: 'customer', text: 'Thank you.' },
        { id: 'say-accept-3', voice: 'customer', text: 'I appreciate your apology.' },
        { id: 'say-accept-4', voice: 'customer', text: 'It’s alright.' },
        { id: 'say-accept-5', voice: 'customer', text: 'No worries.' },
      ],
    },
    {
      id: 'refusing',
      title: 'Refusing an apology',
      note: 'The customer is not satisfied and does not accept yet.',
      mood: 'upset',
      speaker: 'customer',
      lead: { id: 'say-refuse-0', voice: 'customer', text: 'I’m still not satisfied with this.' },
      phrases: [
        { id: 'say-refuse-1', voice: 'customer', text: 'I’m still not happy with this.' },
        { id: 'say-refuse-2', voice: 'customer', text: 'That’s not acceptable.' },
        { id: 'say-refuse-3', voice: 'customer', text: 'I don’t think that’s enough.' },
        { id: 'say-refuse-4', voice: 'customer', text: 'I would like a better solution.' },
        { id: 'say-refuse-5', voice: 'customer', text: 'I’m disappointed.' },
      ],
    },
  ],

  orderSets: [
    {
      id: 'kitchen',
      tab: 'Seven complaints',
      done: 'All seven orders are up. Well done.',
      sentences: [
        { id: 'order-01', voice: 'customer', text: 'This dish is too spicy.' },
        { id: 'order-02', voice: 'customer', text: 'There’s a mistake with my order.' },
        { id: 'order-03', voice: 'customer', text: 'The chicken sandwich is too spicy.' },
        { id: 'order-04', voice: 'customer', text: 'The food is completely cold.' },
        { id: 'order-05', voice: 'customer', text: 'The steak is overcooked.' },
        { id: 'order-06', voice: 'customer', text: 'The steak is undercooked.' },
        { id: 'order-07', voice: 'customer', text: 'This is the wrong order.' },
      ],
    },
    {
      id: 'dining-room',
      tab: 'Nine more',
      done: 'The rail is clear. Every sentence is in order.',
      sentences: [
        { id: 'order-08', voice: 'customer', text: 'This dish is overly spicy.' },
        { id: 'order-09', voice: 'customer', text: 'I prefer my steak medium.' },
        { id: 'order-10', voice: 'customer', text: 'This salad has too much dressing.' },
        { id: 'order-11', voice: 'customer', text: 'Look, the steak is overcooked.' },
        { id: 'order-12', voice: 'customer', text: 'There’s hair in my soup!' },
        { id: 'order-13', voice: 'customer', text: 'I want to complain because my order is wrong.' },
        { id: 'order-14', voice: 'customer', text: 'My dad always asks for his steak well-done.' },
        { id: 'order-15', voice: 'customer', text: 'How much will you charge for the meal?' },
        { id: 'order-16', voice: 'customer', text: 'Send it back and bring me a better dish.' },
      ],
    },
  ],
};
