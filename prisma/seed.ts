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
  console.log("Seeding Strongmate Chemicals Hiring & Examination Portal...");

  // 1. Seed Super Admin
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
    assignment: {
      title: string;
      instructions: string;
      rubric: Array<{ title: string; maxMarks: number; description: string }>;
    };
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
        "Serve as the first point of voice contact for Strongmate Chemicals & Qlumate customers, handle inbound/outbound calls, explain waterproofing and construction chemical solutions, qualify leads, and support regional sales operations from our Balasore hub.",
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
      examTitle: "Telecaller – Reasoning & Aptitude Online Exam (20 MCQs)",
      examInstructions:
        "Complete all 20 Reasoning & Aptitude Multiple Choice Questions within 30 minutes. Each question carries 1 mark (Total: 20 Marks). Answers are automatically evaluated, and your Practical Assignment carries a separate 20 marks.",
      reasoningBank: TELECALLER_REASONING,
      assignment: {
        title: "Customer Conversation Script – Strongmate Waterproofing Product",
        instructions:
          "Prepare a professional customer conversation script (inbound or outbound call) for explaining a Strongmate / Qlumate waterproofing product (such as Qlumate Black Guard, White Guard, or Cool Coating) to a potential customer (homeowner, contractor, or dealer). Include greeting, needs discovery, product explanation, objection handling (e.g., price or competitor comparison), and closing with a follow-up action.",
        rubric: [
          { title: "Communication quality", maxMarks: 5, description: "Clarity, tone, politeness, and bilingual/conversational flow." },
          { title: "Product explanation", maxMarks: 5, description: "Accurate explanation of waterproofing benefits and usage." },
          { title: "Customer handling", maxMarks: 5, description: "Needs discovery, empathy, and effective objection resolution." },
          { title: "Professional presentation", maxMarks: 5, description: "Well-structured script formatting and clear call-to-action." },
        ],
      },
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
        "Drive dealer onboarding, contractor engagement, product demonstrations, and territory revenue targets for Strongmate Chemicals and Qlumate waterproofing solutions across key regional markets.",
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
      examTitle: "Sales Officer – Commercial & Analytical Reasoning Exam (20 MCQs)",
      examInstructions:
        "Complete all 20 Reasoning & Quantitative Multiple Choice Questions within 30 minutes. Each question carries 1 mark (Total: 20 Marks). Your separate Practical Assignment carries 20 marks.",
      reasoningBank: SALES_OFFICER_REASONING,
      assignment: {
        title: "Market Entry Sales Strategy – Dealers & Contractors",
        instructions:
          "Prepare a short, actionable sales strategy document for introducing Strongmate construction chemical and Qlumate waterproofing products to dealers and contractors in a new regional market. Include market assessment, target dealer/contractor profile, product positioning, demonstration/activation plan, and 90-day revenue & onboarding milestones.",
        rubric: [
          { title: "Market research", maxMarks: 5, description: "Understanding of local construction demand, dealer channels, and competition." },
          { title: "Sales strategy", maxMarks: 5, description: "Clear value proposition, SKU mix, and pull-through sales execution." },
          { title: "Dealer acquisition plan", maxMarks: 5, description: "Practical onboarding funnel, credit/margin logic, and contractor engagement." },
          { title: "Presentation", maxMarks: 5, description: "Executive structure, clarity, metrics, and professionalism." },
        ],
      },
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
        "Lead regional market expansion, institutional partnerships, key account management, and channel revenue growth for Strongmate Chemicals across Guwahati and the North-East corridor.",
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
      examTitle: "BDO – Strategic & Data Reasoning Online Exam (20 MCQs)",
      examInstructions:
        "Complete all 20 Strategic, Data Interpretation & Logical Reasoning Multiple Choice Questions within 30 minutes. Each question carries 1 mark (Total: 20 Marks). Your Practical Assignment carries 20 marks.",
      reasoningBank: BDO_REASONING,
      assignment: {
        title: "Regional Business Development Plan – Assigned Market Expansion",
        instructions:
          "Prepare a comprehensive Business Development Plan for expanding Strongmate Chemicals & Qlumate products in your assigned regional market (e.g., Guwahati & North-East India). Include market sizing & competitive landscape, B2B/institutional & dealer growth strategy, 12-month revenue projection structure, supply/credit risk mitigation, and team execution governance.",
        rubric: [
          { title: "Market analysis", maxMarks: 5, description: "Depth of regional construction, climate, and competitive insights." },
          { title: "Business strategy", maxMarks: 5, description: "Channel architecture, institutional partnerships, and product positioning." },
          { title: "Revenue growth planning", maxMarks: 5, description: "Realistic phased targets, margin protection, and KPI framework." },
          { title: "Leadership and execution", maxMarks: 5, description: "Team structure, governance cadence, and risk management." },
        ],
      },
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
        "Design, develop, secure, and maintain Strongmate Chemicals' public websites, internal business software, recruitment systems, databases, and REST APIs to accelerate company-wide digital transformation.",
      responsibilities: [
        "Develop and maintain company websites.",
        "Build web applications and internal business software.",
        "Manage databases and APIs.",
        "Develop responsive user interfaces.",
        "Maintain and improve existing software.",
        "Implement security and performance improvements.",
        "Support digital transformation.",
        "Develop recruitment and business management solutions.",
      ],
      requirements: [
        "HTML, CSS and JavaScript.",
        "React or similar frontend technology.",
        "PHP / Node.js or equivalent backend technology.",
        "MySQL or other database systems.",
        "REST APIs.",
        "Git and basic deployment knowledge.",
        "Problem-solving and debugging.",
      ],
      deadline: futureDeadline,
      sortOrder: 4,
      examTitle: "Software Developer – Logical & Algorithmic Reasoning Exam (20 MCQs)",
      examInstructions:
        "Complete all 20 Logical, Pattern & Algorithmic Reasoning Multiple Choice Questions within 30 minutes. Each question carries 1 mark (Total: 20 Marks). Your Practical Assignment carries 20 marks.",
      reasoningBank: SOFTWARE_DEV_REASONING,
      assignment: {
        title: "Mini Job Application Management System – Functional Prototype",
        instructions:
          "Create a small responsive web application or functional prototype demonstrating your frontend, backend, and database skills. Suggested project: Build a mini job application management system with Candidate registration, Login interface, Job application form, Database integration (MySQL/SQLite/PostgreSQL), and Admin candidate listing. Submit your source code ZIP, architecture notes/README (PDF/DOCX), or screenshots.",
        rubric: [
          { title: "Frontend and responsive design", maxMarks: 5, description: "Clean UI, mobile responsiveness, and form validation." },
          { title: "Functionality and programming", maxMarks: 5, description: "Working registration, login, application submission, and admin view." },
          { title: "Database and backend", maxMarks: 5, description: "Proper schema design, secure APIs, and password hashing." },
          { title: "Code quality and problem-solving", maxMarks: 5, description: "Maintainable code structure, error handling, and documentation." },
        ],
      },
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
        "Manage end-to-end talent acquisition, onboarding, employee records, attendance coordination, and HR compliance across Strongmate Chemicals' corporate office, manufacturing plants, and pan-India sales teams.",
      responsibilities: [
        "Screen resumes, schedule interviews, and coordinate online assessments.",
        "Maintain candidate pipelines and employee onboarding documentation.",
        "Support payroll inputs, attendance tracking, and HRIS records.",
        "Coordinate employee engagement, induction, and policy compliance.",
        "Assist department heads with manpower planning across plants and sales hubs.",
        "Handle employee queries and maintain confidential HR files.",
      ],
      requirements: [
        "Strong interpersonal, written, and verbal communication skills.",
        "Knowledge of recruitment lifecycle, screening, and HR operations.",
        "Proficiency in MS Excel, Google Workspace, and HR documentation.",
        "Understanding of basic Indian labour compliance and attendance rules.",
      ],
      deadline: futureDeadline,
      sortOrder: 5,
      examTitle: "HR Executive – Verbal & Analytical Reasoning Online Exam (20 MCQs)",
      examInstructions:
        "Complete all 20 Verbal, Scheduling & Analytical Reasoning Multiple Choice Questions within 30 minutes. Each question carries 1 mark (Total: 20 Marks). Your Practical Assignment carries 20 marks.",
      reasoningBank: HR_REASONING,
      assignment: {
        title: "End-to-End Recruitment & 30-Day Onboarding Plan",
        instructions:
          "Prepare a structured HR recruitment and 30-day onboarding plan for hiring Sales Officers and Telecallers across multiple Indian locations for Strongmate Chemicals. Include sourcing channels, screening criteria, interview evaluation scorecard, offer-to-joining tracking workflow, and Week-1 induction checklist.",
        rubric: [
          { title: "Sourcing & screening strategy", maxMarks: 5, description: "Practical sourcing channels and structured candidate shortlisting." },
          { title: "Interview & evaluation framework", maxMarks: 5, description: "Clear interview stages and competency scoring criteria." },
          { title: "Onboarding & induction plan", maxMarks: 5, description: "Smooth documentation, Week-1 orientation, and 30-day check-ins." },
          { title: "Documentation & presentation", maxMarks: 5, description: "Clarity, HR professionalism, and actionable templates." },
        ],
      },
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

    // Upsert ExamConfig and ensure the 20 unique Reasoning MCQs are loaded when no attempts exist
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
              part: "PART_A_MCQ",
              questionText: q.questionText,
              optionsJson: JSON.stringify(q.options),
              correctOption: q.correctOption,
              sampleAnswer: null,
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
          part: "PART_A_MCQ",
          questionText: q.questionText,
          optionsJson: JSON.stringify(q.options),
          correctOption: q.correctOption,
          sampleAnswer: null,
          marks: 1,
          sortOrder: idx + 1,
          isActive: true,
        })),
      });
    }

    // Upsert AssignmentConfig (20 marks)
    await prisma.assignmentConfig.upsert({
      where: { positionId: job.id },
      update: {
        title: pos.assignment.title,
        instructions: pos.assignment.instructions,
        rubricJson: JSON.stringify(pos.assignment.rubric),
        maxMarks: 20,
      },
      create: {
        positionId: job.id,
        title: pos.assignment.title,
        instructions: pos.assignment.instructions,
        rubricJson: JSON.stringify(pos.assignment.rubric),
        acceptedFormats: "PDF,DOC,DOCX,ZIP,JPG,PNG",
        maxFileSizeMb: 15,
        maxMarks: 20,
        deadline: futureDeadline,
        isPublished: true,
      },
    });
  }

  // Seed demo candidate if none exist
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

  console.log("Seed completed: 5 positions, 100 unique reasoning MCQs (20/position), 5x 20-mark assignments.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
