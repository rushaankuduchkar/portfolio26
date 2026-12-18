/* ------------------------------------------------------------------
   CONTENT. Every world on the site is described here.
   Change words, colours, images or order without touching the motion code.

   color  the world's accent: used for accents and the cursor label
   paper  background of its case study      ink  text colour on that paper
   ------------------------------------------------------------------ */
window.WORLDS = [
  {
    id: 'cutting-threshold', title: 'The Cutting Threshold', kind: 'Immersive installation', cat: 'New Media',
    thumb: 'assets/thumbs/cutting-threshold.jpg', alt: 'Visitor standing inside a room of projected gold filaments',
    color: '#f2a32c', paper: '#0d0904', ink: '#f7efe0',
    line: 'I translated a three-minute chai pause into an interactive room of light, movement, and spatial sound.',
    intro: ['Step out of', 'the rush.'], hint: 'Rush around the room, then slow down',
    tags: ['TouchDesigner', 'Pure Data', 'OSC', 'Spatial Audio'],
    body: [
      'I turned the urban ritual of a three-minute "cutting" chai into a spatial invitation to pause. I respond to constant momentum, directed-attention fatigue and sensory overload by making rest part of the room experience.',
      'I interviewed an agency owner, a corporate employee, a tea stall owner and a design student about the pace of daily work and the need for a moment away from it. My research brings together attention restoration, third spaces, ideas from neuroscience and psychoacoustics.',
      'I use an overhead depth camera to track walking velocity. TouchDesigner maps that movement to visual noise, speed-streaks and a crossfade from chaotic imagery to calmer forms such as ripples, forest light, embers or open sky. The floor adds gentle tactile vibration as visitors slow down.',
      'I send velocity as OSC data to a Pure Data audio patch, which shapes an eight-channel spatial mix and routes a 25Hz sine wave to floor transducers. I encourage visitors to wander at their own pace rather than requiring them to stand still.'
    ],
    video: { id: 'QlAwr3XHL70', poster: 'assets/thumbs/cutting-threshold.jpg' },
    images: [
      { src: 'assets/cutting-threshold/room.png', alt: 'The room experience shown in chaotic and calm visual states', caption: 'The room experience. Projected visuals shift from chaotic to calm.' },
      { src: 'assets/cutting-threshold/flow.png', alt: 'Experience flow from walking and depth-camera tracking to visuals and spatial audio', caption: 'Experience flow. Walking velocity connects the sensing layer, TouchDesigner projections and Pure Data audio.' },
      { src: 'assets/cutting-threshold/research.png', alt: 'Research into environmental psychology, neuroscience, urban sociology and psychoacoustics', caption: 'Research. Ideas from attention restoration, third spaces, neuroscience and psychoacoustics inform the concept.' },
      { src: 'assets/cutting-threshold/interview.png', alt: 'Interview research with an agency owner, a corporate employee, a tea stall owner and a design student', caption: 'Interviews. Four perspectives on daily pace, fatigue and taking a break.' },
      { src: 'assets/cutting-threshold/touchdesigner-study.jpg', alt: 'TouchDesigner visual exploration for The Cutting Threshold', caption: 'Visual development. An exploration made in TouchDesigner.' },
      { src: 'assets/cutting-threshold/room-experience.jpg', alt: 'Projected room experience for The Cutting Threshold', caption: 'Room visualization. A visitor surrounded by the projected environment.' }
    ]
  },
  {
    id: 'resonant-habitat', title: 'Resonant Habitat', kind: 'Calm technology', cat: 'New Media',
    thumb: 'assets/thumbs/resonant-habitat.jpg', alt: 'Resonant Habitat cylindrical sensing node',
    color: '#58b4d6', paper: '#0a0d10', ink: '#eaf1f4',
    line: 'I imagined a calm home that responds without a screen.',
    intro: ['A quieter', 'kind of home.'], hint: 'Switch the room between its two moods',
    tags: ['Calm Technology', 'Passive Sensing', 'Smart Living'],
    body: [
      'I designed Resonant Habitat as a calm-technology concept built around a discreet sensing node. It reads environmental and physiological cues, then adjusts the room without screens, buttons, or stored recordings.',
      'I combined wave radar for micro-motion and respiration, an IR sensor for facial heat changes, and a decibel monitor for room sound into one passive sensing matrix. These inputs inform responsive lighting, climate, and ambient audio.',
      'I translated the research into two room responses. Agitated Mode pairs an 18°C directional draft with a 2200K amber floor glow and 62Hz audio. Burnout Mode uses a 22°C ambient breeze, a 2700K golden wash, and an 88Hz harmonic drone.'
    ],
    stats: [
      [73, 'report sensory overload during uninterrupted daily activity'],
      [81, 'identify nature sounds or silence as acoustic relief'],
      [68, 'want harsh lighting to soften into a warm ambient glow']
    ],
    note: 'Research snapshot. The slide credits Google Forms surveys, interviews, and desk research.',
    images: [
      { src: 'assets/resonant-habitat/product%20viewer.png', alt: 'Three product views of the Resonant Habitat sensing node', caption: 'Product viewer. Three views of the discreet sensing node.' },
      { src: 'assets/resonant-habitat/sensor-node.jpg', alt: 'Resonant Habitat cylindrical sensor node', caption: 'Sensor node. A product view of the circular, zero-interface device.' },
      { src: 'assets/resonant-habitat/sensor-node-detail.jpg', alt: 'Close-up detail of the Resonant Habitat sensor node', caption: 'Product detail. A closer view of the node’s sensing and output surfaces.' },
      { src: 'assets/resonant-habitat/input.png', alt: 'Passive sensing matrix with wave radar, IR sensor, and decibel monitor', caption: 'Inputs. Wave radar tracks micro-motion and respiration, an IR sensor detects facial heat changes, and a decibel monitor measures room sound.' },
      { src: 'assets/resonant-habitat/output.png', alt: 'Environmental outputs for the Resonant Habitat concept', caption: 'Outputs. Sensed cues inform changes to lighting, climate, and ambient audio.' },
      { src: 'assets/resonant-habitat/user%20data.png', alt: 'User research insights on sensory overload, acoustic relief, and visual shifts', caption: 'Research snapshot. 73% sensory overload, 81% acoustic relief, and 68% visual shift.' },
      { src: 'assets/resonant-habitat/usecase1.png', alt: 'Agitated Mode Resonant Habitat use case', caption: 'Use case 01. Agitated Mode: a directional 18°C draft, 2200K amber floor glow, and 62Hz audio.' },
      { src: 'assets/resonant-habitat/usecase2.png', alt: 'Burnout Mode Resonant Habitat use case', caption: 'Use case 02. Burnout Mode: a 22°C ambient breeze, 2700K golden wash, and 88Hz harmonic drone.' }
    ]
  },
  {
    id: 'stillness-sound', title: 'Stillness in Sound', kind: 'Sound & stillness', cat: 'New Media',
    thumb: 'assets/thumbs/stillness-sound.jpg', alt: 'Orange and gold mandala artwork from Stillness in Sound',
    color: '#ff7a2e', paper: '#0c0603', ink: '#fff1e2',
    line: 'I designed an installation where slowing down lets sound and visuals come into focus.',
    intro: ['Find more in', 'stillness.'], hint: 'Hold still and the mandala opens',
    tags: ['Interaction Design', 'Projection Mapping', 'Blender', 'TouchDesigner'],
    body: [
      'I designed Stillness in Sound as an interactive installation centered on Shantinath, the sixteenth Tirthankara of Jainism, and the ideas of peace and tranquillity associated with the figure.',
      'A circular sensor field surrounds the sculpture. Movement subtly resets or softens the experience; when a visitor remains still, layered sound and visuals gradually intensify. A projected stone path leads toward a final circle that invites visitors to stand still and listen.',
      'I explored evolving mandala prototypes in Blender and developed the visuals in TouchDesigner, with 3D mapping proposed around the sculpture. My concept also includes softly appearing Sanskrit and Gujarati inscriptions, ambient tanpura, wind chimes, low chants and temple bells.'
    ],
    images: [
      { src: 'assets/stillness-in-sound/about.png', alt: 'About Shantinath, the sixteenth Tirthankara of Jainism, with a photograph of the sculpture', caption: 'About Shantinath. The project draws on the ideas of peace and tranquillity associated with the sixteenth Tirthankara.' },
      { src: 'assets/stillness-in-sound/elements.png', alt: 'Blender prototypes of evolving mandalas for projection around the sculpture', caption: 'Elements. Evolving mandala prototypes developed in Blender for the proposed mapped experience.' },
      { src: 'assets/stillness-in-sound/output.png', alt: 'TouchDesigner output showing an orange mandala', caption: 'Visual output. A mandala exploration in TouchDesigner.' },
      { src: 'assets/stillness-in-sound/installation-view.jpg', alt: 'TouchDesigner network used to develop the rotating mandala', caption: 'Process. The TouchDesigner network behind the mandala study.' }
    ]
  },
  {
    id: 'leopard-gummalpur', title: 'The Leopard of Gummalpur', kind: 'Physical interaction', cat: 'New Media',
    thumb: 'assets/thumbs/leopard-gummalpur.jpg', alt: 'White interwoven motif on black for The Leopard of Gummalpur',
    color: '#d8e07a', paper: '#050705', ink: '#eef0df',
    line: 'I reveal a projected story through a custom flashlight.',
    intro: ['A story found', 'in the dark.'], hint: 'Sweep the torch. Something is watching',
    tags: ['Unity', 'Arduino', 'Physical Interaction', 'Projection'],
    body: [
      'Inspired by Kenneth Anderson’s account of the Gummalpur leopard, I turned the story into a shared immersive experience without a headset.',
      'Visitors approach a dark projected environment and use a custom flashlight to reveal details. The experience moves through five stages—approach, first contact, tension, exploration, and exit—using movement and the responsive beam to build suspense and guide discovery.',
      'I built the environment in Unity. My flashlight controller combines an Arduino Uno, HW-505 tilt sensor, green LED, buzzer, and push button. Playtesting helped me shape the interaction and its projection in the installation space.'
    ],
    images: [
      { src: 'assets/leopard-of-gummalpur/components.png', alt: 'Arduino flashlight components including a tilt sensor, green LED, Arduino Uno, buzzer, and push button', caption: 'Flashlight controller. HW-505 tilt sensor, green LED, Arduino Uno, buzzer, and push button.' },
      { src: 'assets/leopard-of-gummalpur/process%202.png', alt: 'Playtesting the projected environment with the flashlight controller', caption: 'Playtesting. Testing the projected experience and flashlight interaction in context.' },
      { src: 'assets/leopard-of-gummalpur/process.png', alt: 'Unity environment and prototype flashlight controller during development', caption: 'Development. Building the Unity environment and assembling the Arduino flashlight controller.' },
      { src: 'assets/leopard-of-gummalpur/userflow.png', alt: 'Five-stage user flow from approach through exit', caption: 'Experience flow. Approach, first contact, tension, exploration, and exit.' },
      { src: 'assets/leopard-of-gummalpur/anderson-and-nipper.jpg', alt: 'Kenneth Anderson with his dog Nipper', caption: 'Story context. Kenneth Anderson, whose account inspired the project, with Nipper.', small: true }
    ]
  },
  {
    id: 'groovebox', title: 'Cassette Groovebox', kind: 'Playful instrument', cat: 'New Media',
    thumb: 'assets/thumbs/groovebox.jpg', alt: 'Cassette Groovebox, a black cassette with a striped orange, blue, yellow and red label',
    color: '#76b7bd', paper: '#161616', ink: '#f1ebdf',
    line: 'I made a browser instrument for layering melodies, chords, and percussion.',
    intro: ['Press play.', 'Make a little noise.'], hint: 'Tap the pads, hold the spools, or press the red button',
    tags: ['New Media', 'p5.js', 'Audio Interaction'],
    body: [
      'I built Cassette Groovebox as a playful browser instrument with p5.js and the Web Audio API. Its cassette deck brings together melodic notes, chords, percussion, and sound effects in one interactive sketch.',
      'Click the deck to enable audio, then explore the sound controls with your mouse and keyboard.'
    ],
    images: [],
    link: ['assets/groovebox/index.html', 'Launch the Groovebox']
  },
  {
    id: 'radhe-shyam-bakery', title: 'Radhe Shyam Bakery', kind: 'Packaging', cat: 'Communication',
    thumb: 'assets/thumbs/radhe-shyam-bakery.jpg', alt: 'Radhe Shyam Bakery logo in white on black',
    color: '#e3a857', paper: '#15152b', ink: '#fff6e4',
    line: 'I designed packaging for handmade Farali biscuits and a familiar local favourite.',
    tin: {                                               // shown as the folding 3D tin (tin.js), nothing else
      note: ['festive', 'cookie options', 'with clean and', 'minimal package', 'options'],
      options: [['option one', '#15152b'], ['option two', '#a78864']]
    },
    images: [
      { src: 'assets/thumbs/radhe-option-1.jpg', alt: 'Option one: navy Farali Biscuits tin with a grid of nine biscuits, its back panel and side wrap', caption: 'Option one' },
      { src: 'assets/thumbs/radhe-option-2.jpg', alt: 'Option two: tan Farali Biscuits tin with a dark brown mandala and three biscuits, its back panel and side wrap', caption: 'Option two' }
    ]
  },
  {
    id: 'savy-greentech', title: 'Savy Greentech', kind: 'Visual identity', cat: 'Communication',
    thumb: 'assets/thumbs/savy-greentech.jpg', alt: 'Savy Greentech identity mark',
    color: '#b4dc0a', paper: '#070a06', ink: '#f3f7e6',
    line: 'I shaped a living identity around continuity and sustainable progress.',
    intro: ['A brighter way', 'forward.'], hint: 'Sweep across the mark to set it turning',
    tags: ['Branding', 'Logo Design', 'Stationery'],
    body: [
      'I built a visual identity around continuity and forward momentum. A flowing mark, an electric palette and clean typography bring sustainability and technology into the same conversation.'
    ],
    images: [
      { src: 'assets/thumbs/savy-greentech.jpg', alt: 'Savy Greentech logo in lime green and turquoise on black', caption: 'The identity. A simple, continuous form for a forward-looking brand.', wide: true },
      { src: 'assets/thumbs/savy-board.jpg', alt: 'Savy Greentech identity board showing the logo, colour palette, typography and applications', caption: 'The visual system. Colour, typography and a versatile mark come together.', wide: true },
      { src: 'assets/savy-greentech/Envelope.jpg', alt: 'Savy Greentech branded stationery envelope', caption: 'Stationery. The identity in everyday correspondence.' },
      { src: 'assets/savy-greentech/Visiting%20Card.png', alt: 'Front and back of a Savy Greentech business card', caption: 'Visiting card. Brand colors and logo paired with contact information.' },
      { src: 'assets/savy-greentech/T%20Shirt%20One.png', alt: 'Savy Greentech logo on a white T-shirt', caption: 'T-shirt. A branded apparel application.' },
      { src: 'assets/savy-greentech/helmet-branding.jpg', alt: 'Savy Greentech logo on a safety helmet', caption: 'Helmet. The identity applied to worksite safety gear.' }
    ]
  },
  {
    id: 'ricardo', title: 'Ricardo Ceramica', kind: 'Relationship design', cat: 'Communication',
    thumb: 'assets/thumbs/ricardo.jpg', alt: 'Ricardo Ceramica logo',
    color: '#f7941d', paper: '#fdf3cf', ink: '#1c1712', light: true,
    line: 'I shaped relationship-marketing concepts around meaningful tile gifts.',
    intro: ['Made to', 'mean more.'], hint: 'Click to break the tiles, then watch them find home',
    tags: ['Relationship Marketing', 'Product Concepts', 'Tile Gifting'],
    body: [
      'I turned material and craft into three tile-inspired gift concepts, each a gesture of appreciation designed to build stronger connections with distributors and architects.'
    ],
    images: [
      { src: 'assets/ricardo/frame1.png', alt: 'Photo frame made with cut tiles and wood, with space for a portrait', caption: 'Photo Frame. A personalized keepsake pairing cut tile and wood with a hand-drawn portrait. At 17 × 17 × 1 cm, it celebrates appreciation and keeps a valued relationship in sight.', wide: true },
      { src: 'assets/ricardo/frame2.png', alt: 'Alternate front view of the tile photo frame', caption: 'Photo Frame, front.' },
      { src: 'assets/ricardo/frame3.png', alt: 'Side view showing the wood backing of the tile photo frame', caption: 'Photo Frame, wood backing.' },
      { src: 'assets/ricardo/paperweight1.png', alt: 'Asterisk-shaped tile paperweight concept', caption: 'Asterisk Paperweight. A matte-glazed, 10 × 2 × 10 cm paperweight with embossed branding. Its handcrafted form symbolizes excellence and partnership.', wide: true },
      { src: 'assets/ricardo/paperweight2.png', alt: 'Alternate view of the asterisk-shaped tile paperweight', caption: 'Asterisk Paperweight, alternate view.' },
      { src: 'assets/ricardo/paperweight3.jpg', alt: 'Side profile of the Ricardo branded paperweight', caption: 'Asterisk Paperweight, profile.' },
      { src: 'assets/ricardo/tangram1.png', alt: 'Tile playset arranged inside a wooden box', caption: 'Tile Playset. A 17 × 17 × 1 cm wooden box of cut tiles, designed as a creative desk accessory. The geometric set invites imaginative architectural play.', wide: true },
      { src: 'assets/ricardo/tangram2.jpg', alt: 'Alternate arrangement of the tile playset pieces', caption: 'Tile Playset, rearranged.' },
      { src: 'assets/ricardo/tangram3.png', alt: 'Ricardo branded wooden box for the tile playset', caption: 'Tile Playset, branded box.' }
    ]
  },
  {
    id: 'skill-bazaar', title: 'Skill Bazaar', kind: 'Branding & app concept', cat: 'Communication',      // also listed under Interfaces & tools: data-also in index.html
    thumb: 'assets/thumbs/skill-bazaar.jpg', alt: 'Skill Bazaar logo: an orange handshake under a dome, above the name in black',
    color: '#d6ccc6', accent: '#cf6a00', paper: '#f0ebe8', ink: '#141212', light: true,
    line: 'I branded a place to learn from your neighbours, and helped shape the idea behind it.',
    intro: ['Learn it from', 'next door.'], hint: 'Click anywhere to ask for a skill, and see who answers',
    tags: ['Branding', 'Logo Design', 'Concept', 'App Design', 'Team Project'],
    body: [
      'Skill Bazaar helps people learn from someone in their own city: a home baker, a hobby photographer, a neighbour with something to pass on.',
      'This was a team project. I worked mainly on the branding, and on the concept behind the whole idea.',
      'Picking up a skill as an adult often means an expensive course, a long commitment or a recorded video. We wanted it to feel more like asking a neighbour. The app connects learners with everyday teachers for live sessions, one to one or in small groups, online or in person.',
      'It is meant for young adults, working professionals and active retirees alike, whether they are after a new hobby or want to earn from something they already do well.'
    ],
    brand: {                                             // the identity, built as a page section (site.js: brandHtml)
      logo: 'assets/skill-bazaar/logo.svg', title: 'Two hands, one roof.',
      text: ['The mark is a bridge between traditional community values and modern city life. At its centre is a handshake: the trust between a neighbour who teaches and a neighbour who learns.'],
      colors: [
        ['Terracotta orange', '#F58300', 'The human touch. It stands for creativity, Indian heritage and the joy of learning together.'],
        ['Black', '#000000', 'The steady side. It gives the bazaar the weight of a business you can trust.']
      ],
      type: ['Montserrat', 'One typeface, from bold headlines to everyday reading.']
    },
    stepsTitle: 'What the app promises.',
    steps: [
      ['Real people', 'Learn from people with hands-on experience, from home bakers to hobby photographers.'],
      ['Live sessions', 'Book a short session when you need one. No subscription and no long commitment: you pay when you learn.'],
      ['Community', 'Sessions grow into meetups, groups and collaborations, so the practice carries on.'],
      ['Local trust', 'Trust comes from shared places, reviews and meeting again, not from an algorithm.']
    ],
    trio: true,
    images: [
      { src: 'assets/skill-bazaar/posters.jpg', alt: 'Three Skill Bazaar posters on a sunlit wall: one orange, one cream with the full logo, one black', caption: 'Street posters. The same handshake in three voices: an invitation, an introduction and a story.', wide: true },
      { src: 'assets/skill-bazaar/tote-bag.jpg', alt: 'Cream canvas tote bag with the Skill Bazaar logo, lying on orange', caption: 'Tote bag. The full logo, for market days.' },
      { src: 'assets/skill-bazaar/phone.jpg', alt: 'Phone showing the Skill Bazaar logo in cream on an orange screen', caption: 'On the phone. The mark as an opening screen.' },
      { src: 'assets/skill-bazaar/badges.jpg', alt: 'Round Skill Bazaar badges in cream, orange and black', caption: 'Badges. One for the neighbour who teaches, one for the neighbour who learns.' }
    ]
  },
  {
    id: 'tune-weaver', title: 'TuneWeaver V4', kind: 'Creative tool', cat: 'UI Design',
    thumb: 'assets/thumbs/tune-weaver-hum.jpg', alt: 'TuneWeaver V4: the word HUM in giant black letters behind cream strings on red',
    color: '#e0453a', accent: '#ffcf7a', launch: '#ffb72e', paper: '#c9332b', ink: '#fff3e4', light: true,
    line: 'I made a tool that turns a hum into a tune played by an instrument.',
    intro: ['Hum a tune.', 'Hear it played.'], hint: 'Drag across the strings to draw a tune',
    tags: ['Music Sketchpad', 'Web Audio API', 'MIDI + WAV Export'],
    body: [
      'I made TuneWeaver V4 to catch fleeting melodies. Hum one, and hear an instrument play it.',
      'It reads your pitch 100 times a second, finds each note you meant, and puts it in tune. Then it weaves the notes into cloth on a set of strings, where you can move, stretch or snip them.',
      'Eight instruments can play your tune: saxophone, cello, flute, acoustic guitar, clean electric guitar, distorted metal guitar, electric piano and synth. Each one has its own colours and its own weave.'
    ],
    steps: [
      ['Hum', 'Record up to 20 seconds, upload a voice memo, or try the sample hum.'],
      ['Weave', 'Pick an instrument, then reshape the tune on the strings. Keep the natural slides of your voice, or pull every note straight.'],
      ['Save', 'Take it with you as a WAV recording, an editable MIDI file, or a picture of the cloth.']
    ],
    note: 'Runs entirely in your browser. Your recording never leaves your device.',
    images: [
      { src: 'assets/tune-weaver/tuneweaver-hum.jpg', alt: 'TuneWeaver V4 start screen: the word HUM in giant letters behind strings, with upload on the H, the instrument on the U and record on the M', caption: 'The start screen. Upload, instrument and record sit side by side on the three letters of HUM.', wide: true },
      { src: 'assets/tune-weaver/tuneweaver-woven.jpg', alt: 'A hummed tune shown as black and cream cloth on red strings, with playback, instrument, tuning and save controls', caption: 'A finished tune, woven from a hum. Every note can be moved, stretched or snipped.' },
      { src: 'assets/tune-weaver/tuneweaver-flute.jpg', alt: 'The same tune woven for the flute, in dark green on pale green', caption: 'The same tune on the flute. Changing the instrument changes the colours and the weave.' },
      { src: 'assets/tune-weaver/tuneweaver-synth.jpg', alt: 'The same tune woven for the synth, in lime and violet on near black', caption: 'And on the synth.' },
      { src: 'assets/tune-weaver/tuneweaver-guitar.jpg', alt: 'TuneWeaver V4 start screen in the colours of the guitar, brown letters on amber', caption: 'The start screen, dressed for the guitar.' },
      { src: 'assets/tune-weaver/tuneweaver-clean.jpg', alt: 'TuneWeaver V4 start screen in the colours of the clean electric guitar, navy letters on sky blue', caption: 'The clean electric guitar.' },
      { src: 'assets/tune-weaver/tuneweaver-metal.jpg', alt: 'A hummed tune woven for the distorted metal guitar, in red and steel on black', caption: 'The distorted metal guitar.' }
    ],
    link: ['assets/tune-weaver/tool/index.html', 'Launch TuneWeaver V4']
  },
  {
    id: 'echoes', title: 'Echoes.', kind: 'Social reflection', cat: 'UI Design',
    thumb: 'assets/thumbs/echoes.jpg', alt: 'Echoes logo in white on black',
    color: '#5b8cff', accent: '#b3cbff', paper: '#1747c9', ink: '#f4f7ff',
    line: 'I designed a private social mirror for noticing how everyday choices affect others.',
    intro: ['See the space', 'between words.'], hint: 'Click to say something. Listen to what returns',
    tags: ['Social Mirror Theory', 'Anonymous Echo Wall', 'Zero Judgment Loop'],
    body: [
      'Hear how the world experiences you.',
      'I made Echoes. as a private, local-first Social Mirror Prototype v2.0. Instead of labeling someone defensive or self-centered, it places you inside realistic social friction and plays back the unspoken impact of your words.',
      'Choose a two-turn scenario: Engage in a conflict (deadline friction), Group Discussion (airtime and listening), or Difficult Feedback (receiving critique). At each turn, choose how to respond and watch the conversation unfold.',
      'The Anonymous Echo Wall offers three peer-style reflections on how your responses may have landed. Then choose what resonated, optionally write a private note to your future self, and mark your emotional response as Unsettled, Neutral, or Clarity.',
      'A Reflection Dashboard summarizes perspective alignment, completed mirrors, observed tone pattern, and the latest module. I built the experience around Social Mirror Theory, the Anonymous Echo Wall, and the Zero Judgment Loop.',
      'Your dialogue choices and reflections never leave your browser.'
    ],
    images: [
      { src: 'assets/echoes/echoes-live-thumbnail.png', alt: 'Echoes. landing screen introducing the private, local-first social mirror', caption: 'The live introduction frames the experience: hear how the world experiences you, privately in your browser.', wide: true },
      { src: 'assets/echoes/echoes-live-scenarios.png', alt: 'Live Echoes scenario selection with conflict, group discussion, and difficult feedback modules', caption: 'Choose between three two-turn mirrors: deadline friction, airtime and listening, or receiving critique.' },
      { src: 'assets/echoes/echoes-live-simulation.png', alt: 'Live Echoes conflict simulation with dialogue and defensive, dismissive, and ownership response choices', caption: 'A two-turn conversation lets you try different responses and see the dialogue continue.' },
      { src: 'assets/echoes/echoes-live-dashboard.png', alt: 'Live Echoes reflection dashboard with perspective alignment, completed mirrors, tone pattern, and last module', caption: 'The reflection dashboard summarizes perspective alignment, completed sessions, observed tone, and the latest module.', wide: true }
    ],
    link: ['https://rushaankuduchkar.github.io/echoes/', 'Launch Echoes']
  },
  {
    id: 'accent-biosciences', title: 'Accent Biosciences', kind: 'Website programming', cat: 'UI Design',
    thumb: 'assets/thumbs/accent-biosciences.jpg', alt: 'Accent Biosciences home page: Chemistry at the core of every API, above a photograph of the plant',
    color: '#f9a61c', accent: '#a66629', paper: '#fffaf2', ink: '#242424', light: true,
    line: 'I programmed a nine-page website for a pharmaceutical manufacturer, from Figma file to working site.',
    intro: ['From layout', 'to living site.'], hint: 'Click to set off a reaction, or move through the atoms to bond them',
    tags: ['UI/UX', 'Web Programming', 'JavaScript', 'GSAP', 'Figma to Code'],
    body: [
      'I programmed the website for Accent Biosciences, a company in Gujarat that develops and manufactures active pharmaceutical ingredients and intermediates.',
      'The site covers nine pages: home, about, capabilities, products, quality, certificates, sustainability, careers and gallery. I wrote a generator that reads the Figma file and turns its layers into pages, links, buttons and form fields, so the finished site stays true to the design.',
      'On top of that I built the parts people use: a live product search, an instrument list that drives its own photographs, certificate viewers, a gallery, and enquiry and careers forms. Certificate labels follow today’s date, so nothing reads as valid after it has run out.',
      'Motion carries the chemistry through the site. Photographs open out of the brand’s diamond, headings rise line by line, and molecules lean away from the pointer. Visitors who prefer reduced motion get the same pages without it.'
    ],
    images: [
      { src: 'assets/accent-biosciences/home.jpg', alt: 'Accent Biosciences home page with the headline Chemistry at the core of every API', caption: 'Home. The opening photograph unfolds from the shape of the brand mark.', wide: true },
      { src: 'assets/accent-biosciences/quality.jpg', alt: 'Quality section with a laboratory photograph beside a list of instruments', caption: 'Instruments. Choosing one changes the photograph and its details.' },
      { src: 'assets/accent-biosciences/products.jpg', alt: 'Products page with tabs, a search field and a table of ingredients', caption: 'Products. Current and upcoming products, with live search.' },
      { src: 'assets/accent-biosciences/capabilities.jpg', alt: 'Capabilities page with the first service highlighted in amber', caption: 'Capabilities. Services grouped by stage, from development to manufacture.' },
      { src: 'assets/accent-biosciences/sustainability.jpg', alt: 'Sustainability page with the headline Designed to reuse, engineered to reduce', caption: 'Sustainability. Water recovery, shown as a loop of treat, recover and reuse.' }
    ]
  },
  {
    id: 'motion-graphics', title: 'Motion Graphics', kind: 'Brand films', cat: 'Motion',
    thumb: 'assets/thumbs/motion-graphics.jpg', alt: 'The Threedot Designs logo drawn in pixels: blue, orange and red dots above the name',
    color: '#ff8c9c', accent: '#d01a22', paper: '#ecebe4', ink: '#141414', light: true,
    line: 'I animated two brand films: one company’s change of identity, and a year of logos in motion.',
    intro: ['Logos that', 'learn to move.'], hint: 'Click to knock the pixels loose, then watch them find home',
    tags: ['Motion Graphics', 'Logo Animation', 'Brand Films'],
    body: [
      'I made these two films to give brands a way to introduce themselves through movement.',
      'The first follows Allchem Lifescience as it becomes Axova. The second is a branding recap for Threedot Designs, where every logo gets its own small entrance.'
    ],
    films: [
      { src: 'assets/motion-graphics/axova-rebrand-film.mp4', poster: 'assets/motion-graphics/axova-poster.jpg', title: 'Axova Rebrand Film', length: '45 seconds',
        text: 'Twenty years of growth, told with squares. The old Allchem logo breaks into pieces, the pieces form a strand of DNA, and the strand settles into the new Axova mark.' },
      { src: 'assets/motion-graphics/threedot-branding-recap-2026.mp4', poster: 'assets/motion-graphics/threedot-poster.jpg', title: 'Threedot Branding Recap 2026', length: '1 minute 42 seconds', tall: true,
        text: 'A vertical film for Threedot Designs. Three dots open the show, then each client logo arrives with a movement that suits it: a spiral of stars for Galaxy Group, falling colour for SDGCAC, a blooming asterisk for Hisgro.' }
    ],
    images: [
      { src: 'assets/motion-graphics/axova-timeline.jpg', alt: 'Axova film frame: a photograph of the 2024 campus stepping up from earlier buildings', caption: 'Axova. Each chapter of the company steps up from the one before.' },
      { src: 'assets/motion-graphics/axova-services.jpg', alt: 'Axova film frame: four photographs rising like bars under the words We make the building blocks of medicine', caption: 'Axova. Four services rise as building blocks.' },
      { src: 'assets/motion-graphics/axova-growth.jpg', alt: 'Axova film frame: a bar chart of reaction capacity from 2013 to 2024', caption: 'Axova. The same blocks become a chart of capacity.' },
      { src: 'assets/motion-graphics/axova-mark.jpg', alt: 'Axova film frame: a DNA strand passing through the new Axova mark', caption: 'Axova. The idea behind the mark, drawn over it.' },
      { src: 'assets/motion-graphics/threedot-frames.jpg', alt: 'Six frames from the Threedot recap: Wolf Eyes, Herb Elementz, Satyug, Hisgro, Galaxy Group and SDGCAC', caption: 'Threedot recap. Six of the logos along the way.', wide: true }
    ]
  }
];

/* SKILLS. Each item: [name, description, linked worlds, apps]
   Linked worlds grow out of the skill as little nodes when it is selected. */
window.SKILLS = {
  Design: {
    note: 'From a visual identity to the way an interface feels, I bring ideas together through form, narrative, and interaction.',
    items: [
      ['Sound & Visual Design', 'I combine sound and visual elements to shape the mood and character of an experience.', ['stillness-sound', 'cutting-threshold']],
      ['Graphic Design', 'I build visual identities, layouts, and graphics that give ideas a clear and coherent form.', ['savy-greentech', 'skill-bazaar', 'radhe-shyam-bakery', 'motion-graphics']],
      ['Experience Design', 'I consider the full journey through an experience, from its first impression to how people take part.', ['cutting-threshold', 'resonant-habitat']],
      ['UI/UX Design', 'I shape digital interfaces around how people navigate, understand, and interact with them.', ['echoes', 'tune-weaver', 'accent-biosciences']],
      ['Team Management', 'I coordinate ideas and collaboration to help a team move a project forward.', []]
    ]
  },
  Image: {
    note: 'I use photography, moving image, and three-dimensional form to explore how a story can be seen and felt.',
    items: [
      ['Commercial Photography', 'I use composition, light, and detail to make images for a subject, product, or visual story.', ['#photography']],
      ['Cinematography', 'I work with framing, movement, and light to shape stories through moving images.', []],
      ['3D Modelling', 'I explore objects, forms, and spaces as three-dimensional digital models.', ['stillness-sound']]
    ]
  },
  Interactive: {
    note: 'I connect people, spaces, and technology through experiences that respond to participation.',
    items: [
      ['Interactive Installation Design', 'I design spatial experiences where movement, sound, light, or participation become part of the work.', ['cutting-threshold', 'stillness-sound', 'leopard-gummalpur']],
      ['Physical Tech Use', 'I bring physical technologies and tangible inputs into interactive prototypes and experiences.', ['leopard-gummalpur']]
    ]
  },
  Tools: {
    note: 'I keep a flexible toolkit for making across graphics, sound, interaction, code, and 3D.',
    items: [
      ['Adobe', 'I use this suite of creative tools for image-making, graphics, and visual media.', [], ['Illustrator', 'Photoshop', 'InDesign', 'Premiere Pro', 'Lightroom', 'Audition']],
      ['Affinity', 'I use these creative tools for graphics, image editing, and layouts.', [], ['Designer', 'Photo', 'Publisher']],
      ['TouchDesigner', 'I use this visual programming environment for real-time visuals and interactive installations.', ['cutting-threshold', 'stillness-sound']],
      ['Pure Data', 'I use this visual programming environment for sound, signals, and interactive media.', ['cutting-threshold']],
      ['FL Studio', 'I use this digital audio workstation for composing and producing sound.', []],
      ['Figma', 'I use this collaborative tool for designing interfaces and prototypes.', []],
      ['Framer', 'I use this tool for designing and publishing interactive websites.', []],
      ['Blender', 'I use this 3D creation tool for modelling, rendering, and animation.', ['stillness-sound']],
      ['SketchUp', 'I use this 3D modelling tool for exploring objects and spatial ideas.', []],
      ['p5.js', 'I use this creative coding library for building interactive visuals and browser experiences.', ['groovebox']],
      ['Arduino', 'I use this platform for connecting code with sensors, electronics, and physical interaction.', ['leopard-gummalpur']],
      ['Unity', 'I use this real-time engine for building interactive 2D and 3D experiences.', ['leopard-gummalpur']]
    ]
  }
};
