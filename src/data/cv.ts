/**
 * The CV, shaped like a test report: one suite per employer, each role a test case and each
 * achievement a passing step. Lessons learned are listed as pending until they are written.
 */
export interface CvRole {
  title: string;
  dates: string;
  location: string;
  /** One line of context about the product or team. */
  context: string;
  steps: string[];
}

export interface CvSuite {
  slug: string;
  employer: string;
  roles: CvRole[];
}

export interface CvEducation {
  award: string;
  school: string;
  year: string;
}

export const summary =
  'QA engineer with 5+ years in software engineering, including 3+ years owning hands-on quality across automation, API, performance and exploratory testing for regulated financial services (Guaranty Trust Bank, 10M+ customers) and high-traffic online platforms (three casino and sportsbook brands at ShuffleUp). Builds Page Object Model frameworks in JavaScript/TypeScript (Cypress, WebdriverIO + Appium, Frisby.js/Jest), K6 load and stress tests, and runs bug triage and root-cause analysis with developers in Scrum teams.';

export const cvSuites: CvSuite[] = [
  {
    slug: 'shuffleup',
    employer: 'ShuffleUp',
    roles: [
      {
        title: 'Software Quality Automation Engineer',
        dates: 'Aug 2025 – Nov 2026',
        location: 'Remote',
        context: 'Online casino & sportsbook platform (OhCasino, InstaCasino, BetClown)',
        steps: [
          'Developed and maintained a Page Object Model Cypress E2E framework and Frisby.js (Jest) API suites, expanding regression coverage across three brands and multiple locales (EN, FI, NO).',
          'Designed and ran K6 load and performance tests to validate stability under high transaction volumes.',
          'Ran continuous testing in GitLab CI with Allure TestOps reporting, triaging daily failures into infrastructure, test and product defects.',
          'Promoted releases through dev, QA, staging and production.',
        ],
      },
    ],
  },
  {
    slug: 'gtbank',
    employer: 'Guaranty Trust Bank (Habari Pay)',
    roles: [
      {
        title: 'QA Engineer',
        dates: 'Jun 2023 – Aug 2025',
        location: 'Lagos',
        context: 'Products serving 10M+ customers: card payments, bill payments, transfers',
        steps: [
          'Built and maintained automated suites across web (Cypress), mobile (Appium) and RPA (BluePrism), reducing testing time by 60% across scrum teams.',
          'API and stress testing on customer-facing payment applications, contributing to a 15% improvement in system performance.',
          'Traced defects to root cause with developers, achieving 0% deployment reversions under ISO 9001.',
          'Designed a WebDriverIO + Appium mobile automation framework (Page Object Model, API-driven test setup) for the GT e-Token Plus banking app.',
        ],
      },
    ],
  },
  {
    slug: 'web3bridge',
    employer: 'Web3Bridge',
    roles: [
      {
        title: 'Frontend Developer',
        dates: 'Jun 2022 – Apr 2023',
        location: 'Lagos',
        context: 'Smart-contract front ends and customer-facing web apps',
        steps: [
          'Integrated smart contracts into front-end applications and tested them with Hardhat and Foundry.',
          'Unit and end-to-end testing for customer-facing web apps with Mocha and Cypress.',
          'Shipped front ends in Next.js and Angular.',
        ],
      },
    ],
  },
];

export const education: CvEducation[] = [
  {
    award: 'Master of Information Technology',
    school: 'University of Lagos',
    year: 'expected Dec 2026',
  },
  {
    award: 'B.Tech Computer Science',
    school: 'Federal University of Technology, Akure',
    year: '2021',
  },
];

/** Shown like Allure's environment table: one row per area. */
export const skills: { area: string; items: string }[] = [
  {
    area: 'automation',
    items: 'Cypress, Appium + WebdriverIO (Android/iOS), Frisby.js/Jest, Postman, Mocha, BluePrism',
  },
  {
    area: 'frameworks & ci',
    items: 'Page Object Model, GitLab CI, Azure DevOps Pipelines, Allure TestOps, Git, Argo CD',
  },
  {
    area: 'backend & data',
    items:
      'Kafka event validation, Redis, SQL validation, REST APIs, WebSockets, HAR/DevTools, Grafana',
  },
  { area: 'performance', items: 'K6' },
  { area: 'languages', items: 'JavaScript/TypeScript (Node.js), SQL' },
  {
    area: 'methods',
    items: 'Agile/Scrum, shift-left, exploratory & risk-based testing',
  },
  {
    area: 'management',
    items: 'TestRail, Jira, ISO 9001, GDPR TCF consent validation',
  },
];
