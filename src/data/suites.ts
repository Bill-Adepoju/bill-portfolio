/**
 * The landing page's suites table: one row per domain of experience, each linking to its
 * case study and the public repo that demonstrates it.
 */
export interface Suite {
  id: 'fintech' | 'igaming' | 'web3' | 'mobile';
  title: string;
  where: string;
  caseStudy?: string; // slug in caseStudies
  repo: string; // name in repos
}

export const suites: Suite[] = [
  {
    id: 'fintech',
    title: 'Fintech payments',
    where: 'GTBank · Habari Pay',
    caseStudy: 'payments-at-a-bank',
    repo: 'parabank-qa',
  },
  {
    id: 'igaming',
    title: 'iGaming, three brands',
    where: 'ShuffleUp',
    caseStudy: 'one-suite-three-brands',
    repo: 'stakehouse',
  },
  {
    id: 'web3',
    title: 'Web3 contracts',
    where: 'Web3Bridge',
    caseStudy: 'web3-contract-integration',
    repo: 'stakehouse-contracts',
  },
  { id: 'mobile', title: 'Mobile', where: 'Android · Appium', repo: 'sauce-mobile-qa' },
];

/** Case studies. While a study is being written it shows as a pending test. */
export interface CaseStudy {
  slug: string;
  number: string;
  title: string;
  framing: string;
  status: 'pending' | 'published';
}

export const caseStudies: CaseStudy[] = [
  {
    slug: 'payments-at-a-bank',
    number: '01',
    title: 'Testing payments at a bank',
    framing: "A Tier-1 Nigerian bank's payments product",
    status: 'pending',
  },
  {
    slug: 'one-suite-three-brands',
    number: '02',
    title: 'One suite, three brands',
    framing: 'A multi-brand casino and sportsbook platform',
    status: 'pending',
  },
  {
    slug: 'web3-contract-integration',
    number: '03',
    title: 'Testing a Web3 contract integration',
    framing: 'A blockchain front end talking to smart contracts',
    status: 'pending',
  },
];
