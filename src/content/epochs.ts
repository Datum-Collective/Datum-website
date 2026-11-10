import type { Epoch } from '../types/content';

// Wording from the founders' Nov 2026 audit. The current epoch is listed first.
export const epochs: Epoch[] = [
  {
    id: 'epoch-02',
    tag: 'Epoch 02',
    title: 'Expanding across software, robotics and research',
    period: 'Now',
    status: 'Expansion',
    current: true,
    description: [
      'Epoch 02 marks the expansion of Datum into multiple parallel projects. Development continues on RIFT and other open-source software, while the research team explores robotics, modular systems and physical engineering.',
      'We are no longer working within a single technical direction. Different teams pursue different problems, building software, prototypes and systems independently while contributing to the wider collective.',
    ],
    milestones: [
      {
        heading: 'Milestones and ongoing work',
        items: [
          'RIFT: development of an AI-assisted coding agent and its runtime, tooling and verification capabilities.',
          'MOSAIC: research and development of modular collaborative robots, exploring independent robotic modules that can assemble and coordinate into larger structures.',
          'Cardamom: robotics R&D exploring autonomous robotic systems and their implementation.',
          'Open-source development: multiple independent projects across infrastructure, AI, systems engineering and developer tooling.',
          'Open-source recognition: a contribution from the Emergence project was selected for inclusion in the XERJ Corpus Hub.',
        ],
      },
    ],
  },
  {
    id: 'epoch-01',
    tag: 'Epoch 01',
    title: 'Collective founding and first experiments',
    period: 'Jan 2026',
    status: 'Founding',
    current: false,
    description: [
      'Datum Collective began as a small group exploring what could be built together. Our first major project was MARVIN: taking an existing open-source robot, building an interface around it, and giving it an AI brain and voice.',
      "It was our first attempt at bringing software and physical systems together, and the beginning of the collective's engineering work.",
    ],
    milestones: [
      {
        heading: 'Milestones',
        items: [
          'Formation of Datum Collective.',
          'MARVIN: integration of an interface, AI capabilities and voice into an existing open-source robot.',
          'Initial exploration of autonomous systems and AI-driven interaction.',
          'Early experiments in software, robotics and collaborative engineering.',
          'Initial development of RIFT and exploration of AI-assisted software engineering.',
        ],
      },
    ],
  },
  {
    id: 'epoch-03',
    tag: 'Epoch 03',
    title: 'Deeper systems, more capable machines',
    period: 'Future horizon',
    status: 'Planned',
    current: false,
    description: [
      'The next epoch is about pushing both sides of Datum further: developing more capable software systems while advancing our robotics research from experimentation towards increasingly sophisticated physical systems.',
    ],
    milestones: [
      {
        heading: 'Development direction',
        items: [
          'Advancing RIFT and exploring more capable autonomous software engineering systems.',
          "Expanding the collective's open-source infrastructure and engineering tools.",
          'Developing new independent software projects and systems.',
        ],
      },
      {
        heading: 'Robotics and research direction',
        items: [
          "Advancing MOSAIC's modular robotics architecture, coordination and docking mechanisms.",
          'Continuing Cardamom robotics R&D, moving towards more capable autonomous systems.',
          'Translating research into functional prototypes and experimentally validated systems.',
        ],
      },
    ],
    note: 'More ambitious experiments, deeper engineering and systems that move beyond the boundaries of individual disciplines.',
  },
];
