import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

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

  // 2. Seed 4 Official Job Positions
  const futureDeadline = new Date("2027-03-31T23:59:59.000Z");

  const positionsData = [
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
      exam: {
        title: "Telecaller (Customer Support & Sales) – Online Assessment",
        instructions:
          "Answer all 13 questions carefully within 30 minutes. Part A contains 10 multiple-choice questions (1 mark each), Part B contains 2 short-answer questions (3 marks each), and Part C contains 1 practical situational question (4 marks). Total: 20 marks.",
        durationMinutes: 30,
        questions: [
          // Part A: 10 MCQs (1 mark each = 10)
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "When answering an inbound call for Strongmate Chemicals, what is the most professional opening?",
            options: [
              "Hello, who is calling?",
              "Good morning, thank you for calling Strongmate Chemicals. My name is [Name], how may I assist you today?",
              "Yes, tell me what product you want.",
              "Hold on, I will transfer your call.",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "A customer calls asking about roof leakage and dampness on exterior walls. Which Strongmate brand portfolio should you introduce?",
            options: [
              "Only structural steel bars",
              "Qlumate Waterproofing & Building Protection Solutions",
              "Automotive lubricants",
              "Electrical switchgear",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "What is the primary purpose of qualifying a lead during an outbound sales call?",
            options: [
              "To end the call as quickly as possible",
              "To understand the caller's project need, location, timeline, and decision authority",
              "To argue about competitor prices",
              "To delete old entries from the CRM",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "If an upset contractor complains about delayed material dispatch, what should you do FIRST?",
            options: [
              "Interrupt and explain it is not your department",
              "Listen patiently without interrupting, acknowledge their concern, and note the order details",
              "Hang up and ask them to email",
              "Blame the transport vendor immediately",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Why is maintaining accurate customer records in a CRM or call log critical for inside sales?",
            options: [
              "It helps track follow-ups, enquiry history, and regional sales handoffs without losing leads",
              "It increases call hold time",
              "It replaces the need to speak with customers",
              "It is only needed at the end of the financial year",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "When putting a caller on hold to check product availability with the dispatch team, what is proper telephone etiquette?",
            options: [
              "Put them on mute silently without informing them",
              "Ask permission first, state how long it may take, and thank them for holding when returning",
              "Transfer them to a random extension",
              "Disconnect and call back two days later",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Which bilingual capability is essential for handling enquiries across Odisha and Eastern/North India?",
            options: [
              "French and German",
              "Clear, polite English and Hindi communication",
              "Only technical Latin terminology",
              "Sign language over phone",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "When explaining a product like Strongmate Cool Coating to a homeowner, what approach works best?",
            options: [
              "Read raw chemical CAS numbers rapidly",
              "Explain benefits clearly in simple terms (heat reflection, lower roof temperature, waterproofing protection)",
              "Tell them to search online themselves",
              "Quote an unverified discount without approval",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "What should you do if a caller asks a highly technical structural engineering question you are unsure about?",
            options: [
              "Guess the answer so you sound confident",
              "Politely acknowledge the question, note their contact details, and schedule a callback with the technical/sales officer",
              "Tell them Strongmate does not have technical staff",
              "Change the subject to another product",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Before concluding a successful enquiry call with a prospective dealer, what is the best closing step?",
            options: [
              "Say goodbye immediately",
              "Confirm their contact details, summarize the next step (e.g., Sales Officer visit/brochure sharing), and thank them",
              "Ask them to call back next month",
              "Leave the call log blank",
            ],
            correctOption: 1,
          },
          // Part B: 2 Short Answer Questions (3 marks each = 6)
          {
            part: "PART_B_SHORT",
            marks: 3,
            questionText:
              "Describe 3 key steps you follow to turn an inbound product enquiry call into a qualified sales lead for our field Sales Officer.",
            sampleAnswer:
              "1. Greet professionally and identify the caller's role (homeowner, contractor, dealer) and city/location. 2. Ask targeted discovery questions about project type, surface area, and urgency. 3. Record complete details in CRM, share basic Qlumate/Strongmate product suitability, and schedule a prompt field Sales Officer follow-up.",
          },
          {
            part: "PART_B_SHORT",
            marks: 3,
            questionText:
              "How do you handle an angry customer who says a waterproofing product did not perform as expected? Outline your communication approach.",
            sampleAnswer:
              "Stay calm and empathetic, listen without interrupting, apologize for the inconvenience, gather batch/application details (surface prep, dilution, contractor details), log a priority ticket, and escalate to the technical/field team while keeping the customer updated.",
          },
          // Part C: 1 Practical / Situational Question (4 marks = 4)
          {
            part: "PART_C_PRACTICAL",
            marks: 4,
            questionText:
              "Situational Task: A residential builder from Cuttack calls saying they are comparing waterproofing brands for a 15,000 sq. ft. terrace and exterior wall project and want pricing immediately. Write a brief structured phone script showing how you respond, gather project details, highlight Strongmate/Qlumate value, and secure the next step.",
            sampleAnswer:
              "Professional greeting -> Acknowledge 15,000 sq. ft. terrace & exterior requirement -> Ask project timeline & surface condition -> Briefly position Qlumate Black Guard / White Guard & Cool Coating durability & value -> Explain that exact quote depends on technical assessment -> Confirm contact number, email, and book a Sales Officer site visit within 24 hours.",
          },
        ],
      },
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
      exam: {
        title: "Sales Officer (Construction Chemicals) – Online Assessment",
        instructions:
          "Answer all 13 questions within 30 minutes. Part A: 10 MCQs (1 mark each), Part B: 2 Short Answer questions (3 marks each), Part C: 1 Practical/Situational question (4 marks). Total: 20 marks.",
        durationMinutes: 30,
        questions: [
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "What is the primary role of an SBR polymer latex additive (such as Strongmate SBR) in construction?",
            options: [
              "To dilute paint colors for interior wood",
              "To act as a bonding agent for old-to-new concrete and modify cement mortars for waterproofing & repairs",
              "To replace Portland cement completely",
              "To increase water absorption in plaster",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Why is surface preparation critical before applying a liquid elastomeric waterproofing membrane on a terrace?",
            options: [
              "Loose dust, oil, and laitance prevent adhesion and lead to blistering or peeling",
              "It increases product wastage",
              "It makes the roof hotter",
              "Surface preparation is optional for elastomeric coatings",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "When pitching Qlumate waterproofing products to a new hardware/paint dealer, which metric matters most to the dealer?",
            options: [
              "Only your personal travel allowance",
              "Product demand, healthy dealer margins, fast stock rotation, and contractor support",
              "Number of pages in the brochure",
              "Delayed credit settlement",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "What is an integral liquid waterproofing admixture (like QLW-100) added to?",
            options: [
              "Fresh concrete and cement mortar mixes to reduce permeability",
              "Dry glass panels",
              "Steel reinforcement after painting",
              "Bitumen road tar only",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "During a live contractor product demonstration, what is the best way to build trust?",
            options: [
              "Talk without showing any application steps",
              "Demonstrate surface prep, mixing ratio, coverage rate, and film formation hands-on",
              "Promise unrealistic 100-year warranties verbally",
              "Skip answering contractor questions",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "A dealer says a competing waterproofing brand is 8% cheaper per litre. How should a Sales Officer respond?",
            options: [
              "Immediately match the price out of your own pocket",
              "Compare coverage per sq. ft., solid content, elongation/durability, and Strongmate technical support to prove lower cost-per-sq.-ft.",
              "Walk out of the shop",
              "Speak negatively about the dealer's shop",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "How do you ensure consistent monthly sales target achievement in a large territory?",
            options: [
              "Wait until the last 3 days of the month to visit dealers",
              "Plan weekly beat routes, track secondary contractor pull, maintain dealer stock levels, and follow up on collections",
              "Only visit your favorite single dealer",
              "Avoid reporting daily visits",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Which type of coating is specifically designed to reflect solar heat and reduce indoor temperature on exposed roofs?",
            options: [
              "Heat-reflective cool roof coating (e.g., Strongmate Cool Coating)",
              "Tile grout",
              "Epoxy floor primer",
              "Acid wash cleaner",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Why should a Sales Officer build strong relationships with waterproofing applicators and civil contractors?",
            options: [
              "They create pull-through demand at dealer counters by recommending proven products on-site",
              "Dealers do not sell to contractors",
              "Contractors handle company HR payroll",
              "To bypass dealers permanently",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "What is the most effective approach to handling overdue dealer payments while retaining the business relationship?",
            options: [
              "Send abusive messages",
              "Follow up proactively with polite reminders, review stock movement, and agree on a clear payment schedule",
              "Stop answering their calls",
              "Ignore overdue balances indefinitely",
            ],
            correctOption: 1,
          },
          {
            part: "PART_B_SHORT",
            marks: 3,
            questionText:
              "Outline your step-by-step process for identifying, pitching, and onboarding a new construction chemical dealer in a competitive city.",
            sampleAnswer:
              "1. Market mapping (identify high-footfall paint, hardware, and building material counters). 2. Assess dealer reputation, contractor base, and creditworthiness. 3. Pitch Strongmate/Qlumate range, margins, and demo support. 4. Start with a focused starter SKU basket and immediately generate secondary orders via nearby contractor meets.",
          },
          {
            part: "PART_B_SHORT",
            marks: 3,
            questionText:
              "How do you organize and conduct an effective contractor product demonstration for Strongmate waterproofing products?",
            sampleAnswer:
              "Invite 15-25 active masons/waterproofing applicators with the host dealer; prepare substrate samples; demonstrate surface cleaning, priming, 2-coat application/mixing ratios, highlight coverage & waterproofing test results, distribute technical leaflets, and capture contractor leads for immediate trial orders.",
          },
          {
            part: "PART_C_PRACTICAL",
            marks: 4,
            questionText:
              "Situational Task: You are assigned a new district (e.g., Indore or Guntur) where Strongmate currently has zero active dealers, and your target for the first 60 days is 8 active dealers and Rs. 6 Lakhs in primary billing. Detail your 60-day field action plan covering territory mapping, contractor pull generation, product demo plan, and target tracking.",
            sampleAnswer:
              "Weeks 1-2: Territory survey, shortlist 25 top hardware/paint counters, identify ongoing residential/commercial sites. Weeks 3-4: Pitch Qlumate core SKUs (Black Guard, White Guard, SBR, QLW-100), onboard first 4 dealers with starter kits, host 2 contractor meets. Weeks 5-8: Repeat orders via site visits with contractors, onboard 4 more dealers, monitor weekly billing vs Rs. 6L target and collections.",
          },
        ],
      },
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
      exam: {
        title: "Business Development Officer (BDO) – Online Assessment",
        instructions:
          "Answer all 13 questions within 30 minutes. Part A: 10 MCQs (1 mark each), Part B: 2 Short Answer questions (3 marks each), Part C: 1 Practical/Situational question (4 marks). Total: 20 marks.",
        durationMinutes: 30,
        questions: [
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "When entering a high-rainfall region like Guwahati & Assam, which construction chemical category represents the strongest strategic anchor?",
            options: [
              "High-performance waterproofing membranes, damp-proofing, and exterior protective coatings",
              "Desert dust suppressants",
              "Indoor wooden polish only",
              "Temporary chalk markers",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "In institutional B2B construction sales (builders, EPC contractors, government/infra projects), what typically drives specification approval?",
            options: [
              "Social media likes",
              "Technical data sheets, sample mock-ups, consistent supply capability, and commercial terms",
              "Random cold texting",
              "Lowest quality packaging",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "What is the difference between channel expansion and key account penetration?",
            options: [
              "Channel expansion grows distributor/dealer coverage; key account penetration increases share-of-wallet with major builders/institutions",
              "Both mean cutting prices on single retail tins",
              "Channel expansion stops dealer onboarding",
              "Key account management ignores repeat orders",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Which KPI best measures sustainable regional growth rather than one-time discounting?",
            options: [
              "One-off credit dumps at quarter-end",
              "Repeat order rate, active billing distributors, gross margin realization, and DSO (Days Sales Outstanding)",
              "Number of brochures printed",
              "Total kilometers driven without orders",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "When negotiating an annual rate contract with a large real-estate developer, what protects company profitability?",
            options: [
              "Giving unlimited open credit with no volume commitment",
              "Tying tiered rebates to committed quarterly off-take volumes and strict payment milestones",
              "Eliminating all technical inspection",
              "Never putting terms in writing",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "How should a BDO empower a team of field Sales Officers under their regional hub?",
            options: [
              "Micromanage without giving market insights",
              "Set clear territory quotas, conduct joint key-account calls, review pipeline weekly, and coach on objection handling",
              "Do all their daily retail billing personally",
              "Avoid tracking performance metrics",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Why is architect and structural consultant engagement vital in institutional business development?",
            options: [
              "Architects and consultants influence brand specifications in BOQs before tender bidding begins",
              "They transport goods in trucks",
              "They manage factory boilers",
              "They only buy 1 kg packs",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "What is the biggest supply-chain risk when scaling in North-East India, and how should a BDO plan for it?",
            options: [
              "Transit lead times & monsoon disruptions; mitigated by buffer stock at regional C&F/super-stockist hubs and advance forecasting",
              "Too many airports",
              "Lack of rainfall",
              "Zero construction activity",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "If a key distributor threatens to shift to a competitor due to slow secondary movement, what is the right strategic response?",
            options: [
              "Ignore the distributor",
              "Audit their inventory mix, deploy targeted contractor activations & site demos to liquidate stock, and realign SKU focus",
              "Terminate the distributor immediately",
              "Increase their credit limit without checking sales",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "In a strategic SWOT analysis for Strongmate in Assam, 'expanding infrastructure and heavy monsoon demand' falls under:",
            options: [
              "Strengths",
              "Weaknesses",
              "Opportunities",
              "Threats",
            ],
            correctOption: 2,
          },
          {
            part: "PART_B_SHORT",
            marks: 3,
            questionText:
              "How would you build and manage an institutional partnership pipeline (builders, EPC firms, architects) in Guwahati and nearby North-East markets?",
            sampleAnswer:
              "Map active residential, commercial, and infra projects; schedule technical presentations with project heads and architects; submit Qlumate technical dossiers and sample mock-ups on site; establish rate-contract frameworks backed by local stockist fulfillment and periodic QA reviews.",
          },
          {
            part: "PART_B_SHORT",
            marks: 3,
            questionText:
              "Explain how you align distributor network expansion with Sales Officer team leadership to hit aggressive quarterly revenue targets.",
            sampleAnswer:
              "Segment territories by potential (A/B/C towns), assign clear distributor appointment and secondary pull KPIs to Sales Officers, conduct weekly pipeline & DSO reviews, join high-value negotiations, and use contractor engagement programs to accelerate stock turnover.",
          },
          {
            part: "PART_C_PRACTICAL",
            marks: 4,
            questionText:
              "Situational Task: As BDO for Guwahati & Assam, design a 6-month regional expansion roadmap to scale Strongmate & Qlumate revenue across retail channels and institutional projects. Cover hub/stockist strategy, key account acquisition, team governance, and risk/credit controls.",
            sampleAnswer:
              "Months 1-2: Establish Guwahati super-stockist/C&F buffer for monsoon logistics, map top 30 dealers & 15 builders/EPCs. Months 3-4: Secure 2-3 institutional spec approvals via site mock-ups, expand dealer network to satellite towns (Jorhat, Silchar, Dibrugarh). Months 5-6: Scale high-margin SKUs (Black Guard, White Guard, SBR, Tile Adhesives), enforce 30-45 day credit discipline, and track monthly team ROI.",
          },
        ],
      },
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
      exam: {
        title: "Software Developer – Online Technical Assessment",
        instructions:
          "Answer all 13 questions within 30 minutes. Part A: 10 MCQs (1 mark each), Part B: 2 Short Answer questions (3 marks each), Part C: 1 Practical/Situational question (4 marks). Total: 20 marks.",
        durationMinutes: 30,
        questions: [
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Which HTTP status code is most appropriate when a client attempts to submit a duplicate job application for the same position?",
            options: [
              "200 OK",
              "409 Conflict",
              "301 Moved Permanently",
              "502 Bad Gateway",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "In React, why should you avoid mutating state arrays directly (e.g., `items.push(x)`) before calling `setItems(items)`?",
            options: [
              "Because React relies on reference equality checks to detect state changes and trigger re-renders",
              "Because JavaScript arrays do not support `.push()`",
              "Because `setItems` converts arrays to SQL strings",
              "Because CSS Grid breaks when `.push()` is used",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Which database practice prevents SQL Injection attacks in Node.js or PHP backends?",
            options: [
              "Concatenating `req.body` directly into SQL strings",
              "Using parameterized queries / prepared statements (or an ORM like Prisma)",
              "Hiding error messages using CSS",
              "Base64-encoding the SQL query",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "In CSS Flexbox, which property aligns flex items along the cross axis?",
            options: [
              "justify-content",
              "align-items",
              "flex-direction",
              "z-index",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Why should passwords be hashed with a slow, salted algorithm like `bcrypt` or `argon2` instead of `SHA-256` alone?",
            options: [
              "Bcrypt includes built-in salting and configurable computational cost to resist brute-force and rainbow-table attacks",
              "SHA-256 cannot hash strings longer than 8 characters",
              "Bcrypt allows the server to decrypt and email the original password back",
              "Bcrypt compresses images faster",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "What will `console.log(typeof null)` output in JavaScript?",
            options: [
              "\"null\"",
              "\"undefined\"",
              "\"object\"",
              "\"number\"",
            ],
            correctOption: 2,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "In a relational database (MySQL/SQLite/PostgreSQL), how do you enforce that a candidate cannot apply twice for the same job position at the database level?",
            options: [
              "Add a composite UNIQUE constraint on `(candidateId, positionId)`",
              "Store both IDs in localStorage",
              "Create a secondary HTML form",
              "Use an ORDER BY clause",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Which Git command creates a new branch and switches to it immediately?",
            options: [
              "git merge -b feature/exam",
              "git checkout -b feature/exam (or git switch -c feature/exam)",
              "git push --force origin",
              "git reset --hard HEAD",
            ],
            correctOption: 1,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Why should authentication JWTs be stored in `HttpOnly; SameSite=Lax` cookies rather than `localStorage` when possible?",
            options: [
              "HttpOnly cookies cannot be read by malicious JavaScript via XSS attacks",
              "localStorage cannot store strings",
              "HttpOnly cookies automatically encrypt SQLite files",
              "localStorage expires every 5 seconds",
            ],
            correctOption: 0,
          },
          {
            part: "PART_A_MCQ",
            marks: 1,
            questionText:
              "Suppose an API endpoint returns 500 Internal Server Error only in production when uploading resumes. Which first debugging step is most effective?",
            options: [
              "Rewrite the entire frontend from scratch",
              "Inspect server logs/stack trace, verify upload directory write permissions, file size limits, and environment variables",
              "Clear browser history and hope it stops",
              "Disable HTTPS on the server",
            ],
            correctOption: 1,
          },
          {
            part: "PART_B_SHORT",
            marks: 3,
            questionText:
              "Explain how you would design a REST API and database schema to enforce a timed 30-minute online exam so candidates cannot cheat by refreshing the browser or modifying the client clock.",
            sampleAnswer:
              "Store `startedAt` and `expiresAt` (`startedAt + durationMinutes`) on the server in `ExamAttempt`. Compute remaining time from server UTC time on load, auto-save answers via API, and validate `now <= expiresAt` on the server before accepting saves or submissions (auto-submitting if expired). Never send `correctOption` to the client until results are published.",
          },
          {
            part: "PART_B_SHORT",
            marks: 3,
            questionText:
              "A responsive dashboard table breaks on mobile screens and loads slowly because it fetches 5,000 candidate records with full resumes at once. How would you fix both the UI and backend performance?",
            sampleAnswer:
              "Backend: add server-side pagination (`limit`/`offset` or cursor), indexed search/filter queries, and select only summary columns (never load binary files in list queries). Frontend: wrap table in overflow-x-auto or switch to responsive stacked cards on mobile breakpoints (`md:hidden`), plus debounce search inputs.",
          },
          {
            part: "PART_C_PRACTICAL",
            marks: 4,
            questionText:
              "Practical / Debugging Scenario: You are building a candidate file-upload endpoint (`POST /api/assignment/upload`) that accepts PDF/DOCX/ZIP up to 15 MB. Describe the complete validation, security checks, storage strategy, and error-handling flow you would implement in Node.js/Next.js or PHP + MySQL so attackers cannot upload malicious `.exe`/`.php` scripts or overwrite other candidates' files.",
            sampleAnswer:
              "1. Verify authenticated session & ownership of the applicationId. 2. Check assignment deadline & `allowResubmitAfterDeadline`. 3. Validate both file extension allowlist and MIME/magic bytes; reject `.exe`, `.php`, `.sh`, etc. 4. Enforce strict `maxFileSizeMb` check before writing to disk. 5. Generate sanitized UUID/random filenames stored outside public webroot (served only via authenticated download routes with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`). 6. Save metadata atomically in DB and return clear 400/403/413/200 JSON responses.",
          },
        ],
      },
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
  ];

  const createdPositions: Record<string, string> = {};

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

    createdPositions[pos.slug] = job.id;

    // ExamConfig
    const existingExam = await prisma.examConfig.findUnique({
      where: { positionId: job.id },
      include: { questions: true },
    });

    if (!existingExam) {
      await prisma.examConfig.create({
        data: {
          positionId: job.id,
          title: pos.exam.title,
          instructions: pos.exam.instructions,
          durationMinutes: pos.exam.durationMinutes,
          totalMarks: 20,
          randomizeQuestions: false,
          isActive: true,
          questions: {
            create: pos.exam.questions.map((q, idx) => ({
              part: q.part,
              questionText: q.questionText,
              optionsJson: "options" in q && q.options ? JSON.stringify(q.options) : null,
              correctOption: "correctOption" in q && q.correctOption !== undefined ? q.correctOption : null,
              sampleAnswer: "sampleAnswer" in q && q.sampleAnswer ? q.sampleAnswer : null,
              marks: q.marks,
              sortOrder: idx + 1,
              isActive: true,
            })),
          },
        },
      });
    }

    // AssignmentConfig
    const existingAssignment = await prisma.assignmentConfig.findUnique({
      where: { positionId: job.id },
    });

    if (!existingAssignment) {
      await prisma.assignmentConfig.create({
        data: {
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
  }

  // 3. Seed a sample candidate for demonstration/testing if none exist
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

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
