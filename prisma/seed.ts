import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  TELECALLER_REASONING,
  SALES_OFFICER_REASONING,
  BDO_REASONING,
  SOFTWARE_DEV_REASONING,
  HR_REASONING,
  type ReasoningMcq,
} from "./reasoning-banks";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Strongmate Chemicals Hiring & 20-MCQ Examination Portal...");

  const adminPasswordHash = await bcrypt.hash("Strongmate@2026", 10);
  await prisma.adminUser.upsert({
    where: { email: "admin@strongmatechemicals.com" },
    update: {},
    create: {
      email: "admin@strongmatechemicals.com",
      name: "HR & Recruitment Administrator",
      passwordHash: adminPasswordHash,
      role: "SUPER_ADMIN",
    },
  });

  const futureDeadline = new Date("2027-03-31T23:59:59.000Z");

  const positionsData: Array<{
    slug: string;
    title: string;
    department: string;
    locations: string;
    experience: string;
    qualification: string;
    preference: string | null;
    summary: string;
    responsibilities: string[];
    requirements: string[];
    deadline: Date;
    sortOrder: number;
    examTitle: string;
    examInstructions: string;
    reasoningBank: ReasoningMcq[];
  }> = [
    {
      slug: "telecaller-customer-support-sales",
      title: "Telecaller (Customer Support & Sales)",
      department: "Customer Support & Inside Sales",
      locations: "Balasore, Odisha",
      experience: "1+ Years",
      qualification: "+2 / Any Graduate",
      preference: "Female Candidates Preferred",
      summary:
        "Handle inbound and outbound customer calls, explain Strongmate & Qlumate products, qualify leads, and support regional sales from our Balasore hub.",
      responsibilities: [
        "Handle inbound and outbound customer calls.",
        "Explain company products.",
        "Respond to customer enquiries.",
        "Generate and qualify leads.",
        "Maintain customer records.",
        "Support sales activities.",
      ],
      requirements: [
        "Good English and Hindi communication.",
        "Customer handling skills.",
        "Basic computer knowledge.",
        "CRM knowledge is an advantage.",
      ],
      deadline: futureDeadline,
      sortOrder: 1,
      examTitle: "Telecaller – Reasoning MCQ Examination (20 Marks)",
      examInstructions:
        "Answer all 20 Reasoning Multiple Choice Questions within 30 minutes. Each question carries 1 mark (Total: 20 Marks). Your score and Selected/Rejected result will appear on your dashboard after Admin approval.",
      reasoningBank: TELECALLER_REASONING,
    },
    {
      slug: "sales-officer-construction-chemicals",
      title: "Sales Officer (Construction Chemicals)",
      department: "Field Sales & Channel Distribution",
      locations: "Balasore, Rourkela, Indore, Guntur, Kanpur, Assam and Patna",
      experience: "2–5 Years",
      qualification: "Any Graduate / Civil Engineers",
      preference: null,
      summary:
        "Drive dealer onboarding, contractor engagement, product demonstrations, and territory sales targets for Strongmate Chemicals & Qlumate waterproofing.",
      responsibilities: [
        "Identify new dealers and contractors.",
        "Generate business opportunities.",
        "Promote construction chemical products.",
        "Conduct product demonstrations.",
        "Manage customer relationships.",
        "Achieve sales targets.",
      ],
      requirements: [
        "Field sales experience.",
        "Negotiation and communication skills.",
        "Knowledge of construction materials.",
        "Business development capabilities.",
      ],
      deadline: futureDeadline,
      sortOrder: 2,
      examTitle: "Sales Officer – Reasoning MCQ Examination (20 Marks)",
      examInstructions:
        "Answer all 20 Reasoning Multiple Choice Questions within 30 minutes. Each question carries 1 mark (Total: 20 Marks). Your score and Selected/Rejected result will appear on your dashboard after Admin approval.",
      reasoningBank: SALES_OFFICER_REASONING,
    },
    {
      slug: "business-development-officer-bdo",
      title: "Business Development Officer (BDO)",
      department: "Strategic Business Development",
      locations: "Guwahati, Assam",
      experience: "5+ Years",
      qualification: "Graduate / MBA",
      preference: null,
      summary:
        "Lead regional market expansion, institutional partnerships, key account management, and channel revenue growth across Guwahati and North-East India.",
      responsibilities: [
        "Develop business strategies.",
        "Identify new market opportunities.",
        "Build institutional partnerships.",
        "Manage key accounts.",
        "Develop regional sales opportunities.",
        "Support revenue growth.",
      ],
      requirements: [
        "Leadership and management skills.",
        "Business development experience.",
        "Strong negotiation skills.",
        "Strategic thinking.",
        "Experience in construction-related sales.",
      ],
      deadline: futureDeadline,
      sortOrder: 3,
      examTitle: "BDO – Reasoning MCQ Examination (20 Marks)",
      examInstructions:
        "Answer all 20 Reasoning Multiple Choice Questions within 30 minutes. Each question carries 1 mark (Total: 20 Marks). Your score and Selected/Rejected result will appear on your dashboard after Admin approval.",
      reasoningBank: BDO_REASONING,
    },
    {
      slug: "software-developer",
      title: "Software Developer",
      department: "Information Technology & Digital Transformation",
      locations: "As decided by company administration.",
      experience: "As per company requirements.",
      qualification: "BCA / MCA / B.Tech / B.Sc Computer Science or equivalent.",
      preference: null,
      summary:
        "Build and maintain Strongmate Chemicals' websites, web applications, databases, and REST APIs to power company-wide digital operations.",
      responsibilities: [
        "Develop and maintain company websites.",
        "Build web applications and internal business software.",
        "Manage databases and APIs.",
        "Develop responsive user interfaces.",
        "Maintain and improve existing software.",
        "Implement security and performance improvements.",
      ],
      requirements: [
        "HTML, CSS and JavaScript.",
        "React or similar frontend technology.",
        "PHP / Node.js or equivalent backend technology.",
        "MySQL or other database systems.",
        "REST APIs, Git, and debugging skills.",
      ],
      deadline: futureDeadline,
      sortOrder: 4,
      examTitle: "Software Developer – Reasoning MCQ Examination (20 Marks)",
      examInstructions:
        "Answer all 20 Logical & Algorithmic Reasoning Multiple Choice Questions within 30 minutes. Each question carries 1 mark (Total: 20 Marks). Your score and Selected/Rejected result will appear on your dashboard after Admin approval.",
      reasoningBank: SOFTWARE_DEV_REASONING,
    },
    {
      slug: "hr-executive-recruitment-operations",
      title: "HR Executive (Recruitment & Operations)",
      department: "Human Resources",
      locations: "Bhubaneswar / Balasore, Odisha",
      experience: "1–3 Years",
      qualification: "BBA / MBA (HR) or Any Graduate with HR Experience",
      preference: null,
      summary:
        "Manage talent acquisition, candidate screening, onboarding, attendance coordination, and HR operations across Strongmate Chemicals offices and plants.",
      responsibilities: [
        "Screen resumes, schedule interviews, and coordinate online assessments.",
        "Maintain candidate pipelines and employee onboarding documentation.",
        "Support attendance tracking, payroll inputs, and HR records.",
        "Coordinate employee induction and policy compliance.",
      ],
      requirements: [
        "Strong interpersonal, written, and verbal communication skills.",
        "Knowledge of recruitment lifecycle and HR operations.",
        "Proficiency in MS Excel and HR documentation.",
        "Understanding of basic Indian labour compliance.",
      ],
      deadline: futureDeadline,
      sortOrder: 5,
      examTitle: "HR Executive – Reasoning MCQ Examination (20 Marks)",
      examInstructions:
        "Answer all 20 Verbal & Analytical Reasoning Multiple Choice Questions within 30 minutes. Each question carries 1 mark (Total: 20 Marks). Your score and Selected/Rejected result will appear on your dashboard after Admin approval.",
      reasoningBank: HR_REASONING,
    },
  ];

  for (const pos of positionsData) {
    const job = await prisma.jobPosition.upsert({
      where: { slug: pos.slug },
      update: {
        title: pos.title,
        department: pos.department,
        locations: pos.locations,
        experience: pos.experience,
        qualification: pos.qualification,
        preference: pos.preference,
        summary: pos.summary,
        responsibilities: JSON.stringify(pos.responsibilities),
        requirements: JSON.stringify(pos.requirements),
        sortOrder: pos.sortOrder,
      },
      create: {
        slug: pos.slug,
        title: pos.title,
        department: pos.department,
        locations: pos.locations,
        experience: pos.experience,
        qualification: pos.qualification,
        preference: pos.preference,
        summary: pos.summary,
        responsibilities: JSON.stringify(pos.responsibilities),
        requirements: JSON.stringify(pos.requirements),
        deadline: pos.deadline,
        isActive: true,
        sortOrder: pos.sortOrder,
      },
    });

    const existingExam = await prisma.examConfig.findUnique({
      where: { positionId: job.id },
      include: { _count: { select: { attempts: true } } },
    });

    if (!existingExam) {
      await prisma.examConfig.create({
        data: {
          positionId: job.id,
          title: pos.examTitle,
          instructions: pos.examInstructions,
          durationMinutes: 30,
          totalMarks: 20,
          randomizeQuestions: false,
          isActive: true,
          questions: {
            create: pos.reasoningBank.map((q, idx) => ({
              questionText: q.questionText,
              optionsJson: JSON.stringify(q.options),
              correctOption: q.correctOption,
              marks: 1,
              sortOrder: idx + 1,
              isActive: true,
            })),
          },
        },
      });
    } else if (existingExam._count.attempts === 0) {
      await prisma.examConfig.update({
        where: { id: existingExam.id },
        data: {
          title: pos.examTitle,
          instructions: pos.examInstructions,
          durationMinutes: 30,
          totalMarks: 20,
        },
      });
      await prisma.examQuestion.deleteMany({
        where: { examConfigId: existingExam.id },
      });
      await prisma.examQuestion.createMany({
        data: pos.reasoningBank.map((q, idx) => ({
          examConfigId: existingExam.id,
          questionText: q.questionText,
          optionsJson: JSON.stringify(q.options),
          correctOption: q.correctOption,
          marks: 1,
          sortOrder: idx + 1,
          isActive: true,
        })),
      });
    }
  }

  const candidateCount = await prisma.candidate.count();
  if (candidateCount === 0) {
    const candPass = await bcrypt.hash("Candidate@2026", 10);
    await prisma.candidate.create({
      data: {
        candidateCode: "SMC-CAND-2026-0001",
        fullName: "Aarav Mohanty",
        email: "candidate@strongmatechemicals.com",
        mobile: "9876543210",
        passwordHash: candPass,
        state: "Odisha",
        city: "Bhubaneswar",
      },
    });
  }

  console.log("Seed completed: 5 positions, 100 unique reasoning MCQs (20/position, 20 marks).");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
