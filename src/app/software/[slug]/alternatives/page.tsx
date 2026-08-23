import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getSoftwareBySlug, getRelatedSoftwareByCategory, ALL_SOFTWARE_PRODUCTS } from '@/domain/catalog-service';
import { VerifiedProductSeed } from '@/domain/seed-data';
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
    title: `Top ${prod.name} Alternatives & Competitors in 2026 (Free & Open Source)`,
    description: `Looking for the best ${prod.name} alternatives? Compare top-rated commercial competitors, free open-source SaaS replacements, pricing differences, and migration ease in 2026.`,
    alternates: {
      canonical: `${baseUrl}/software/${prod.slug}/alternatives`,
    },
    keywords: [
      `${prod.name} alternatives`,
      `alternative to ${prod.name}`,
      `best ${prod.name} alternative`,
      `free ${prod.name} alternative`,
      `${prod.name} competitors`,
      `programs like ${prod.name}`,
      `apps like ${prod.name}`,
      `open source ${prod.name} alternative`,
      `better than ${prod.name}`,
      `self-hosted ${prod.name} competitor`,
    ],
    openGraph: {
      title: `Top ${prod.name} Alternatives & Competitors (2026)`,
      description: `Compare verified alternatives and self-hosted open source SaaS replacements for ${prod.name}.`,
      url: `${baseUrl}/software/${prod.slug}/alternatives`,
      images: [
        {
          url: '/saas-decision.webp',
          width: 1200,
          height: 630,
          alt: `Best ${prod.name} Alternatives - SaaS Decision`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Top ${prod.name} Alternatives & Competitors (2026)`,
      description: `Compare verified alternatives and self-hosted open source SaaS replacements for ${prod.name}.`,
      images: [
        `${baseUrl}/api/og?slug=${prod.slug}&title=Best+${encodeURIComponent(prod.name)}+Alternatives`,
        `${baseUrl}/saas-decision.webp`,
      ],
    },
  };
}

export default async function AlternativesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const prod = getSoftwareBySlug(slug);
  if (!prod) notFound();

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.saasdecision.com';

  // Find competitors in same category
  const categoryAlternatives = ALL_SOFTWARE_PRODUCTS.filter(
    (p: VerifiedProductSeed) => p.slug !== prod.slug && p.categorySlug === prod.categorySlug
  );

  // Combine commercial and category alternatives
  const verifiedCommercial = prod.verifiedCommercialAlternatives || [];
  const openSourceAlts = prod.openSourceAlternatives || [];

  const relatedCategorySoftware = getRelatedSoftwareByCategory(
    prod.categorySlug,
    prod.categoryName,
    [prod.slug, ...categoryAlternatives.map((a) => a.slug)],
    6
  );

  // Structured Data: ItemList Schema (Google Listicle Carousel)
  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Best Alternatives to ${prod.name}`,
    description: `Top commercial and open-source alternatives to ${prod.name} for 2026.`,
    itemListElement: [
      ...verifiedCommercial.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: c.name,
        description: c.keyAdvantage,
        url: `${baseUrl}/software/${c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      })),
      ...openSourceAlts.map((oss, idx) => ({
        '@type': 'ListItem',
        position: verifiedCommercial.length + idx + 1,
        name: `${oss.name} (Open Source)`,
        description: oss.description,
        url: oss.githubUrl,
      })),
    ],
  };

  // Structured Data: FAQPage Schema
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `What is the best alternative to ${prod.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: verifiedCommercial.length > 0
            ? `The top-rated commercial alternatives to ${prod.name} are ${verifiedCommercial.map((c) => c.name).join(', ')}. Each provides verified feature parity and tailored workflows.`
            : `Top category alternatives in ${prod.categoryName} include ${categoryAlternatives.slice(0, 3).map((a) => a.name).join(', ')}.`,
        },
      },
      {
        '@type': 'Question',
        name: `Is there a free or open-source alternative to ${prod.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: openSourceAlts.length > 0
            ? `Yes, you can replace ${prod.name} with free open-source self-hosted solutions such as ${openSourceAlts.map((o) => o.name).join(', ')}, eliminating monthly recurring seat fees.`
            : `While there are few direct 1:1 open-source clones, several community-driven tools in ${prod.categoryName} offer self-hostable APIs.`,
        },
      },
      {
        '@type': 'Question',
        name: `Why are teams switching away from ${prod.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Common reasons for migrating from ${prod.name} include recurring per-seat subscription price increases, vendor lock-in, missing customized integrations, and a preference for 100% data ownership via self-hosting.`,
        },
      },
      {
        '@type': 'Question',
        name: `How do I migrate from ${prod.name} to another tool?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${prod.name} supports standard data export formats. Most verified competitors provide native 1-click import tools or open APIs to facilitate seamless data transition without downtime.`,
        },
      },
    ],
  };

  // BreadcrumbList Schema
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
        name: 'Alternatives',
        item: `${baseUrl}/software/${prod.slug}/alternatives`,
      },
    ],
  };

  return (
    <div className="space-y-10 max-w-6xl mx-auto pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav className="text-xs text-[#64748b] flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#2b00d9] transition">Home</Link>
        <span>»</span>
        <Link href={`/category/${prod.categorySlug}`} className="hover:text-[#2b00d9] transition">{prod.categoryName}</Link>
        <span>»</span>
        <Link href={`/software/${prod.slug}`} className="hover:text-[#2b00d9] transition">{prod.name}</Link>
        <span>»</span>
        <span className="text-[#0f172a] font-bold">Alternatives</span>
      </nav>

      {/* Hero */}
      <section className="bg-white border border-[#e2e8f0] rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
        <div className="flex flex-wrap justify-between items-start gap-2">
          <span className="text-xs font-bold uppercase tracking-wider bg-[#eef2ff] text-[#2b00d9] px-3 py-1 rounded-full border border-[#2b00d9]/20">
            Commercial &amp; Open-Source Replacement Index
          </span>
          <span className="text-xs font-semibold text-[#64748b] bg-[#f8fafc] px-3 py-1 rounded-full border border-[#e2e8f0]">
            Updated 2026 Guide
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0f172a] tracking-tight">
          Best {prod.name} Alternatives &amp; Competitors (2026)
        </h1>
        <p className="text-sm sm:text-base text-[#475569] max-w-3xl leading-relaxed font-medium">
          Looking for a better, cheaper, or self-hosted replacement for <strong>{prod.name}</strong>? Compare verified commercial competitors, free open-source software, pricing models, and migration friction.
        </p>
      </section>

      {/* Why Switch Section */}
      <section className="bg-gradient-to-r from-[#f8fafc] via-[#f1f5f9] to-[#f8fafc] border border-[#e2e8f0] rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] tracking-tight">
          Why Look for an Alternative to {prod.name}?
        </h2>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          While <strong>{prod.name}</strong> serves {prod.categoryName} workflows well, organizations evaluate alternatives for four primary reasons:
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2">
          <div className="bg-white border border-[#e2e8f0] p-4 rounded-2xl space-y-1.5 shadow-2xs">
            <span className="text-base">💰</span>
            <h3 className="text-xs font-black text-[#0f172a]">Lower Licensing Costs</h3>
            <p className="text-[11px] text-[#64748b]">Avoid steep per-seat price hikes by moving to fixed-rate or open-source solutions.</p>
          </div>
          <div className="bg-white border border-[#e2e8f0] p-4 rounded-2xl space-y-1.5 shadow-2xs">
            <span className="text-base">🔒</span>
            <h3 className="text-xs font-black text-[#0f172a]">100% Data Sovereignty</h3>
            <p className="text-[11px] text-[#64748b]">Self-host on your own infrastructure to comply with GDPR, HIPAA, and privacy standards.</p>
          </div>
          <div className="bg-white border border-[#e2e8f0] p-4 rounded-2xl space-y-1.5 shadow-2xs">
            <span className="text-base">⚡</span>
            <h3 className="text-xs font-black text-[#0f172a]">Custom Extensibility</h3>
            <p className="text-[11px] text-[#64748b]">Gain full code-level control and build bespoke workflows without vendor constraints.</p>
          </div>
          <div className="bg-white border border-[#e2e8f0] p-4 rounded-2xl space-y-1.5 shadow-2xs">
            <span className="text-base">🚀</span>
            <h3 className="text-xs font-black text-[#0f172a]">Better Feature Match</h3>
            <p className="text-[11px] text-[#64748b]">Select lightweight or modern competitors tailored specifically to your team size.</p>
          </div>
        </div>
      </section>

      {/* Direct Comparison Table */}
      <section className="bg-white border border-[#e2e8f0] rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-wrap justify-between items-center gap-2 border-b border-[#f1f5f9] pb-4">
          <div>
            <h2 className="text-xl font-extrabold text-[#0f172a]">Quick Comparison Matrix: {prod.name} vs Top Competitors</h2>
            <p className="text-xs text-[#64748b] mt-0.5">Verified pricing tiers, free tier availability, and head-to-head comparison links</p>
          </div>
          <span className="text-xs text-[#16a34a] font-bold bg-[#f0fdf4] px-3 py-1 rounded-full border border-[#86efac]">
            ✓ Verified 2026 Data
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-[#64748b] font-bold uppercase tracking-wider">
                <th className="p-4 rounded-l-xl">Software</th>
                <th className="p-4">Starting Price</th>
                <th className="p-4">Free Tier</th>
                <th className="p-4">Type</th>
                <th className="p-4">Key Advantage</th>
                <th className="p-4 rounded-r-xl">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9] font-semibold text-[#0f172a]">
              {/* Original Product Row */}
              <tr className="bg-[#eef2ff]/60">
                <td className="p-4">
                  <span className="font-extrabold text-sm block">{prod.name} <span className="text-[10px] text-[#2b00d9] font-black bg-[#eef2ff] px-1.5 py-0.5 rounded border border-[#c7d2fe] ml-1">Current</span></span>
                  <span className="text-[10px] text-[#64748b]">{prod.categoryName}</span>
                </td>
                <td className="p-4 text-[#16a34a] font-bold">
                  {prod.pricing[0]?.freeTier && prod.pricing[0]?.basePrice === 0 ? 'Free' : `$${prod.pricing[0]?.basePrice ?? 0}/mo`}
                </td>
                <td className="p-4">{prod.pricing.some((p) => p.freeTier) ? '✓ Available' : '✕ Paid Only'}</td>
                <td className="p-4"><span className="text-[10px] bg-[#f1f5f9] text-[#475569] px-2 py-0.5 rounded font-bold">Commercial SaaS</span></td>
                <td className="p-4 text-xs text-[#64748b]">{prod.shortDescription}</td>
                <td className="p-4">
                  <Link
                    href={`/software/${prod.slug}`}
                    className="inline-block bg-white border border-[#2b00d9] text-[#2b00d9] px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-[#2b00d9] hover:text-white transition"
                  >
                    Review ↗
                  </Link>
                </td>
              </tr>

              {/* Verified Commercial Alternatives */}
              {verifiedCommercial.map((alt) => {
                const altSlug = alt.slug || alt.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                return (
                  <tr key={alt.name} className="hover:bg-[#f8fafc]">
                    <td className="p-4">
                      <span className="font-bold text-sm block">{alt.name}</span>
                      <span className="text-[10px] text-[#16a34a] font-extrabold">{alt.featureParity} Feature Parity</span>
                    </td>
                    <td className="p-4 text-[#16a34a] font-bold">{alt.startingPrice}</td>
                    <td className="p-4">{alt.freeTier ? '✓ Available' : '✕ Paid Only'}</td>
                    <td className="p-4"><span className="text-[10px] bg-[#eef2ff] text-[#2b00d9] px-2 py-0.5 rounded font-bold">Commercial Alt</span></td>
                    <td className="p-4 text-xs text-[#475569]">{alt.keyAdvantage}</td>
                    <td className="p-4 space-x-1.5 whitespace-nowrap">
                      <Link
                        href={`/compare/${prod.slug}-vs-${altSlug}`}
                        className="inline-block bg-[#2b00d9] text-white px-2.5 py-1.5 rounded-lg text-xs font-bold hover:bg-[#1f00a8] transition shadow-xs"
                      >
                        Compare ↗
                      </Link>
                    </td>
                  </tr>
                );
              })}

              {/* Category Peer Alternatives */}
              {categoryAlternatives.slice(0, 4).map((alt: VerifiedProductSeed) => (
                <tr key={alt.slug} className="hover:bg-[#f8fafc]">
                  <td className="p-4">
                    <span className="font-bold text-sm block">{alt.name}</span>
                    <span className="text-[10px] text-[#64748b]">{alt.categoryName}</span>
                  </td>
                  <td className="p-4 text-[#16a34a] font-bold">
                    {alt.pricing[0]?.freeTier && alt.pricing[0]?.basePrice === 0 ? 'Free' : `$${alt.pricing[0]?.basePrice ?? 0}/mo`}
                  </td>
                  <td className="p-4">{alt.pricing.some((p) => p.freeTier) ? '✓ Available' : '✕ Paid Only'}</td>
                  <td className="p-4"><span className="text-[10px] bg-[#f1f5f9] text-[#475569] px-2 py-0.5 rounded font-bold">Competitor</span></td>
                  <td className="p-4 text-xs text-[#475569] line-clamp-1">{alt.shortDescription}</td>
                  <td className="p-4 space-x-1.5 whitespace-nowrap">
                    <Link
                      href={`/compare/${prod.slug}-vs-${alt.slug}`}
                      className="inline-block bg-[#2b00d9] text-white px-2.5 py-1.5 rounded-lg text-xs font-bold hover:bg-[#1f00a8] transition shadow-xs"
                    >
                      Compare ↗
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Open-Source Self-Hosted Alternatives Section */}
      {openSourceAlts.length > 0 && (
        <section className="bg-gradient-to-br from-[#faf5ff] to-[#f3e8ff] border border-[#e9d5ff] rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-[#e9d5ff] pb-4">
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider bg-[#9333ea] text-white px-2.5 py-0.5 rounded-full shadow-2xs">
                Zero Monthly Subscription Fees
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] mt-1.5">
                Top Open-Source Alternatives to {prod.name}
              </h2>
            </div>
            <Link
              href={`/software/${prod.slug}/open-source`}
              className="text-xs font-black text-[#9333ea] hover:underline bg-white px-3 py-1.5 rounded-xl border border-[#e9d5ff] shadow-2xs"
            >
              Self-Hosting Guide ↗
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {openSourceAlts.map((oss, idx) => (
              <div key={idx} className="bg-white border border-[#e9d5ff] p-5 rounded-2xl space-y-3 shadow-sm flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <h3 className="font-extrabold text-base text-[#0f172a]">{oss.name}</h3>
                    {oss.stars && (
                      <span className="text-xs font-extrabold text-[#9333ea] bg-[#f3e8ff] px-2 py-0.5 rounded-full border border-[#d8b4fe]">
                        ⭐ {oss.stars}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {oss.description}
                  </p>
                </div>
                <div className="pt-2 border-t border-[#f1f5f9] flex justify-between items-center">
                  <span className="text-[10px] text-[#16a34a] font-black uppercase">100% Free &amp; Open Source</span>
                  <a
                    href={oss.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-black text-[#2b00d9] hover:underline"
                  >
                    GitHub Repo ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Alternative Cards Grid */}
      <section className="space-y-6">
        <h2 className="text-xl sm:text-2xl font-black text-[#0f172a]">Detailed Breakdown of Recommended Replacements</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {categoryAlternatives.slice(0, 6).map((alt: VerifiedProductSeed) => (
            <div key={alt.slug} className="bg-white border border-[#e2e8f0] p-6 rounded-3xl space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#2b00d9] bg-[#eef2ff] px-2.5 py-0.5 rounded-full border border-[#2b00d9]/20">
                      Verified Alternative
                    </span>
                    <h3 className="text-xl font-extrabold text-[#0f172a] mt-1">{alt.name}</h3>
                  </div>
                  <span className="text-sm font-extrabold text-[#16a34a]">
                    {alt.pricing[0]?.freeTier && alt.pricing[0]?.basePrice === 0 ? 'Free Plan Available' : `From $${alt.pricing[0]?.basePrice ?? 0}/mo`}
                  </span>
                </div>

                <p className="text-xs text-[#475569] leading-relaxed font-medium">
                  {alt.summary || alt.shortDescription}
                </p>
              </div>

              <div className="pt-3 flex flex-wrap justify-between items-center gap-2 border-t border-[#f1f5f9]">
                <Link
                  href={`/compare/${prod.slug}-vs-${alt.slug}`}
                  className="text-xs text-[#2b00d9] font-bold hover:underline"
                >
                  Compare {prod.name} vs {alt.name} ↗
                </Link>
                <Link
                  href={`/software/${alt.slug}`}
                  className="bg-[#2b00d9] hover:bg-[#1f00a8] text-white font-bold text-xs px-4 py-2 rounded-xl transition"
                >
                  Read {alt.name} Review ↗
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* On-Page FAQ Section */}
      <section className="bg-white border border-[#e2e8f0] rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="border-b border-[#f1f5f9] pb-4">
          <span className="text-[10px] uppercase font-bold text-[#2b00d9] bg-[#eef2ff] px-2.5 py-0.5 rounded-full border border-[#2b00d9]/20">
            Frequently Asked Questions
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f172a] tracking-tight mt-1">
            Questions About {prod.name} Alternatives
          </h2>
        </div>

        <div className="space-y-4">
          {faqJsonLd.mainEntity.map((faq, index) => (
            <div key={index} className="bg-[#f8fafc] border border-[#e2e8f0] p-5 rounded-2xl space-y-2">
              <h3 className="text-sm font-extrabold text-[#0f172a]">{faq.name}</h3>
              <p className="text-xs text-[#475569] leading-relaxed font-medium">{faq.acceptedAnswer.text}</p>
            </div>
          ))}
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
