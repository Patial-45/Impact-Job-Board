import {
  PrismaClient,
  GlobalRole,
  WorkspaceRole,
  JobStatus,
  SubscriptionTier,
  SubscriptionStatus,
  JobRemoteType,
  JobEmploymentType,
  JobExperienceLevel,
  ApplicationStatus,
  InterviewType,
  InterviewStatus,
  ScorecardRecommendation,
  OfferStatus,
  OnboardingTaskStatus,
} from '../src/index';

const db = new PrismaClient();

async function main() {
  console.log('🌱 Starting Executive Match database seed...');

  // Standard Argon2id hash for password: "Password123!"
  const standardPasswordHash =
    '$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQ$dGVzdGhhc2g';

  // 1. Super Admin
  const adminUser = await db.user.upsert({
    where: { email: 'admin@executive-match.internal' },
    update: { globalRole: GlobalRole.SUPER_ADMIN, emailVerified: new Date() },
    create: {
      email: 'admin@executive-match.internal',
      passwordHash: standardPasswordHash,
      globalRole: GlobalRole.SUPER_ADMIN,
      emailVerified: new Date(),
      profile: {
        create: {
          displayName: 'Platform Operations Admin',
        },
      },
    },
  });
  console.log(`✓ Admin user: ${adminUser.email}`);

  // 2. Employer Owner / Hiring Lead
  const employerUser = await db.user.upsert({
    where: { email: 'recruiter@horizon.example.com' },
    update: { emailVerified: new Date() },
    create: {
      email: 'recruiter@horizon.example.com',
      passwordHash: standardPasswordHash,
      emailVerified: new Date(),
      profile: {
        create: {
          displayName: 'Elena Rostova',
        },
      },
    },
  });

  // Secondary Recruiter / Engineering Lead
  const hiringLeadUser = await db.user.upsert({
    where: { email: 'lead@horizon.example.com' },
    update: { emailVerified: new Date() },
    create: {
      email: 'lead@horizon.example.com',
      passwordHash: standardPasswordHash,
      emailVerified: new Date(),
      profile: {
        create: {
          displayName: 'David Sterling',
        },
      },
    },
  });

  // 3. Workspace & Company
  const workspace = await db.workspace.upsert({
    where: { slug: 'horizon-search' },
    update: {},
    create: {
      slug: 'horizon-search',
      name: 'Horizon Executive Search',
      memberships: {
        create: [
          {
            userId: employerUser.id,
            role: WorkspaceRole.OWNER,
          },
          {
            userId: hiringLeadUser.id,
            role: WorkspaceRole.ADMIN,
          },
        ],
      },
      subscription: {
        create: {
          tier: SubscriptionTier.ENTERPRISE,
          status: SubscriptionStatus.ACTIVE,
          activeJobLimit: 100,
          candidateSearchLimit: 5000,
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  const company = await db.company.upsert({
    where: { slug: 'horizon-ventures' },
    update: {},
    create: {
      workspaceId: workspace.id,
      slug: 'horizon-ventures',
      name: 'Horizon Ventures',
      website: 'https://horizonventures.example.com',
      industry: 'Venture Capital & Executive Search',
      size: '50-200',
      location: 'San Francisco, CA',
    },
  });
  console.log(`✓ Workspace: ${workspace.name} (${workspace.slug}) & Company: ${company.name}`);

  // 4. Job Requisitions
  const vpEngJob = await db.job.upsert({
    where: {
      workspaceId_slug: {
        workspaceId: workspace.id,
        slug: 'vp-engineering',
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      slug: 'vp-engineering',
      title: 'VP of Engineering',
      department: 'Engineering',
      description:
        'Lead engineering organization through Series C scaling. Direct architecture, distributed systems, and team leadership across 4 squads.',
      location: 'San Francisco, CA',
      remoteType: JobRemoteType.HYBRID,
      employmentType: JobEmploymentType.FULL_TIME,
      experienceLevel: JobExperienceLevel.EXECUTIVE,
      minSalary: 250000,
      maxSalary: 320000,
      currency: 'USD',
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(),
      skills: {
        create: [
          { name: 'TypeScript', isRequired: true },
          { name: 'Distributed Systems', isRequired: true },
          { name: 'Node.js', isRequired: true },
          { name: 'Team Leadership', isRequired: true },
          { name: 'PostgreSQL', isRequired: false },
          { name: 'Kubernetes', isRequired: false },
        ],
      },
    },
  });

  const cpoJob = await db.job.upsert({
    where: {
      workspaceId_slug: {
        workspaceId: workspace.id,
        slug: 'chief-product-officer',
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      slug: 'chief-product-officer',
      title: 'Chief Product Officer',
      department: 'Product',
      description:
        'Define multi-product vision, customer discovery, pricing mechanics, and roadmapping across enterprise SaaS lines.',
      location: 'New York, NY',
      remoteType: JobRemoteType.REMOTE,
      employmentType: JobEmploymentType.FULL_TIME,
      experienceLevel: JobExperienceLevel.EXECUTIVE,
      minSalary: 270000,
      maxSalary: 350000,
      currency: 'USD',
      status: JobStatus.PUBLISHED,
      publishedAt: new Date(),
      skills: {
        create: [
          { name: 'Product Strategy', isRequired: true },
          { name: 'B2B SaaS', isRequired: true },
          { name: 'Roadmapping', isRequired: true },
          { name: 'User Experience', isRequired: false },
        ],
      },
    },
  });
  console.log(`✓ Requisitions: ${vpEngJob.title}, ${cpoJob.title}`);

  // 5. Candidate Profiles
  // Candidate 1: Alex Rivera (Senior Engineering Director)
  const candidateAlexUser = await db.user.upsert({
    where: { email: 'candidate.alex@example.com' },
    update: { emailVerified: new Date() },
    create: {
      email: 'candidate.alex@example.com',
      passwordHash: standardPasswordHash,
      emailVerified: new Date(),
      profile: {
        create: {
          displayName: 'Alex Rivera',
        },
      },
      candidate: {
        create: {
          headline: 'Senior Engineering Director & Distributed Systems Architect',
          bio: '14+ years scaling cloud platforms, microservices architecture, and high-velocity engineering organizations.',
          location: 'San Francisco, CA',
          yearsOfExperience: 14,
          searchVisible: true,
          openToRemote: true,
          skills: {
            create: [
              { name: 'TypeScript', yearsOfExperience: 8, isPrimary: true },
              { name: 'Distributed Systems', yearsOfExperience: 10, isPrimary: true },
              { name: 'Node.js', yearsOfExperience: 8, isPrimary: true },
              { name: 'Team Leadership', yearsOfExperience: 6, isPrimary: true },
              { name: 'PostgreSQL', yearsOfExperience: 7, isPrimary: false },
            ],
          },
          experiences: {
            create: [
              {
                title: 'Director of Platform Engineering',
                companyName: 'CloudScale Systems',
                location: 'San Francisco, CA',
                startDate: new Date('2021-01-01'),
                isCurrent: true,
                description:
                  'Directed 45 engineers across infrastructure, streaming pipelines, and database platforms. Scaled architecture to 1.5M events/sec.',
              },
              {
                title: 'Principal Software Architect',
                companyName: 'Apex Data Labs',
                location: 'San Francisco, CA',
                startDate: new Date('2017-03-01'),
                endDate: new Date('2020-12-31'),
                isCurrent: false,
                description:
                  'Designed multi-tenant microservices mesh and real-time synchronization engine with high availability.',
              },
            ],
          },
          educations: {
            create: [
              {
                degree: 'M.S. in Computer Science',
                institution: 'Stanford University',
                startDate: new Date('2010-09-01'),
                endDate: new Date('2012-06-01'),
              },
            ],
          },
          resumes: {
            create: [
              {
                fileName: 'Alex_Rivera_VP_Eng_CV.pdf',
                fileKey: 'resumes/alex-rivera-primary.pdf',
                mimeType: 'application/pdf',
                fileSize: 450120,
                isPrimary: true,
              },
            ],
          },
        },
      },
    },
  });

  // Candidate 2: Elena Vance (Staff Systems Architect)
  const candidateElenaUser = await db.user.upsert({
    where: { email: 'elena.vance@example.com' },
    update: { emailVerified: new Date() },
    create: {
      email: 'elena.vance@example.com',
      passwordHash: standardPasswordHash,
      emailVerified: new Date(),
      profile: {
        create: {
          displayName: 'Elena Vance',
        },
      },
      candidate: {
        create: {
          headline: 'Staff Systems Architect · Cloud Platform & Distributed Systems',
          bio: '11+ years designing event-driven distributed systems, consensus engines, and Kubernetes container runtimes.',
          location: 'San Francisco, CA',
          yearsOfExperience: 11,
          searchVisible: true,
          openToRemote: true,
          skills: {
            create: [
              { name: 'TypeScript', yearsOfExperience: 7, isPrimary: true },
              { name: 'Distributed Systems', yearsOfExperience: 9, isPrimary: true },
              { name: 'PostgreSQL', yearsOfExperience: 8, isPrimary: true },
              { name: 'NestJS', yearsOfExperience: 5, isPrimary: true },
              { name: 'Kubernetes', yearsOfExperience: 6, isPrimary: false },
            ],
          },
          experiences: {
            create: [
              {
                title: 'Staff Platform Architect',
                companyName: 'HyperScale Grid',
                location: 'San Francisco, CA',
                startDate: new Date('2020-04-01'),
                isCurrent: true,
                description:
                  'Spearheaded Kubernetes control plane architecture and pgvector search indexing system.',
              },
            ],
          },
          educations: {
            create: [
              {
                degree: 'B.S. in Computer Engineering',
                institution: 'UC Berkeley',
                startDate: new Date('2011-09-01'),
                endDate: new Date('2015-05-01'),
              },
            ],
          },
          resumes: {
            create: [
              {
                fileName: 'Elena_Vance_Systems_Architect.pdf',
                fileKey: 'resumes/elena-vance-primary.pdf',
                mimeType: 'application/pdf',
                fileSize: 512400,
                isPrimary: true,
              },
            ],
          },
        },
      },
    },
  });

  // Candidate 3: Marcus Brody (Head of Product & Growth)
  const candidateMarcusUser = await db.user.upsert({
    where: { email: 'marcus.brody@example.com' },
    update: { emailVerified: new Date() },
    create: {
      email: 'marcus.brody@example.com',
      passwordHash: standardPasswordHash,
      emailVerified: new Date(),
      profile: {
        create: {
          displayName: 'Marcus Brody',
        },
      },
      candidate: {
        create: {
          headline: 'Head of Product & Growth · B2B Enterprise SaaS',
          bio: '12+ years driving PLG motions, monetization roadmaps, and multi-product enterprise strategies.',
          location: 'New York, NY',
          yearsOfExperience: 12,
          searchVisible: true,
          openToRemote: true,
          skills: {
            create: [
              { name: 'Product Strategy', yearsOfExperience: 10, isPrimary: true },
              { name: 'B2B SaaS', yearsOfExperience: 9, isPrimary: true },
              { name: 'Roadmapping', yearsOfExperience: 8, isPrimary: true },
              { name: 'User Experience', yearsOfExperience: 6, isPrimary: false },
            ],
          },
          experiences: {
            create: [
              {
                title: 'VP of Product Management',
                companyName: 'OmniVenture Cloud',
                location: 'New York, NY',
                startDate: new Date('2019-06-01'),
                isCurrent: true,
                description:
                  'Led product organization from $8M to $42M ARR with zero-friction onboarding workflows.',
              },
            ],
          },
          educations: {
            create: [
              {
                degree: 'MBA in Technology Management',
                institution: 'Columbia Business School',
                startDate: new Date('2012-09-01'),
                endDate: new Date('2014-05-01'),
              },
            ],
          },
        },
      },
    },
  });

  // Fetch the candidate profile records
  const alexProfile = await db.candidateProfile.findUniqueOrThrow({
    where: { userId: candidateAlexUser.id },
  });
  const elenaProfile = await db.candidateProfile.findUniqueOrThrow({
    where: { userId: candidateElenaUser.id },
  });
  const marcusProfile = await db.candidateProfile.findUniqueOrThrow({
    where: { userId: candidateMarcusUser.id },
  });

  console.log('✓ Candidates: Alex Rivera, Elena Vance, Marcus Brody');

  // 6. Applications & ATS Pipeline Tracking
  const alexApp = await db.application.upsert({
    where: {
      jobId_candidateProfileId: {
        jobId: vpEngJob.id,
        candidateProfileId: alexProfile.id,
      },
    },
    update: {},
    create: {
      jobId: vpEngJob.id,
      candidateProfileId: alexProfile.id,
      status: ApplicationStatus.INTERVIEWING,
      currentStage: 'TECHNICAL_REVIEW',
      coverLetter:
        'I have led multiple engineering organizations through rapid architectural transformations and Series C/D scale.',
      stageHistory: {
        create: [
          {
            stage: 'APPLIED',
            notes: 'Candidate submitted profile via Executive Match platform.',
          },
          {
            stage: 'REVIEWING',
            changedByUserId: employerUser.id,
            notes: 'Resume signals match target distributed systems requirements.',
          },
          {
            stage: 'TECHNICAL_REVIEW',
            changedByUserId: hiringLeadUser.id,
            notes: 'Scheduled for technical architecture deep-dive round.',
          },
        ],
      },
      notes: {
        create: [
          {
            workspaceId: workspace.id,
            authorUserId: employerUser.id,
            content:
              'Exceptional communication style during introductory screening call. Strong cultural alignment.',
          },
        ],
      },
    },
  });

  // Schedule Interview for Alex
  const alexInterview = await db.interview.upsert({
    where: { id: '00000000-0000-0000-0000-000000000101' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000101',
      workspaceId: workspace.id,
      applicationId: alexApp.id,
      title: 'VP Engineering — Architecture Deep Dive',
      type: InterviewType.TECHNICAL,
      status: InterviewStatus.SCHEDULED,
      scheduledAt: new Date(Date.now() + 48 * 60 * 60 * 1000), // In 2 days
      durationMinutes: 60,
      location: 'https://meet.executivematch.internal/horizon-vp-tech',
      timezone: 'America/Los_Angeles',
      notes:
        'Focus areas: Multi-region distributed transactions, pgvector semantic search scaling, and engineering team topology.',
      participants: {
        create: [
          {
            userId: employerUser.id,
            role: 'COORDINATOR',
          },
          {
            userId: hiringLeadUser.id,
            role: 'LEAD_INTERVIEWER',
          },
        ],
      },
    },
  });

  // Add evaluation scorecard
  await db.interviewScorecard.upsert({
    where: { id: '00000000-0000-0000-0000-000000000201' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000201',
      interviewId: alexInterview.id,
      evaluatorId: hiringLeadUser.id,
      recommendation: ScorecardRecommendation.STRONG_HIRE,
      overallRating: 5,
      technicalRating: 5,
      leadershipRating: 5,
      communicationRating: 4,
      cultureRating: 5,
      strengths:
        'Deep mastery of distributed systems fundamentals, consensus protocols, and positive coaching ethos.',
      weaknesses: 'Prefers Golang/Rust for core streaming; verified adaptable to TypeScript/Node.js stack.',
      notes: 'Unanimous recommendation to advance to executive offer committee.',
    },
  });
  console.log(`✓ Application & Interview: Alex Rivera -> ${vpEngJob.title}`);

  // Application for Elena Vance (Offer stage)
  const elenaApp = await db.application.upsert({
    where: {
      jobId_candidateProfileId: {
        jobId: vpEngJob.id,
        candidateProfileId: elenaProfile.id,
      },
    },
    update: {},
    create: {
      jobId: vpEngJob.id,
      candidateProfileId: elenaProfile.id,
      status: ApplicationStatus.OFFERED,
      currentStage: 'OFFER_EXTENDED',
      coverLetter:
        'Excited by Horizon’s architectural roadmap and opportunity to scale executive systems.',
      stageHistory: {
        create: [
          { stage: 'APPLIED' },
          { stage: 'TECHNICAL_REVIEW' },
          { stage: 'EXECUTIVE_ROUND' },
          {
            stage: 'OFFER_EXTENDED',
            changedByUserId: employerUser.id,
            notes: 'Extended competitive offer package with sign-on bonus and equity grant.',
          },
        ],
      },
    },
  });

  // Seed Job Offer for Elena
  await db.jobOffer.upsert({
    where: { id: '00000000-0000-0000-0000-000000000301' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000301',
      workspaceId: workspace.id,
      applicationId: elenaApp.id,
      jobTitle: 'VP of Engineering',
      baseSalary: 275000,
      currency: 'USD',
      bonus: '20% Annual Performance Target',
      equity: '0.85% Options with 4-year vesting and 1-year cliff',
      signOnBonus: 35000,
      startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // In 30 days
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // In 7 days
      workLocation: 'San Francisco, CA (Hybrid)',
      offerLetter:
        'We are delighted to extend this formal offer of employment to join Horizon as VP of Engineering.',
      status: OfferStatus.SENT,
      createdById: employerUser.id,
      sentAt: new Date(),
      onboardingTasks: {
        create: [
          {
            workspaceId: workspace.id,
            title: 'Execute Digital Employment Agreement',
            description: 'Review and digitally countersign standard executive terms.',
            status: OnboardingTaskStatus.PENDING,
          },
          {
            workspaceId: workspace.id,
            title: 'Submit Identity & Right-to-Work Verification',
            description: 'Upload I-9 documentation and corporate verification.',
            status: OnboardingTaskStatus.PENDING,
          },
          {
            workspaceId: workspace.id,
            title: 'Secure Workstation & Security Provisioning',
            description: 'Select engineering laptop specs and YubiKey security key dispatch.',
            status: OnboardingTaskStatus.PENDING,
          },
          {
            workspaceId: workspace.id,
            title: 'Executive Orientation & Leadership Onboarding',
            description: 'Initial briefing with C-suite stakeholders and board members.',
            status: OnboardingTaskStatus.PENDING,
          },
        ],
      },
    },
  });
  console.log(`✓ Offer Extended: Elena Vance -> ${vpEngJob.title} ($275,000 + 0.85% Equity)`);

  // Application for Marcus Brody (CPO Job)
  await db.application.upsert({
    where: {
      jobId_candidateProfileId: {
        jobId: cpoJob.id,
        candidateProfileId: marcusProfile.id,
      },
    },
    update: {},
    create: {
      jobId: cpoJob.id,
      candidateProfileId: marcusProfile.id,
      status: ApplicationStatus.IN_REVIEW,
      currentStage: 'REVIEWING',
      coverLetter:
        'Extensive record building 0-to-1 and scaling enterprise product management teams.',
      stageHistory: {
        create: [
          {
            stage: 'APPLIED',
            notes: 'Application received with full executive credentials.',
          },
        ],
      },
    },
  });
  console.log(`✓ Application: Marcus Brody -> ${cpoJob.title}`);

  // 7. Seed AI Hybrid Match Results
  await db.matchResult.upsert({
    where: {
      jobId_candidateProfileId: {
        jobId: vpEngJob.id,
        candidateProfileId: alexProfile.id,
      },
    },
    update: {},
    create: {
      jobId: vpEngJob.id,
      candidateProfileId: alexProfile.id,
      overallScore: 95,
      skillsScore: 96,
      semanticScore: 94,
      experienceScore: 95,
      locationScore: 90,
      matchedSkills: ['TypeScript', 'Distributed Systems', 'Node.js', 'Team Leadership'],
      missingSkills: ['PostgreSQL'],
      explanation:
        'Strong alignment across all core competencies: 14 years executive engineering tenure, proven leadership of 45-person squads, and distributed systems track record.',
    },
  });

  await db.matchResult.upsert({
    where: {
      jobId_candidateProfileId: {
        jobId: vpEngJob.id,
        candidateProfileId: elenaProfile.id,
      },
    },
    update: {},
    create: {
      jobId: vpEngJob.id,
      candidateProfileId: elenaProfile.id,
      overallScore: 94,
      skillsScore: 96,
      semanticScore: 92,
      experienceScore: 94,
      locationScore: 95,
      matchedSkills: ['TypeScript', 'Distributed Systems', 'PostgreSQL', 'NestJS'],
      missingSkills: ['Node.js'],
      explanation:
        'Exceptional technical fit: 11 years deep architecture tenure, proven Kubernetes and pgvector indexing implementation, and high remote compatibility.',
    },
  });

  console.log('✅ Executive Match database seed finished successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error executing database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
