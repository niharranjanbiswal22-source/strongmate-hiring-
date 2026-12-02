export interface ReasoningMcq {
  questionText: string;
  options: [string, string, string, string];
  correctOption: number; // 0..3
}

// 1. TELECALLER — 20 Unique Verbal, Numerical, Sequence & Customer-Logic Reasoning MCQs
export const TELECALLER_REASONING: ReasoningMcq[] = [
  {
    questionText: "Find the next number in the call-volume series: 14, 19, 25, 32, 40, ?",
    options: ["47", "49", "50", "51"],
    correctOption: 1,
  },
  {
    questionText: "If CALL is coded as DBMM, how is LEAD coded in the same code?",
    options: ["MFBE", "MGBE", "LFBE", "MFBF"],
    correctOption: 0,
  },
  {
    questionText: "A telecaller attends 45 calls on Monday, 52 on Tuesday, 49 on Wednesday, and 54 on Thursday. What is the average calls per day?",
    options: ["48", "49", "50", "52"],
    correctOption: 2,
  },
  {
    questionText: "Find the odd one out: Enquiry, Follow-up, Quotation, Thermometer.",
    options: ["Enquiry", "Follow-up", "Quotation", "Thermometer"],
    correctOption: 3,
  },
  {
    questionText: "Out of 80 outbound calls, 25% converted into qualified leads. How many qualified leads were generated?",
    options: ["16", "20", "24", "25"],
    correctOption: 1,
  },
  {
    questionText: "Riya is taller than Neha, and Neha is taller than Pooja. Who is the shortest?",
    options: ["Riya", "Neha", "Pooja", "Cannot be determined"],
    correctOption: 2,
  },
  {
    questionText: "Complete the letter series: B, E, H, K, N, ?",
    options: ["P", "Q", "R", "S"],
    correctOption: 1,
  },
  {
    questionText: "A customer call started at 11:42 AM and ended at 12:07 PM. How long did the call last?",
    options: ["23 minutes", "25 minutes", "27 minutes", "35 minutes"],
    correctOption: 1,
  },
  {
    questionText: "Pointing to a caller's profile, Ananya said, 'He is the only son of my father's brother.' How is the caller related to Ananya?",
    options: ["Brother", "Cousin", "Uncle", "Nephew"],
    correctOption: 1,
  },
  {
    questionText: "Statements: All dealers are customers. Some customers are contractors. Conclusion: Some dealers are definitely contractors.",
    options: ["Definitely True", "Definitely False", "Cannot be concluded", "Both are equal"],
    correctOption: 2,
  },
  {
    questionText: "Which word CANNOT be formed using letters of 'WATERPROOF'?",
    options: ["WATER", "POWER", "ROOF", "PRINT"],
    correctOption: 3,
  },
  {
    questionText: "If 3 support executives handle 108 calls in 2 hours, how many calls does 1 executive handle in 1 hour at the same pace?",
    options: ["16", "18", "24", "36"],
    correctOption: 1,
  },
  {
    questionText: "Choose the correct analogy: Customer : Service :: Student : ?",
    options: ["Factory", "Education", "Hospital", "Driver"],
    correctOption: 1,
  },
  {
    questionText: "Arrange in logical order: 1. Follow-up, 2. Greeting, 3. Lead Qualification, 4. Requirement Discovery, 5. Closing.",
    options: ["2, 4, 3, 5, 1", "4, 2, 3, 1, 5", "2, 3, 4, 1, 5", "1, 2, 3, 4, 5"],
    correctOption: 0,
  },
  {
    questionText: "Find the missing number: 3, 6, 12, 24, ?, 96",
    options: ["36", "42", "48", "54"],
    correctOption: 2,
  },
  {
    questionText: "If '+' means '×' and '×' means '+', what is the value of 6 + 4 × 5?",
    options: ["26", "29", "44", "50"],
    correctOption: 1,
  },
  {
    questionText: "In a queue of 15 pending callback tickets, Ticket X is 6th from the top. What is its position from the bottom?",
    options: ["9th", "10th", "11th", "12th"],
    correctOption: 1,
  },
  {
    questionText: "A desk faces North. A caller's route goes 4 km East then 3 km North from the office. What is the shortest distance?",
    options: ["5 km", "6 km", "7 km", "12 km"],
    correctOption: 0,
  },
  {
    questionText: "If MONDAY is written as 123456, what does 456 represent?",
    options: ["MON", "DAY", "OND", "MAY"],
    correctOption: 1,
  },
  {
    questionText: "Two consecutive shifts are 8 hours each with a 45-minute overlap. How many total unique hours are covered?",
    options: ["15 hrs 15 mins", "15 hrs 45 mins", "16 hrs", "16 hrs 45 mins"],
    correctOption: 0,
  },
];

// 2. SALES OFFICER — 20 Unique Commercial, Margin, Territory & Logical Reasoning MCQs
export const SALES_OFFICER_REASONING: ReasoningMcq[] = [
  {
    questionText: "A dealer buys a waterproofing bucket for Rs. 1,600 and sells it at a 20% profit. What is the selling price?",
    options: ["Rs. 1,800", "Rs. 1,920", "Rs. 1,960", "Rs. 2,000"],
    correctOption: 1,
  },
  {
    questionText: "Find the next number in the sales target series: 10, 15, 25, 40, 60, ?",
    options: ["80", "85", "90", "95"],
    correctOption: 1,
  },
  {
    questionText: "A Sales Officer travels 12 km North, turns right and travels 5 km East. How far is he from the starting point?",
    options: ["13 km", "15 km", "17 km", "7 km"],
    correctOption: 0,
  },
  {
    questionText: "If DEAL is coded as EFBM (+1 letter shift), how is BOND coded?",
    options: ["CPOE", "CPOD", "BPOE", "DPOE"],
    correctOption: 0,
  },
  {
    questionText: "A territory achieved Rs. 4,50,000 in January and Rs. 5,40,000 in February. What is the percentage growth?",
    options: ["15%", "18%", "20%", "25%"],
    correctOption: 2,
  },
  {
    questionText: "Among 5 dealers (A, B, C, D, E), B billed more than A, C billed less than A, D billed more than B, and E billed the highest. Who billed the least?",
    options: ["A", "B", "C", "D"],
    correctOption: 2,
  },
  {
    questionText: "Find the odd one out: Balasore, Rourkela, Guntur, Kilogram.",
    options: ["Balasore", "Rourkela", "Guntur", "Kilogram"],
    correctOption: 3,
  },
  {
    questionText: "If 4 boxes of SBR Polymer cover 1,200 sq. ft., how many boxes are needed for 3,000 sq. ft.?",
    options: ["8", "9", "10", "12"],
    correctOption: 2,
  },
  {
    questionText: "Complete the series: Z, W, T, Q, N, ?",
    options: ["J", "K", "L", "M"],
    correctOption: 1,
  },
  {
    questionText: "A product listed at Rs. 2,500 is offered with a 10% dealer discount. What is the net billing price?",
    options: ["Rs. 2,150", "Rs. 2,200", "Rs. 2,250", "Rs. 2,300"],
    correctOption: 2,
  },
  {
    questionText: "Statements: All contractors buy adhesives. Some painters are contractors. Which conclusion follows?",
    options: [
      "Some painters buy adhesives",
      "No painter buys adhesives",
      "All adhesives are bought by painters",
      "None of these",
    ],
    correctOption: 0,
  },
  {
    questionText: "A beat plan covers 24 dealers in 6 working days equally. If 2 dealers are closed on Wednesday, how many dealers are visited on Wednesday?",
    options: ["2", "4", "6", "8"],
    correctOption: 0,
  },
  {
    questionText: "Find the missing number: 5, 11, 23, 47, ?",
    options: ["91", "93", "95", "97"],
    correctOption: 2,
  },
  {
    questionText: "If 'Water' is called 'Primer', 'Primer' is called 'Grout', and 'Grout' is called 'Putty', which one is applied on walls before painting in the code?",
    options: ["Water", "Primer", "Grout", "Putty"],
    correctOption: 2,
  },
  {
    questionText: "Ratio of Black Guard to White Guard sales in a branch is 3:5. If total units sold are 160, how many units of White Guard were sold?",
    options: ["60", "80", "100", "120"],
    correctOption: 2,
  },
  {
    questionText: "Analogy: Dealer : Margin :: Contractor : ?",
    options: ["Workmanship", "Inventory", "Invoice", "Warehouse"],
    correctOption: 0,
  },
  {
    questionText: "A Sales Officer meets 3 contractors every morning and 4 dealers every afternoon for 5 days. Total meetings held?",
    options: ["30", "35", "40", "45"],
    correctOption: 1,
  },
  {
    questionText: "Which number does NOT belong to the pattern: 4, 9, 16, 25, 35, 49?",
    options: ["9", "25", "35", "49"],
    correctOption: 2,
  },
  {
    questionText: "If today is Tuesday, what day of the week will it be 16 days from today?",
    options: ["Wednesday", "Thursday", "Friday", "Saturday"],
    correctOption: 1,
  },
  {
    questionText: "A field visit starts at 9:15 AM and ends at 1:45 PM with a 30-minute lunch break. Active field hours worked?",
    options: ["3 hours 30 mins", "4 hours", "4 hours 30 mins", "5 hours"],
    correctOption: 1,
  },
];

// 3. BUSINESS DEVELOPMENT OFFICER (BDO) — 20 Unique Strategic, DI, Ratio & Critical Reasoning MCQs
export const BDO_REASONING: ReasoningMcq[] = [
  {
    questionText: "A region's quarterly revenue rose from Rs. 20 Lakhs to Rs. 25 Lakhs in Q2, and then dropped 10% in Q3. What was Q3 revenue?",
    options: ["Rs. 21.5 Lakhs", "Rs. 22.0 Lakhs", "Rs. 22.5 Lakhs", "Rs. 23.0 Lakhs"],
    correctOption: 2,
  },
  {
    questionText: "Find the next term in the growth series: 2, 6, 18, 54, ?",
    options: ["108", "144", "162", "180"],
    correctOption: 2,
  },
  {
    questionText: "If MARKET is coded as LZQJDS (-1 shift), how is GROWTH coded?",
    options: ["FQNVSD", "FQNVSI", "FQNVTI", "HQPXUI"],
    correctOption: 0,
  },
  {
    questionText: "A BDO supervises 4 Sales Officers. Each Sales Officer handles 15 dealers, and 20% of total dealers are Grade-A accounts. How many Grade-A accounts exist?",
    options: ["10", "12", "15", "18"],
    correctOption: 1,
  },
  {
    questionText: "Statements: All institutional tenders require technical approval. Project X is an institutional tender. Conclusion:",
    options: [
      "Project X requires technical approval",
      "Project X will definitely be rejected",
      "Only Project X has technical specs",
      "None of the above",
    ],
    correctOption: 0,
  },
  {
    questionText: "In a market of Rs. 50 Crore potential, Strongmate targets 8% share in Year 1. What is the target revenue?",
    options: ["Rs. 2 Crore", "Rs. 4 Crore", "Rs. 5 Crore", "Rs. 8 Crore"],
    correctOption: 1,
  },
  {
    questionText: "Find the odd one out: ROI, EBITDA, DSO, Celsius.",
    options: ["ROI", "EBITDA", "DSO", "Celsius"],
    correctOption: 3,
  },
  {
    questionText: "Complete the alpha-numeric series: A2, C6, E12, G20, ?",
    options: ["I28", "I30", "H30", "J32"],
    correctOption: 1,
  },
  {
    questionText: "A distributor's credit cycle is 30 days. If monthly billing is Rs. 9 Lakhs uniformly across 30 days, what is average receivable exposure?",
    options: ["Rs. 3 Lakhs", "Rs. 6 Lakhs", "Rs. 9 Lakhs", "Rs. 12 Lakhs"],
    correctOption: 2,
  },
  {
    questionText: "Guwahati is East of Siliguri. Dibrugarh is East of Guwahati. Jorhat is between Guwahati and Dibrugarh. Which city is farthest West?",
    options: ["Guwahati", "Dibrugarh", "Jorhat", "Siliguri"],
    correctOption: 3,
  },
  {
    questionText: "If 3 BDOs sign 18 institutional MOUs in 6 months, how many MOUs can 5 BDOs sign in 6 months at the same rate?",
    options: ["24", "28", "30", "36"],
    correctOption: 2,
  },
  {
    questionText: "Choose the logical sequence: 1. Proposal Submission, 2. Market Research, 3. Contract Signing, 4. Client Identification, 5. Negotiation.",
    options: ["2, 4, 1, 5, 3", "4, 2, 1, 3, 5", "2, 1, 4, 5, 3", "1, 2, 4, 5, 3"],
    correctOption: 0,
  },
  {
    questionText: "What is the missing number in the matrix row: [4, 9, 20], [5, 11, 24], [6, 13, ?]?",
    options: ["26", "28", "30", "32"],
    correctOption: 1,
  },
  {
    questionText: "A product has 40% gross margin on Rs. 1,000 selling price. If a 10% promotional rebate is given on selling price, what is the new gross margin amount (cost stays Rs. 600)?",
    options: ["Rs. 250", "Rs. 300", "Rs. 340", "Rs. 360"],
    correctOption: 1,
  },
  {
    questionText: "Analogy: Strategy : Execution :: Blueprint : ?",
    options: ["Demolition", "Construction", "Invoice", "Penalty"],
    correctOption: 1,
  },
  {
    questionText: "In a survey of 100 builders, 60 use liquid membranes, 50 use SBR bonding agents, and 20 use both. How many use neither?",
    options: ["5", "10", "15", "20"],
    correctOption: 1,
  },
  {
    questionText: "Find the wrong number in the series: 12, 24, 36, 48, 62, 72",
    options: ["24", "36", "62", "72"],
    correctOption: 2,
  },
  {
    questionText: "If '×' means '÷', '-' means '+', '+' means '×', evaluate: 12 + 3 × 6 - 4",
    options: ["8", "10", "12", "14"],
    correctOption: 1,
  },
  {
    questionText: "A team meeting starts at 10:00 AM. Five agenda items take 15, 20, 10, 25, and 20 minutes respectively. When does the meeting end?",
    options: ["11:15 AM", "11:20 AM", "11:30 AM", "11:45 AM"],
    correctOption: 2,
  },
  {
    questionText: "Which assumption is most valid behind: 'Opening a regional warehouse in Guwahati will cut delivery lead time in Assam'?",
    options: [
      "Local buffer stock reduces transit distance from distant plants",
      "Customers stop buying waterproofing during monsoon",
      "Sales Officers no longer need to visit dealers",
      "Warehouses manufacture raw cement",
    ],
    correctOption: 0,
  },
];

// 4. SOFTWARE DEVELOPER — 20 Unique Algorithmic, Binary, Pattern & Logical Reasoning MCQs
export const SOFTWARE_DEV_REASONING: ReasoningMcq[] = [
  {
    questionText: "Find the next number in the power/offset series: 2, 5, 11, 23, 47, ?",
    options: ["93", "94", "95", "96"],
    correctOption: 2,
  },
  {
    questionText: "In binary representation, what is the decimal value of 10110?",
    options: ["18", "20", "22", "24"],
    correctOption: 2,
  },
  {
    questionText: "If CODE is encoded as 3-15-4-5, how is API encoded?",
    options: ["1-16-9", "1-15-9", "2-16-9", "1-16-10"],
    correctOption: 0,
  },
  {
    questionText: "A loop runs from i = 1 to i <= 64, doubling i each step (i = i * 2). How many times does the loop body execute?",
    options: ["5", "6", "7", "8"],
    correctOption: 2,
  },
  {
    questionText: "Given boolean logic: P = true, Q = false, R = true. What is (!P || Q) && R?",
    options: ["true", "false", "null", "undefined"],
    correctOption: 1,
  },
  {
    questionText: "Find the odd one out: PostgreSQL, MySQL, SQLite, TailwindCSS.",
    options: ["PostgreSQL", "MySQL", "SQLite", "TailwindCSS"],
    correctOption: 3,
  },
  {
    questionText: "An API handles 250 requests per second. How many requests does it process in 2 minutes?",
    options: ["15,000", "25,000", "30,000", "35,000"],
    correctOption: 2,
  },
  {
    questionText: "What comes next in the hexadecimal sequence: 0x08, 0x0A, 0x0C, 0x0E, ?",
    options: ["0x0F", "0x10", "0x12", "0x14"],
    correctOption: 1,
  },
  {
    questionText: "Trace the dry run: let a = 5, b = 3; a = a + b; b = a - b; a = a - b; What are (a, b) now?",
    options: ["(5, 3)", "(3, 5)", "(8, 5)", "(3, 8)"],
    correctOption: 1,
  },
  {
    questionText: "In a sorted array of 1,024 elements, at most how many comparisons does Binary Search need in the worst case?",
    options: ["10", "11", "32", "512"],
    correctOption: 1,
  },
  {
    questionText: "Statements: Every REST endpoint returns a status code. /api/jobs is a REST endpoint. Conclusion:",
    options: [
      "/api/jobs returns a status code",
      "/api/jobs always returns 404",
      "Only GET routes return status codes",
      "None of these",
    ],
    correctOption: 0,
  },
  {
    questionText: "If 4 developers resolve 24 tickets in 3 days, how many days will 6 developers take to resolve 24 tickets at the same rate?",
    options: ["1 day", "2 days", "3 days", "4 days"],
    correctOption: 1,
  },
  {
    questionText: "Find the missing term in the Fibonacci-like sequence: 1, 1, 2, 3, 5, 8, 13, ?",
    options: ["18", "20", "21", "23"],
    correctOption: 2,
  },
  {
    questionText: "A 15 MB upload is compressed by 40%. What is the compressed file size?",
    options: ["6 MB", "8 MB", "9 MB", "11 MB"],
    correctOption: 2,
  },
  {
    questionText: "Which order represents the standard Software Development Lifecycle?",
    options: [
      "Requirements -> Design -> Implementation -> Testing -> Deployment",
      "Testing -> Deployment -> Requirements -> Design -> Implementation",
      "Deployment -> Design -> Testing -> Requirements -> Implementation",
      "Implementation -> Requirements -> Deployment -> Testing -> Design",
    ],
    correctOption: 0,
  },
  {
    questionText: "If stack operations are: PUSH(10), PUSH(20), POP(), PUSH(30), POP(). Which value remains on top?",
    options: ["10", "20", "30", "Empty"],
    correctOption: 0,
  },
  {
    questionText: "Spot the pattern error in: 1, 4, 9, 16, 27, 36, 49",
    options: ["4", "16", "27", "36"],
    correctOption: 2,
  },
  {
    questionText: "A server uptime SLA is 99.9% over 1,000 hours. Maximum allowed downtime is:",
    options: ["0.1 hours", "1 hour", "10 hours", "100 hours"],
    correctOption: 1,
  },
  {
    questionText: "Analogy: Primary Key : Uniqueness :: Foreign Key : ?",
    options: [
      "Referential Integrity",
      "CSS Styling",
      "Compression",
      "Encryption",
    ],
    correctOption: 0,
  },
  {
    questionText: "Module A depends on B, and B depends on C. C fails to load. Which modules fail?",
    options: ["Only C", "B and C only", "A, B, and C", "None"],
    correctOption: 2,
  },
];

// 5. HR EXECUTIVE — 20 Unique Verbal, Scheduling, Policy & Analytical Reasoning MCQs
export const HR_REASONING: ReasoningMcq[] = [
  {
    questionText: "Find the next number in the headcount series: 18, 24, 31, 39, 48, ?",
    options: ["56", "57", "58", "60"],
    correctOption: 2,
  },
  {
    questionText: "If HIRE is coded as IJTF, how is TEAM coded in the same pattern?",
    options: ["UFBN", "TFBN", "UFAN", "VECO"],
    correctOption: 0,
  },
  {
    questionText: "Out of 120 job applicants, 40% cleared the online exam and half of those cleared the interview. How many candidates were selected?",
    options: ["20", "24", "30", "48"],
    correctOption: 1,
  },
  {
    questionText: "Five candidates (P, Q, R, S, T) are scheduled for interviews. P is before Q, R is after Q, S is first, and T is last. Who is scheduled 3rd?",
    options: ["P", "Q", "R", "S"],
    correctOption: 1,
  },
  {
    questionText: "Find the odd one out: Offer Letter, Onboarding, Payslip, Concrete Mixer.",
    options: ["Offer Letter", "Onboarding", "Payslip", "Concrete Mixer"],
    correctOption: 3,
  },
  {
    questionText: "Statements: All shortlisted candidates completed the assignment. Kavya did not complete the assignment. Conclusion:",
    options: [
      "Kavya is not shortlisted",
      "Kavya is selected",
      "Kavya topped the exam",
      "Cannot be determined",
    ],
    correctOption: 0,
  },
  {
    questionText: "A training session runs from 10:30 AM to 4:00 PM with a 45-minute lunch break and two 15-minute tea breaks. Actual training duration?",
    options: ["4 hrs 15 mins", "4 hrs 30 mins", "4 hrs 45 mins", "5 hrs 15 mins"],
    correctOption: 0,
  },
  {
    questionText: "Complete the letter pattern: AZ, BY, CX, DW, ?",
    options: ["EU", "EV", "FV", "EW"],
    correctOption: 1,
  },
  {
    questionText: "In a department of 50 employees, 30 are in Sales and 25 are based in Odisha. If everyone is in at least one group, how many Odisha employees are in Sales?",
    options: ["5", "10", "15", "20"],
    correctOption: 0,
  },
  {
    questionText: "If 6 HR interviews take 3 hours in one panel, how long will 10 interviews take at the exact same pace?",
    options: ["4 hours", "4.5 hours", "5 hours", "6 hours"],
    correctOption: 2,
  },
  {
    questionText: "Choose the correct sequence for hiring: 1. Offer Rollout, 2. Screening, 3. Requisition, 4. Onboarding, 5. Interview.",
    options: ["3, 2, 5, 1, 4", "2, 3, 5, 1, 4", "3, 5, 2, 1, 4", "3, 2, 1, 5, 4"],
    correctOption: 0,
  },
  {
    questionText: "Analogy: Appraisal : Performance :: Audit : ?",
    options: ["Compliance", "Vacation", "Salary Advance", "Canteen"],
    correctOption: 0,
  },
  {
    questionText: "An employee joins on 1st March of a non-leap year. On which date do they complete exactly 90 days (counting 1st March as Day 1)?",
    options: ["28th May", "29th May", "30th May", "31st May"],
    correctOption: 1,
  },
  {
    questionText: "Find the missing number: 7, 14, 28, 56, ?",
    options: ["84", "96", "112", "124"],
    correctOption: 2,
  },
  {
    questionText: "Pointing to an employee badge, Vikram says, 'She is the daughter of my mother's only daughter.' Who is the employee to Vikram?",
    options: ["Sister", "Niece", "Cousin", "Aunt"],
    correctOption: 1,
  },
  {
    questionText: "If monthly attrition is 2 employees out of 100, what is the annual attrition rate at that constant monthly pace?",
    options: ["12%", "18%", "24%", "26%"],
    correctOption: 2,
  },
  {
    questionText: "Which word CANNOT be formed from 'RECRUITMENT'?",
    options: ["RECRUIT", "MENTOR", "ENTER", "CURE"],
    correctOption: 1,
  },
  {
    questionText: "A panel scores 4 competencies out of 5 each. A candidate gets 4, 5, 3, and 4. What is the percentage score?",
    options: ["75%", "80%", "85%", "90%"],
    correctOption: 1,
  },
  {
    questionText: "Find the wrong term in the series: 5, 10, 20, 35, 80, 160",
    options: ["10", "20", "35", "80"],
    correctOption: 2,
  },
  {
    questionText: "Two employees leave the office in opposite directions walking 6 km East and 8 km West respectively. How far apart are they?",
    options: ["2 km", "10 km", "14 km", "48 km"],
    correctOption: 2,
  },
];
