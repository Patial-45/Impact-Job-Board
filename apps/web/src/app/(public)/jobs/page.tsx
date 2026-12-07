import Link from 'next/link';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { getPublicJobs } from '@/lib/api';
import { Button, PageHeader } from '@executive-match/ui';
import { JobsDiscoveryClient, type DiscoveryJobItem } from '@/components/jobs-discovery-client';
import { ScrollReveal } from '@/components/motion-primitives';

const SAMPLE_ROLES: DiscoveryJobItem[] = [
  {
    id: '1',
    slug: 'principal-systems-architect',
    title: 'Principal Systems Architect',
    companyName: 'Vertex Infrastructure',
    location: 'Remote · US',
    remoteType: 'Remote',
    salary: '$190,000 – $230,000',
    postedAt: 'Yesterday',
    skills: ['Distributed Systems', 'PostgreSQL', 'Go', 'Kubernetes'],
    isLive: false,
  },
  {
    id: '2',
    slug: 'staff-full-stack-engineer',
    title: 'Staff Full Stack Engineer',
    companyName: 'Helios Data Platforms',
    location: 'New York, NY',
    remoteType: 'Hybrid',
    salary: '$170,000 – $205,000',
    postedAt: '3 days ago',
    skills: ['TypeScript', 'Next.js 16', 'NestJS', 'Redis'],
    isLive: false,
  },
  {
    id: '3',
    slug: 'head-of-engineering-operations',
    title: 'Head of Engineering Operations',
    companyName: 'AeroScale Technologies',
    location: 'San Francisco, CA',
    remoteType: 'On-site',
    salary: '$220,000 – $260,000',
    postedAt: '5 days ago',
    skills: ['Technical Leadership', 'SOC 2', 'DevOps', 'Scaling'],
    isLive: false,
  },
];

export default async function JobsPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const initialQuery = typeof resolvedParams.q === 'string' ? resolvedParams.q : '';
  const { items: liveJobs } = await getPublicJobs();

  const normalizedJobs: DiscoveryJobItem[] =
    liveJobs.length > 0
      ? liveJobs.map((job) => ({
          id: job.id,
          slug: job.slug,
          title: job.title,
          companyName: job.company?.name || 'Confidential',
          companySlug: job.company?.slug,
          location: job.location || 'Remote',
          remoteType:
            job.remoteType === 'ONSITE'
              ? 'On-site'
              : job.remoteType === 'HYBRID'
                ? 'Hybrid'
                : 'Remote',
          salary:
            job.minSalary && job.maxSalary
              ? `$${job.minSalary.toLocaleString()} – $${job.maxSalary.toLocaleString()}`
              : undefined,
          postedAt: job.publishedAt ? new Date(job.publishedAt).toLocaleDateString() : 'Recent',
          skills: job.skills.map((s) => s.name),
          experienceLevel: job.experienceLevel,
          isLive: true,
        }))
      : SAMPLE_ROLES;

  return (
    <main className="container simple-page pb-20 space-y-8">
      <ScrollReveal>
        <PageHeader
          eyebrow="DISCOVERY PORTAL"
          title="Explore opportunities"
          description="Transparent requisitions with verified compensation ranges, explicit tech stacks, and explainable evidence alignment."
          actions={
            <Link href="/register">
              <Button
                variant="primary"
                className="flex items-center gap-1.5 font-semibold bg-[#6d1b30] hover:bg-[#4a0f1f] text-[#faf7f2] rounded-full px-5 py-2.5 transition-all active:scale-[0.975]"
              >
                <Sparkles className="w-4 h-4 text-[#e3c389]" />
                <span>Create Candidate Profile</span>
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </Link>
          }
        />
      </ScrollReveal>

      <JobsDiscoveryClient jobs={normalizedJobs} initialQuery={initialQuery} />
    </main>
  );
}
