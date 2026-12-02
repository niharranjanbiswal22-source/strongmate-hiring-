import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CareerAssistantWidget } from "@/components/CareerAssistantWidget";
import { HomeCareersShowcase } from "@/components/HomeCareersShowcase";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CareersPage() {
  const jobsRaw = await prisma.jobPosition.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const jobs = jobsRaw.map((j) => ({
    id: j.id,
    slug: j.slug,
    title: j.title,
    department: j.department,
    locations: j.locations,
    experience: j.experience,
    qualification: j.qualification,
    preference: j.preference,
    summary: j.summary,
    responsibilities: safeJsonParse<string[]>(j.responsibilities, []),
    requirements: safeJsonParse<string[]>(j.requirements, []),
    deadline: j.deadline.toISOString(),
  }));

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1">
        <HomeCareersShowcase
          jobs={jobs}
          headingPrefix="Current"
          headingHighlight="Careers"
          headingSuffix="Openings"
        />
      </main>
      <Footer />
      <CareerAssistantWidget />
    </div>
  );
}
