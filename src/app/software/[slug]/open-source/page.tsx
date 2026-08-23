import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getSoftwareBySlug, getRelatedSoftwareByCategory } from '@/domain/catalog-service';
import RelatedSoftwareByCategory from '@/components/software/RelatedSoftwareByCategory';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prod = getSoftwareBySlug(slug);
  if (!prod) return {};

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.saasdecision.com';

  return {
    title: `Is ${prod.name} Open Source? Top Self-Hosted Alternatives (2026)`,
    description: `Find out if ${prod.name} is open source and explore verified self-hosted replacements with GitHub stars, Docker guides, and zero monthly subscription fees.`,
    alternates: {
      canonical: `${baseUrl}/software/${prod.slug}/open-source`,
    },
    keywords: [
      `is ${prod.name} open source`,
      `open source ${prod.name} alternative`,
      `self host ${prod.name}`,
      `${prod.name} self hosted`,
      `${prod.name} github`,
      `free ${prod.name} open source`,
      `${prod.name} alternatives`,
      `open source SaaS solutions`,
    ],
    openGraph: {
      title: `Is ${prod.name} Open Source? Top Self-Hosted Alternatives (2026)`,
      description: `Verified self-hostable open-source alternatives to ${prod.name} offering 100% data sovereignty and zero seat fees.`,
      url: `${baseUrl}/software/${prod.slug}/open-source`,
      images: [
        {
          url: '/saas-decision.webp',
          width: 1200,
          height: 630,
          alt: `Top Open Source ${prod.name} Alternatives - SaaS Decision`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Is ${prod.name} Open Source? Top Self-Hosted Alternatives (2026)`,
      description: `Verified self-hostable open-source alternatives to ${prod.name} offering 100% data sovereignty and zero seat fees.`,
      images: [
        `${baseUrl}/api/og?slug=${prod.slug}&title=Open+Source+${encodeURIComponent(prod.name)}+Alternatives`,
        `${baseUrl}/saas-decision.webp`,
      ],
    },
  };
}

export default async function OpenSourcePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prod = getSoftwareBySlug(slug);
  if (!prod) notFound();

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.saasdecision.com';

  const relatedCategorySoftware = getRelatedSoftwareByCategory(
    prod.categorySlug,
    prod.categoryName,
    [prod.slug],
    6
  );

  const topOss = prod.openSourceAlternatives?.[0];
  const dockerComposeSnippet = `version: '3.8'
services:
  ${topOss ? topOss.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'app'}:
    image: ${topOss ? `${topOss.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}:latest` : 'postgres:16-alpine'}
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:secret@db:5432/${prod.slug.replace(/[^a-z0-9]+/g, '_')}
    depends_on:
      - db
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      - POSTGRES_PASSWORD=secret
volumes:
  pgdata:`;

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Is ${prod.name} open source?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `No, ${prod.name} is proprietary commercial SaaS. However, verified open-source self-hostable alternatives exist including ${prod.openSourceAlternatives?.map((o) => o.name).join(', ') || 'community projects'}.`,
        },
      },
      {
        '@type': 'Question',
        name: `How do I self-host an alternative to ${prod.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `You can self-host ${topOss?.name || 'an open-source replacement'} on any VPS (such as Hostinger or DigitalOcean starting at $4-$5/month) using Docker Compose for 100% data sovereignty and zero monthly subscription fees.`,
        },
      },
      {
        '@type': 'Question',
        name: `What are the benefits of self-hosting ${topOss?.name || 'an open-source alternative'}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Self-hosting eliminates recurring per-seat fees, keeps all sensitive customer data within your own infrastructure, and gives full code-level freedom for customizations.`,
        },
      },
    ],
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: prod.categoryName,
        item: `${baseUrl}/category/${prod.categorySlug}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: prod.name,
        item: `${baseUrl}/software/${prod.slug}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: 'Open Source',
        item: `${baseUrl}/software/${prod.slug}/open-source`,
      },
    ],
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav className="text-xs text-[#64748b] flex items-center gap-2">
        <Link href="/" className="hover:text-[#2b00d9] transition">Home</Link>
        <span>»</span>
        <Link href={`/software/${prod.slug}`} className="hover:text-[#2b00d9] transition">{prod.name}</Link>
        <span>»</span>
        <span className="text-[#0f172a] font-bold">Open-Source Alternatives</span>
      </nav>

      {/* Header */}
      <div className="border-b border-[#e2e8f0] pb-6 space-y-2">
        <span className="text-[10px] uppercase font-bold tracking-wider bg-[#f3e8ff] text-[#9333ea] px-3 py-1 rounded-full border border-[#9333ea]/20">
          Self-Hosted Intent
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold text-[#0f172a] tracking-tight">
          Accurate Open-Source Alternatives to {prod.name}
        </h1>
        <p className="text-sm font-medium text-[#475569]">
          Verified self-hostable open-source software projects offering zero monthly subscription fees and 100% data sovereignty.
        </p>
      </div>

      {/* Feasibility Summary */}
      <div className="bg-white border border-[#e2e8f0] rounded-3xl p-8 space-y-4 shadow-sm">
        <h3 className="text-lg font-bold text-[#0f172a]">{prod.name} Self-Hosting Feasibility</h3>
        <p className="text-sm font-medium text-[#475569] leading-relaxed">
          {prod.name} has an Open-Source Maturity score of <strong className="text-[#9333ea]">{prod.assessment.openSourceMaturity}/5</strong> and Infrastructure Complexity of <strong className="text-[#9333ea]">{prod.assessment.infrastructureComplexity}/5</strong>.
        </p>

        <div className="grid gap-4 sm:grid-cols-2 pt-2">
          <div className="bg-[#f8fafc] p-5 rounded-2xl border border-[#e2e8f0] space-y-1">
            <span className="text-[10px] text-[#64748b] font-bold uppercase">Recommended Deployment Stack</span>
            <p className="text-sm font-bold text-[#0f172a]">Docker Compose / Kubernetes / PostgreSQL / Hetzner</p>
          </div>
          <div className="bg-[#f8fafc] p-5 rounded-2xl border border-[#e2e8f0] space-y-1">
            <span className="text-[10px] text-[#64748b] font-bold uppercase">Estimated Monthly Hosting</span>
            <p className="text-sm font-bold text-[#16a34a]">$5 - $25 / month VPS hosting</p>
          </div>
        </div>
      </div>

      {/* Verified Open Source List */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-[#0f172a]">Verified Open-Source Repositories</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {prod.openSourceAlternatives && prod.openSourceAlternatives.length > 0 ? (
            prod.openSourceAlternatives.map((os, idx) => {
              const osSlug = os.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
              return (
                <div key={idx} className="bg-white border border-[#e2e8f0] p-6 rounded-3xl space-y-4 shadow-sm flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-bold text-[#9333ea] uppercase">Verified Repository</span>
                        <h3 className="text-xl font-extrabold text-[#0f172a] mt-0.5">{os.name}</h3>
                      </div>
                      <span className="text-xs bg-[#f3e8ff] text-[#6b21a8] px-3 py-1 rounded-full font-bold">
                        {os.stars}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed font-medium pt-1">{os.description}</p>
                  </div>

                  <div className="pt-3 flex flex-wrap justify-between items-center gap-2 border-t border-[#e2e8f0]">
                    <Link
                      href={`/open-source/${osSlug}`}
                      className="text-xs font-bold text-[#9333ea] hover:underline"
                    >
                      {os.name} Deep Dive →
                    </Link>
                    <a
                      href={os.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-[#9333ea] hover:bg-[#7e22ce] text-white font-bold text-xs px-4 py-2 rounded-xl transition shadow-sm"
                    >
                      View GitHub ↗
                    </a>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-white border border-[#e2e8f0] p-6 rounded-3xl space-y-3 sm:col-span-2 shadow-sm">
              <h3 className="text-lg font-extrabold text-[#0f172a]">Open-{prod.name} Project</h3>
              <p className="text-xs text-[#475569] leading-relaxed font-medium">Self-hostable community alternative software with complete control over your data.</p>
            </div>
          )}
        </div>
      </section>

      {/* Quickstart Docker Compose Template */}
      <section className="bg-[#0f172a] text-white rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#818cf8] tracking-wider">
              Self-Host Quickstart
            </span>
            <h3 className="text-lg font-black">Docker Compose Template for {topOss?.name || 'Open-Source Alternative'}</h3>
          </div>
          <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2.5 py-1 rounded">docker-compose.yml</span>
        </div>
        <pre className="text-xs font-mono bg-slate-900/90 p-4 rounded-2xl overflow-x-auto text-emerald-400 border border-slate-800 leading-relaxed">
          <code>{dockerComposeSnippet}</code>
        </pre>
        <p className="text-xs text-slate-400">
          Save this as <code className="text-indigo-300">docker-compose.yml</code> on your VPS and run <code className="text-indigo-300">docker compose up -d</code> to launch.
        </p>
      </section>

      {/* Self-Hosting VPS Provider Recommendation Guide */}
      <section className="bg-gradient-to-br from-white to-[#f8fafc] border border-[#e2e8f0] rounded-3xl p-8 space-y-6 shadow-sm">
        <div className="border-b border-[#e2e8f0] pb-4">
          <span className="text-[10px] uppercase font-extrabold tracking-wider bg-[#eef2ff] text-[#2b00d9] px-3 py-1 rounded-full border border-[#2b00d9]/20">
            Hosting Setup Guide
          </span>
          <h2 className="text-2xl font-extrabold text-[#0f172a] tracking-tight mt-2">
            Recommended VPS Servers for Self-Hosting
          </h2>
          <p className="text-xs text-[#64748b] font-medium mt-1">
            To self-host open-source alternatives to {prod.name}, you need a Virtual Private Server (VPS) with 100% root access, Docker support, and dedicated IPv4 addresses.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {/* Hostinger */}
          <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 space-y-4 shadow-sm flex flex-col justify-between hover:border-[#2b00d9]/30 transition">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-lg text-[#0f172a]">Hostinger VPS</span>
                <span className="text-[10px] bg-[#f0fdf4] text-[#16a34a] font-extrabold px-2.5 py-0.5 rounded-full border border-[#86efac]">
                  ★ Best Value
                </span>
              </div>
              <p className="text-xs text-[#475569] font-medium leading-relaxed">
                Ultra-fast KVM VPS with NVMe storage, 1-click Docker deployment, automatic weekly backups, and global server locations.
              </p>
              <div className="text-xs space-y-1 font-semibold text-[#334155] pt-1">
                <div className="flex items-center gap-1.5 text-[#16a34a]">✓ NVMe SSD Storage</div>
                <div className="flex items-center gap-1.5 text-[#16a34a]">✓ 1-Click Docker Templates</div>
                <div className="flex items-center gap-1.5 text-[#16a34a]">✓ Starting at $4.99/mo</div>
              </div>
            </div>

            <a
              href="https://hostinger.in/cloud-hosting"
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="block w-full text-center bg-[#2b00d9] hover:bg-[#1f00a8] text-white font-bold text-xs py-3 rounded-xl transition shadow-md shadow-[#2b00d9]/20"
            >
              Deploy on Hostinger ↗
            </a>
          </div>

          {/* DigitalOcean */}
          <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 space-y-4 shadow-sm flex flex-col justify-between hover:border-[#0069ff]/30 transition">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-lg text-[#0f172a] shrink-0">DigitalOcean</span>
                <span className="text-[10px] bg-[#eef2ff] text-[#0069ff] font-extrabold px-2.5 py-0.5 rounded-full border border-[#93c5fd] whitespace-nowrap shrink-0">
                  Dev Standard
                </span>
              </div>
              <p className="text-xs text-[#475569] font-medium leading-relaxed">
                Developer-first Droplets with 1-click App Marketplace for Docker, PostgreSQL, and instant cloud scaling.
              </p>
              <div className="text-xs space-y-1 font-semibold text-[#334155] pt-1">
                <div className="flex items-center gap-1.5 text-[#16a34a]">✓ 1-Click Marketplace Apps</div>
                <div className="flex items-center gap-1.5 text-[#16a34a]">✓ Predictable Monthly Billing</div>
                <div className="flex items-center gap-1.5 text-[#16a34a]">✓ Starting at $4.00/mo</div>
              </div>
            </div>

            <a
              href="https://www.digitalocean.com"
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="block w-full text-center bg-[#0069ff] hover:bg-[#0052cc] text-white font-bold text-xs py-3 rounded-xl transition shadow-md shadow-[#0069ff]/20"
            >
              Deploy on DigitalOcean ↗
            </a>
          </div>

          {/* Hosting.com */}
          <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 space-y-4 shadow-sm flex flex-col justify-between hover:border-[#d97706]/30 transition">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-lg text-[#0f172a]">Hosting.com</span>
                <span className="text-[10px] bg-[#fffbeb] text-[#d97706] font-extrabold px-2.5 py-0.5 rounded-full border border-[#fde68a]">
                  Enterprise Cloud
                </span>
              </div>
              <p className="text-xs text-[#475569] font-medium leading-relaxed">
                High-availability managed cloud hosting with 99.99% uptime SLAs, enterprise security, and 24/7 dedicated support.
              </p>
              <div className="text-xs space-y-1 font-semibold text-[#334155] pt-1">
                <div className="flex items-center gap-1.5 text-[#16a34a]">✓ 99.99% Uptime Guarantee</div>
                <div className="flex items-center gap-1.5 text-[#16a34a]">✓ Enterprise DDoS Mitigation</div>
                <div className="flex items-center gap-1.5 text-[#16a34a]">✓ Dedicated Managed VPS</div>
              </div>
            </div>

            <a
              href="https://hosting.com"
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="block w-full text-center bg-[#0f172a] hover:bg-[#1e293b] text-white font-bold text-xs py-3 rounded-xl transition shadow-md"
            >
              Explore Hosting.com ↗
            </a>
          </div>
        </div>
      </section>

      {/* Category Related Software Section */}
      <RelatedSoftwareByCategory
        categoryName={prod.categoryName}
        categorySlug={prod.categorySlug}
        relatedProducts={relatedCategorySoftware}
        currentProductName={prod.name}
        currentProductSlug={prod.slug}
      />
    </div>
  );
}
