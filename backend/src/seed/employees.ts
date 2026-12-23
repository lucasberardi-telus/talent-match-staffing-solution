// Invented employees for local and demo use only. Every value is made up:
// no real person, record or Salesforce id, and no name from the prototype's
// sample data. Surnames are deliberately fictional ("Mockford", "Testwood"...)
// so nobody mistakes a row for a real employee. Shape follows sf_employee
// (prisma/schema.prisma), which is the source of truth for now (TMSS-56).
export interface SeedEmployee {
  sfId: string;
  firstName: string;
  lastName: string;
  profileDesc: string;
  role: string;
  skills: string[];
  allocation: number;
  billable: boolean;
}

export const SEED_EMPLOYEES: readonly SeedEmployee[] = [
  {
    sfId: 'SEED-0001',
    firstName: 'Avery',
    lastName: 'Mockford',
    profileDesc: 'Sample profile: backend developer, APIs and data sync.',
    role: 'Backend Developer',
    skills: ['TypeScript', 'NestJS', 'PostgreSQL'],
    allocation: 0,
    billable: false,
  },
  {
    sfId: 'SEED-0002',
    firstName: 'Blake',
    lastName: 'Testwood',
    profileDesc: 'Sample profile: frontend developer, design systems.',
    role: 'Frontend Developer',
    skills: ['React', 'Next.js', 'CSS'],
    allocation: 50,
    billable: true,
  },
  {
    sfId: 'SEED-0003',
    firstName: 'Casey',
    lastName: 'Samplewell',
    profileDesc: 'Sample profile: QA automation.',
    role: 'QA Engineer',
    skills: ['Playwright', 'API testing'],
    allocation: 0,
    billable: false,
  },
  {
    sfId: 'SEED-0004',
    firstName: 'Devon',
    lastName: 'Fictora',
    profileDesc: 'Sample profile: mobile developer.',
    role: 'Mobile Developer',
    skills: ['Kotlin', 'Swift'],
    allocation: 100,
    billable: true,
  },
  {
    sfId: 'SEED-0005',
    firstName: 'Emery',
    lastName: 'Placeholt',
    profileDesc: '',
    role: 'Product Designer',
    skills: [],
    allocation: 25,
    billable: false,
  },
  {
    sfId: 'SEED-0006',
    firstName: 'Finley',
    lastName: 'Demorra',
    profileDesc: 'Sample profile: data engineer, pipelines.',
    role: 'Data Engineer',
    skills: ['Python', 'SQL', 'Airflow'],
    allocation: 0,
    billable: false,
  },
  {
    sfId: 'SEED-0007',
    firstName: 'Harper',
    lastName: 'Stubbins',
    profileDesc: 'Sample profile: cloud and CI/CD.',
    role: 'DevOps Engineer',
    skills: ['Kubernetes', 'Terraform', 'GitHub Actions'],
    allocation: 75.5,
    billable: true,
  },
  {
    sfId: 'SEED-0008',
    firstName: 'Jordan',
    lastName: 'Fakesley',
    profileDesc: 'Sample profile: full-stack developer.',
    role: 'Full-Stack Developer',
    skills: ['TypeScript', 'React', 'Node.js'],
    allocation: 0,
    billable: false,
  },
  {
    sfId: 'SEED-0009',
    firstName: 'Morgan',
    lastName: 'Dummett',
    profileDesc: 'Sample profile: project manager.',
    role: 'Project Manager',
    skills: ['Scrum', 'Jira'],
    allocation: 100,
    billable: true,
  },
  {
    sfId: 'SEED-0010',
    firstName: 'Quinn',
    lastName: 'Mockridge',
    profileDesc: 'Sample profile: backend developer, .NET.',
    role: 'Backend Developer',
    skills: ['C#', '.NET', 'Azure'],
    allocation: 0,
    billable: false,
  },
];
