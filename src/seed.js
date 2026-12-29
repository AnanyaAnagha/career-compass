const { hashPassword } = require('./auth');

function buildSeedData() {
  const streams = [
    {
      id: 'engineering-cs',
      name: 'Engineering — CS & IT',
      shortName: 'CS & IT',
      category: 'Engineering',
      icon: 'code',
      accent: '#1B2A4A',
      tagline: 'Software engineering, AI/ML, cloud systems, and cybersecurity.',
      description: 'Computer Science and Information Technology power modern software, distributed systems, AI models, and fintech infrastructure. Strong demand spans product companies, global tech hubs, and high-growth startups.',
      degrees: ['B.Tech / B.E. in Computer Science', 'B.Tech in AI & Data Science', 'BCA + MCA', 'B.Sc Computer Science', 'M.Tech / MS in CS'],
      entranceExams: ['JEE Main & JEE Advanced', 'BITSAT', 'VITEEE / SRMJEEE', 'GATE CS', 'CUET UG'],
      topColleges: ['IIT Bombay, Delhi, Madras, Kanpur', 'IIIT Hyderabad & Bangalore', 'NIT Trichy, Surathkal, Warangal', 'BITS Pilani', 'DTU & NSUT Delhi'],
      keySkills: ['Data Structures & Algorithms', 'System Design', 'Python / Java / C++ / TypeScript', 'SQL & Cloud (AWS/GCP)', 'Git & CI/CD'],
      avgSalaryLpa: 12.4,
      highestSalaryLpa: 64.0,
      salaryRangeText: '₹6 – ₹28 LPA (Entry) · ₹35+ LPA (Tier-1 Product)',
      placementRate: 92,
      growthOutlook: 'High Growth (+18% YoY)',
      recruiters: ['Google', 'Microsoft', 'Amazon', 'Atlassian', 'Flipkart', 'TCS Digital', 'Infosys SP', 'Adobe'],
      subBranches: ['Computer Science (CSE)', 'Information Technology (IT)', 'AI & Machine Learning', 'Data Science', 'Cybersecurity'],
      roadmap: [
        { phase: 'Stage 1 · Class 11–12', detail: 'Focus on PCM, build problem-solving fundamentals, and prepare for JEE / state CET / BITSAT.' },
        { phase: 'Stage 2 · Year 1–2', detail: 'Master C++/Java/Python, discrete math, DBMS, OS, and start weekly practice on LeetCode & HackerRank.' },
        { phase: 'Stage 3 · Year 3', detail: 'Build 2–3 deployed projects, target summer internships, contribute to open source, and practice mock interviews.' },
        { phase: 'Stage 4 · Year 4 & Beyond', detail: 'Apply for campus & off-campus SDE roles, prepare system design basics, or pursue GATE / MS abroad.' }
      ]
    },
    {
      id: 'engineering-ec',
      name: 'Engineering — EC & Electrical',
      shortName: 'EC & EE',
      category: 'Engineering',
      icon: 'cpu',
      accent: '#C8603C',
      tagline: 'Semiconductors, VLSI, embedded systems, telecom, and 5G/IoT.',
      description: 'Electronics & Communication (EC/ECE) and Electrical Engineering drive chip design, autonomous hardware, telecom networks, EV powertrains, and robotics—surging with India’s semiconductor mission.',
      degrees: ['B.Tech in ECE / EIE', 'B.Tech in Electrical & Electronics (EEE)', 'B.Tech in Robotics & Automation', 'M.Tech in VLSI / Embedded Systems'],
      entranceExams: ['JEE Main & Advanced', 'GATE EC / EE', 'BITSAT', 'COMEDK / MHT-CET', 'IES / ESE'],
      topColleges: ['IIT Madras, Kharagpur, Roorkee', 'IISc Bangalore', 'NIT Surathkal & Warangal', 'BITS Pilani', 'IIIT Delhi & Allahabad'],
      keySkills: ['Digital Electronics & VLSI', 'Verilog / SystemVerilog', 'Embedded C & Microcontrollers', 'Signal Processing & RF', 'PCB Design & MATLAB'],
      avgSalaryLpa: 9.2,
      highestSalaryLpa: 48.0,
      salaryRangeText: '₹5 – ₹18 LPA (Entry) · ₹22–45 LPA (Core VLSI)',
      placementRate: 86,
      growthOutlook: 'Strong Surge (+16% YoY)',
      recruiters: ['Qualcomm', 'Texas Instruments', 'NVIDIA', 'Intel', 'AMD', 'Micron', 'Bosch', 'Siemens'],
      subBranches: ['Electronics & Comm. (ECE)', 'Electrical & Electronics (EEE)', 'VLSI & Chip Design', 'Embedded Systems & IoT', 'Instrumentation'],
      roadmap: [
        { phase: 'Stage 1 · Class 11–12', detail: 'Build strong physics intuition (electricity, magnetism, optics) alongside mathematics.' },
        { phase: 'Stage 2 · Year 1–2', detail: 'Learn circuit theory, analog/digital electronics, Embedded C, Arduino/STM32 hardware prototyping.' },
        { phase: 'Stage 3 · Year 3', detail: 'Pick VLSI, Embedded, or Signal Processing; complete hardware labs & target core internships.' },
        { phase: 'Stage 4 · Year 4 & Beyond', detail: 'Sit for core chip/hardware recruiters or write GATE EC/EE for M.Tech VLSI & PSU roles (ISRO, DRDO, BHEL).' }
      ]
    },
    {
      id: 'engineering-core',
      name: 'Engineering — Mechanical & Civil',
      shortName: 'Mech & Civil',
      category: 'Engineering',
      icon: 'compass',
      accent: '#3D7A62',
      tagline: 'EVs, aerospace, robotics, sustainable infrastructure, and smart cities.',
      description: 'Core engineering disciplines design the physical world—from electric vehicles, turbines, and aerospace systems to bridges, green buildings, and urban transit networks.',
      degrees: ['B.Tech in Mechanical / Aerospace', 'B.Tech in Civil / Structural', 'B.Tech in Mechatronics', 'M.Tech in Thermal / CAD / Structural'],
      entranceExams: ['JEE Main & Advanced', 'GATE ME / CE', 'ESE (Engineering Services)', 'State Engineering CETs'],
      topColleges: ['IIT Bombay, Madras, Roorkee', 'NIT Trichy, Surathkal, Calicut', 'Jadavpur University', 'BITS Pilani', 'Anna University (CEG)'],
      keySkills: ['SolidWorks / AutoCAD / CATIA', 'ANSYS / Finite Element Analysis', 'Thermodynamics & Fluid Mechanics', 'BIM / Revit (Civil)', 'Project Management'],
      avgSalaryLpa: 7.4,
      highestSalaryLpa: 28.0,
      salaryRangeText: '₹4.5 – ₹12 LPA (Core Entry) · ₹18+ LPA (PSU / EV)',
      placementRate: 80,
      growthOutlook: 'Steady Demand (+10% YoY)',
      recruiters: ['L&T', 'Tata Motors', 'Mahindra EV', 'Airbus', 'ISRO', 'NTPC', 'ONGC', 'Schlumberger'],
      subBranches: ['Mechanical Engineering', 'Civil & Structural', 'Aerospace Engineering', 'Mechatronics & Robotics', 'Chemical Engineering'],
      roadmap: [
        { phase: 'Stage 1 · Class 11–12', detail: 'Master mechanics, trigonometry, and vector calculus; target top IITs/NITs for core lab access.' },
        { phase: 'Stage 2 · Year 1–2', detail: 'Get hands-on with CAD tools, workshop labs, and student clubs (Formula Student / robotics / concrete canoe).' },
        { phase: 'Stage 3 · Year 3', detail: 'Intern with manufacturing, automotive, EPC, or PSU plants; practice core GATE fundamentals.' },
        { phase: 'Stage 4 · Year 4 & Beyond', detail: 'Apply to GET programs, PSU recruitment via GATE, or ESE / M.Tech specializations.' }
      ]
    },
    {
      id: 'medical',
      name: 'Doctor & Medical Sciences',
      shortName: 'Medical',
      category: 'Healthcare',
      icon: 'heart',
      accent: '#B4434A',
      tagline: 'Clinical medicine, surgery, dentistry, pharmacy, and biomedical research.',
      description: 'Medical and healthcare professionals safeguard public well-being through diagnosis, surgery, preventive care, clinical research, and biotechnology innovation.',
      degrees: ['MBBS (5.5 yrs incl. internship)', 'BDS (Dental Surgery)', 'B.Pharm / Pharm.D', 'B.Sc Nursing & Allied Health', 'MD / MS / DM Super-Specialty'],
      entranceExams: ['NEET UG', 'NEET PG / INI-CET', 'AIIMS Paramedical / Nursing', 'GPAT (Pharmacy)', 'USMLE / PLAB (Abroad)'],
      topColleges: ['AIIMS New Delhi & Jodhpur', 'CMC Vellore', 'JIPMER Puducherry', 'MAMC Delhi', 'AFMC Pune & KGMU Lucknow'],
      keySkills: ['Clinical Reasoning & Diagnostics', 'Anatomy, Physiology & Pharmacology', 'Patient Communication & Ethics', 'Evidence-Based Medicine', 'Resilience & Stamina'],
      avgSalaryLpa: 10.5,
      highestSalaryLpa: 45.0,
      salaryRangeText: '₹6 – ₹12 LPA (MBBS Resident) · ₹18–45+ LPA (MD/MS Specialist)',
      placementRate: 96,
      growthOutlook: 'Recession-Proof (+15% YoY)',
      recruiters: ['AIIMS & Govt Hospitals', 'Apollo Hospitals', 'Fortis Healthcare', 'Max Healthcare', 'Manipal Hospitals', 'Sun Pharma', 'WHO / ICMR'],
      subBranches: ['MBBS (Medicine & Surgery)', 'BDS (Dentistry)', 'B.Pharm / Clinical Research', 'Nursing & Allied Health', 'Biotechnology'],
      roadmap: [
        { phase: 'Stage 1 · Class 11–12', detail: 'Focus deeply on NCERT Biology, Chemistry, and Physics; take timed NEET UG mock tests weekly.' },
        { phase: 'Stage 2 · MBBS Years 1–4.5', detail: 'Build strong pre-clinical & clinical foundations alongside active hospital ward postings.' },
        { phase: 'Stage 3 · Internship (1 Year)', detail: 'Rotate across medicine, surgery, pediatrics, and OB-GYN while preparing for NEET PG / INI-CET.' },
        { phase: 'Stage 4 · Specialization', detail: 'Complete MD/MS residency (3 yrs) or pursue hospital management, public health (MPH), or medical research.' }
      ]
    },
    {
      id: 'law',
      name: 'Lawyer & Legal Studies',
      shortName: 'Law',
      category: 'Legal',
      icon: 'scale',
      accent: '#6B4E2E',
      tagline: 'Corporate law, litigation, IPR, cyber law, judiciary, and public policy.',
      description: 'Legal careers combine analytical precision, persuasive advocacy, and deep institutional knowledge across top corporate law firms, courts, startups, judiciary, and global NGOs.',
      degrees: ['5-Year Integrated BA LLB / BBA LLB', '3-Year LLB (Post-Graduation)', 'LLM (Specialization)', 'Company Secretary (CS)'],
      entranceExams: ['CLAT UG / PG', 'AILET (NLU Delhi)', 'LSAT India / SLAT', 'MHCET Law', 'Judicial Services Exams'],
      topColleges: ['NLSIU Bengaluru', 'NLU Delhi', 'NALSAR Hyderabad', 'WBNUJS Kolkata', 'Faculty of Law, DU & GLC Mumbai'],
      keySkills: ['Legal Research & Case Reading', 'Contract Drafting & Negotiation', 'Moot Court Advocacy', 'Critical & Logical Reasoning', 'Constitutional & Corporate Law'],
      avgSalaryLpa: 8.8,
      highestSalaryLpa: 32.0,
      salaryRangeText: '₹4 – ₹8 LPA (Litigation Entry) · ₹14–22 LPA (Tier-1 Law Firm)',
      placementRate: 84,
      growthOutlook: 'Expanding (+13% YoY)',
      recruiters: ['Cyril Amarchand Mangaldas', 'Shardul Amarchand', 'Khaitan & Co', 'AZB & Partners', 'Trilegal', 'Luthra & Luthra', 'In-House Tech Legal'],
      subBranches: ['Corporate & M&A Law', 'Litigation & Trial Advocacy', 'IPR & Cyber/Tech Law', 'Constitutional & Public Policy', 'Judicial Services'],
      roadmap: [
        { phase: 'Stage 1 · Class 11–12', detail: 'Practice reading comprehension, current affairs, and legal reasoning passages for CLAT / AILET.' },
        { phase: 'Stage 2 · Year 1–3', detail: 'Participate in moot courts, publish legal articles, and intern with trial advocates & NGOs.' },
        { phase: 'Stage 3 · Year 4–5', detail: 'Complete assessment internships at Tier-1/Tier-2 law firms or clerk with High Court / Supreme Court judges.' },
        { phase: 'Stage 4 · Post-Degree', detail: 'Clear the AIBE Bar Exam to practice, join corporate counsel, prepare for Judiciary, or pursue LLM.' }
      ]
    },
    {
      id: 'commerce',
      name: 'Commerce, Finance & Management',
      shortName: 'Finance & Biz',
      category: 'Business',
      icon: 'chart',
      accent: '#2D6A7A',
      tagline: 'Chartered accountancy, investment banking, consulting, and FinTech.',
      description: 'Commerce and finance shape how capital flows, companies scale, and strategies succeed—spanning CA, CFA, management consulting, product management, and startups.',
      degrees: ['B.Com (Hons) / BBA / BMS', 'Chartered Accountancy (CA)', 'CFA Charter / CS / CMA', 'MBA (Finance / Strategy)'],
      entranceExams: ['CA Foundation / Inter / Final', 'CAT / XAT / GMAT', 'IPMAT (IIM Indore/Rohtak)', 'CUET UG', 'CFA Levels I–III'],
      topColleges: ['SRCC, Hindu & Hansraj (DU)', 'IIM Ahmedabad, Bangalore, Calcutta', 'St. Xavier’s Mumbai', 'NMIMS & Christ University', 'ISB Hyderabad'],
      keySkills: ['Financial Modeling & Excel', 'Accounting & Taxation', 'Valuation & Equity Research', 'SQL & Business Analytics', 'Executive Communication'],
      avgSalaryLpa: 9.8,
      highestSalaryLpa: 38.0,
      salaryRangeText: '₹6 – ₹14 LPA (CA / Analyst) · ₹22–38 LPA (IIM / IB / Consulting)',
      placementRate: 88,
      growthOutlook: 'Strong (+14% YoY)',
      recruiters: ['Deloitte', 'EY', 'PwC', 'KPMG', 'Goldman Sachs', 'JP Morgan', 'McKinsey', 'BCG'],
      subBranches: ['Chartered Accountancy (CA)', 'Investment Banking', 'Management Consulting', 'FinTech & Analytics', 'Product Management'],
      roadmap: [
        { phase: 'Stage 1 · Class 11–12', detail: 'Build clarity in accountancy, economics, and quantitative aptitude; target CUET / IPMAT / CA Foundation.' },
        { phase: 'Stage 2 · Undergrad / Articleship', detail: 'Complete internships or CA articleship alongside Excel financial modeling & valuation projects.' },
        { phase: 'Stage 3 · Certifications', detail: 'Clear CA Inter/Final or CFA Level I/II, or prepare for CAT / GMAT for top MBA programs.' },
        { phase: 'Stage 4 · Career Track', detail: 'Enter Big 4, corporate finance, consulting, PE/VC, or high-growth FinTech leadership tracks.' }
      ]
    },
    {
      id: 'design',
      name: 'Architecture & Product Design',
      shortName: 'Design & Arch',
      category: 'Creative',
      icon: 'layers',
      accent: '#9C5C3D',
      tagline: 'UI/UX product design, architecture, industrial design, and spatial craft.',
      description: 'Designers and architects combine empathy, aesthetics, and engineering constraints to craft intuitive digital products, sustainable buildings, and iconic consumer hardware.',
      degrees: ['B.Des (UI/UX, Industrial, Comm.)', 'B.Arch (5 Years)', 'M.Des (IITs / NID)', 'BFA / Digital Media'],
      entranceExams: ['UCEED & CEED (IIT Bombay)', 'NID DAT', 'NATA / JEE Main Paper 2', 'NIFT Entrance Exam'],
      topColleges: ['NID Ahmedabad', 'IDC IIT Bombay & IIT Delhi', 'SPA Delhi', 'CEPT Ahmedabad', 'NIFT Delhi & Srishti Manipal'],
      keySkills: ['Figma & Prototyping', 'User Research & Systems Thinking', 'AutoCAD / Rhino / SketchUp', 'Visual Storytelling & Typography', 'Design Critique'],
      avgSalaryLpa: 8.5,
      highestSalaryLpa: 30.0,
      salaryRangeText: '₹5 – ₹14 LPA (Entry) · ₹18–30 LPA (Senior Product Designer)',
      placementRate: 83,
      growthOutlook: 'Fast Growing (+15% YoY)',
      recruiters: ['Swiggy', 'Zomato', 'Razorpay', 'CRED', 'Microsoft Design', 'Hafeez Contractor', 'Studio Lotus', 'Fossil'],
      subBranches: ['UI/UX & Product Design', 'Architecture (B.Arch)', 'Industrial & Mobility Design', 'Graphic & Brand Design', 'Interior & Urban Design'],
      roadmap: [
        { phase: 'Stage 1 · Class 11–12', detail: 'Practice sketching, perspective, spatial reasoning, and prepare for UCEED, NID DAT, or NATA.' },
        { phase: 'Stage 2 · Year 1–2', detail: 'Learn design foundations, typography, CAD/Figma, and document real-world design critiques.' },
        { phase: 'Stage 3 · Year 3', detail: 'Build a sharp 3–4 case-study portfolio showing problem discovery, iteration, and measurable outcomes.' },
        { phase: 'Stage 4 · Year 4 & Beyond', detail: 'Target design studios, tech product teams, architecture practices, or M.Des at IITs/NID.' }
      ]
    },
    {
      id: 'civil-services',
      name: 'Civil Services & Defence',
      shortName: 'Civil & Defence',
      category: 'Public Sector',
      icon: 'shield',
      accent: '#324B3E',
      tagline: 'IAS/IPS administration, foreign service, armed forces, and policy leadership.',
      description: 'Public service careers offer unmatched responsibility and national impact—from district governance and diplomacy to commissioned officer roles in the Army, Navy, and Air Force.',
      degrees: ['Any Bachelor’s Degree (BA, B.Sc, B.Tech, MBBS, LLB)', 'NDA Cadets (Post-12th)', 'Master’s in Public Policy'],
      entranceExams: ['UPSC Civil Services (CSE)', 'UPSC CDS / NDA / AFCAT', 'SSC CGL', 'State PSC (UPPCS, MPSC, etc.)', 'RBI Grade B'],
      topColleges: ['LBSNAA Mussoorie (Training)', 'NDA Khadakwasla', 'IMA Dehradun', 'DU / JNU / IITs (Prep Hubs)'],
      keySkills: ['Current Affairs & Polity', 'Structured Essay Writing', 'Analytical & Ethical Judgment', 'Quantitative & Logical Speed', 'Leadership & Fitness (Defence)'],
      avgSalaryLpa: 9.0,
      highestSalaryLpa: 20.0,
      salaryRangeText: '₹8 – ₹14 LPA (Pay Level 10 + Perks, Housing & Pension)',
      placementRate: 100,
      growthOutlook: 'Prestige & Stability',
      recruiters: ['IAS / IPS / IFS', 'Indian Army / Navy / Air Force', 'RBI & SEBI', 'Ministry of External Affairs', 'State Administrations'],
      subBranches: ['UPSC CSE (IAS/IPS/IFS)', 'Defence (NDA / CDS / AFCAT)', 'SSC CGL & Central Govt', 'RBI / Banking Regulatory', 'State PSC Services'],
      roadmap: [
        { phase: 'Stage 1 · Foundation', detail: 'Read NCERTs (Class 6–12) for History, Geography, Polity, Economy; follow a daily national newspaper.' },
        { phase: 'Stage 2 · Graduation / NDA', detail: 'Keep a solid graduation backup while building answer writing habits or preparing for SSB interviews.' },
        { phase: 'Stage 3 · Intensive Prep', detail: 'Solve 10+ years of PYQs, complete test series for Prelims & Mains, and master your optional subject.' },
        { phase: 'Stage 4 · Interview & Service', detail: 'Clear the Personality Test / SSB board and enter national academy training.' }
      ]
    }
  ];

  const aptitudeLinks = [
    // Engineering CS
    {
      id: 'apt-1',
      streamIds: ['engineering-cs'],
      title: 'LeetCode',
      category: 'DSA & Coding Interviews',
      difficulty: 'Beginner → Hard',
      cost: 'Freemium',
      description: 'The industry-standard platform for Data Structures, Algorithms, SQL, and real FAANG/product company interview problems.',
      url: 'https://leetcode.com/problemset/',
      highlight: true
    },
    {
      id: 'apt-2',
      streamIds: ['engineering-cs', 'engineering-ec'],
      title: 'HackerRank',
      category: 'Skill Certifications & Coding',
      difficulty: 'Beginner → Intermediate',
      cost: 'Free',
      description: 'Structured practice tracks in Python, C++, Java, SQL, problem solving, and shareable verified skill certificates.',
      url: 'https://www.hackerrank.com/dashboard',
      highlight: true
    },
    {
      id: 'apt-3',
      streamIds: ['engineering-cs'],
      title: 'Codeforces',
      category: 'Competitive Programming',
      difficulty: 'Intermediate → Expert',
      cost: 'Free',
      description: 'Rated live algorithmic contests that sharpen speed, math intuition, and edge-case thinking for top tech roles.',
      url: 'https://codeforces.com/problemset',
      highlight: false
    },
    {
      id: 'apt-4',
      streamIds: ['engineering-cs', 'engineering-ec', 'engineering-core'],
      title: 'GeeksforGeeks Practice',
      category: 'CS Core & Placement Prep',
      difficulty: 'All Levels',
      cost: 'Freemium',
      description: 'Company-wise coding archives, OS/DBMS/CN quizzes, and curated DSA sheets for campus placements.',
      url: 'https://www.geeksforgeeks.org/explore',
      highlight: false
    },
    {
      id: 'apt-5',
      streamIds: ['engineering-cs'],
      title: 'CodeChef',
      category: 'Weekly Coding Contests',
      difficulty: 'Beginner → Advanced',
      cost: 'Freemium',
      description: 'Beginner-friendly roadmap and weekly Starters contests popular across Indian engineering colleges.',
      url: 'https://www.codechef.com/practice',
      highlight: false
    },
    // General & Campus Aptitude
    {
      id: 'apt-6',
      streamIds: ['engineering-cs', 'engineering-ec', 'engineering-core', 'commerce', 'law', 'civil-services'],
      title: 'IndiaBIX',
      category: 'Quantitative, Logical & Technical MCQ',
      difficulty: 'All Levels',
      cost: 'Free',
      description: 'Classic free repository of quantitative aptitude, verbal reasoning, data interpretation, and branch-wise EC/Mech/Civil MCQs.',
      url: 'https://www.indiabix.com/',
      highlight: true
    },
    {
      id: 'apt-7',
      streamIds: ['engineering-cs', 'engineering-ec', 'engineering-core', 'commerce'],
      title: 'PrepInsta Placement Aptitude',
      category: 'Company-Specific Mock Tests',
      difficulty: 'Beginner → Intermediate',
      cost: 'Freemium',
      description: 'Updated aptitude patterns and practice questions for TCS NQT, Infosys, Wipro, Accenture, and Cognizant.',
      url: 'https://prepinsta.com/',
      highlight: false
    },
    // Engineering EC & Core
    {
      id: 'apt-8',
      streamIds: ['engineering-ec', 'engineering-core', 'engineering-cs'],
      title: 'GATE Overflow',
      category: 'GATE PYQs & Technical Discussion',
      difficulty: 'Intermediate → Hard',
      cost: 'Free',
      description: 'Community-verified solutions to previous-year GATE questions with deep conceptual explanations and mock series.',
      url: 'https://gateoverflow.in/',
      highlight: true
    },
    {
      id: 'apt-9',
      streamIds: ['engineering-ec', 'engineering-core'],
      title: 'Sanfoundry Engineering MCQs',
      category: 'EC, Electrical, Mech & Civil Quizzes',
      difficulty: 'All Levels',
      cost: 'Free',
      description: 'Over 1,000+ topic-wise MCQ tests covering VLSI, circuits, thermodynamics, strength of materials, and surveying.',
      url: 'https://www.sanfoundry.com/',
      highlight: true
    },
    {
      id: 'apt-10',
      streamIds: ['engineering-ec'],
      title: 'HDLBits (Verilog Practice)',
      category: 'VLSI & Digital Logic Lab',
      difficulty: 'Beginner → Hard',
      cost: 'Free',
      description: 'Interactive LeetCode-style circuit simulator to practice Verilog digital logic design directly in your browser.',
      url: 'https://hdlbits.01xz.net/wiki/Main_Page',
      highlight: false
    },
    // Medical
    {
      id: 'apt-11',
      streamIds: ['medical'],
      title: 'NTA Official Mock Tests',
      category: 'NEET UG Official Interface',
      difficulty: 'Exam Standard',
      cost: 'Free',
      description: 'Official National Testing Agency practice tests simulating real exam timing and subject-wise evaluation.',
      url: 'https://nta.ac.in/Quiz',
      highlight: true
    },
    {
      id: 'apt-12',
      streamIds: ['medical'],
      title: 'Khan Academy Medicine & Bio',
      category: 'Conceptual Visual Tests',
      difficulty: 'Beginner → Intermediate',
      cost: 'Free',
      description: 'High-clarity anatomy, physiology, biochemistry, and organ-system mastery quizzes for NEET and MBBS prep.',
      url: 'https://www.khanacademy.org/science/health-and-medicine',
      highlight: true
    },
    {
      id: 'apt-13',
      streamIds: ['medical'],
      title: 'Marrow NEET PG QBank',
      category: 'Clinical & PG Mock Tests',
      difficulty: 'MBBS / Postgraduate',
      cost: 'Freemium',
      description: 'Widely trusted clinical case-based question bank and grand tests for MBBS students aiming for NEET PG & INI-CET.',
      url: 'https://www.marrow.com/',
      highlight: false
    },
    {
      id: 'apt-14',
      streamIds: ['medical'],
      title: 'ALLEN Online Test Series',
      category: 'NEET UG Timed Assessments',
      difficulty: 'Exam Standard',
      cost: 'Paid / Free Samples',
      description: 'All-India ranked mock tests with detailed biology, physics, and chemistry error analytics.',
      url: 'https://www.allen.ac.in/',
      highlight: false
    },
    // Law
    {
      id: 'apt-15',
      streamIds: ['law'],
      title: 'Consortium of NLUs (CLAT)',
      category: 'Official Sample Papers',
      difficulty: 'Exam Standard',
      cost: 'Free / Registered',
      description: 'Official CLAT UG & PG notifications, syllabus guides, and authentic sample reading-comprehension passages.',
      url: 'https://consortiumofnlus.ac.in/',
      highlight: true
    },
    {
      id: 'apt-16',
      streamIds: ['law'],
      title: 'Lawctopus',
      category: 'Moot Courts, Internships & Tests',
      difficulty: 'All Levels',
      cost: 'Free',
      description: 'India’s largest portal for law internships, moot court competitions, essay contests, and CLAT prep guidance.',
      url: 'https://www.lawctopus.com/',
      highlight: true
    },
    {
      id: 'apt-17',
      streamIds: ['law'],
      title: 'LiveLaw',
      category: 'Supreme Court & Case Updates',
      difficulty: 'Intermediate → Pro',
      cost: 'Freemium',
      description: 'Essential daily digest of landmark judgments, constitutional debates, and legal reasoning current affairs.',
      url: 'https://www.livelaw.in/',
      highlight: false
    },
    // Commerce
    {
      id: 'apt-18',
      streamIds: ['commerce'],
      title: 'ICAI BoS Knowledge Portal',
      category: 'Official CA Mock Test Papers',
      difficulty: 'Foundation → Final',
      cost: 'Free',
      description: 'Downloadable RTPs, MTPs, study modules, and revision quizzes directly from the Institute of Chartered Accountants of India.',
      url: 'https://boslive.icai.org/',
      highlight: true
    },
    {
      id: 'apt-19',
      streamIds: ['commerce'],
      title: 'Investopedia Stock Simulator',
      category: 'Hands-On Finance Practice',
      difficulty: 'Beginner → Intermediate',
      cost: 'Free',
      description: 'Trade virtual equities and analyze portfolio risk/return metrics before real investment banking or finance interviews.',
      url: 'https://www.investopedia.com/simulator/',
      highlight: true
    },
    {
      id: 'apt-20',
      streamIds: ['commerce', 'civil-services', 'engineering-core'],
      title: 'Testbook Mock Tests',
      category: 'CAT, SSC, Banking & GATE',
      difficulty: 'All Levels',
      cost: 'Freemium',
      description: 'Timed full-length mock test series covering quantitative aptitude, verbal, banking, SSC, and state exams.',
      url: 'https://testbook.com/',
      highlight: false
    },
    // Design
    {
      id: 'apt-21',
      streamIds: ['design'],
      title: 'UCEED Official (IIT Bombay)',
      category: 'Design Aptitude Past Papers',
      difficulty: 'Exam Standard',
      cost: 'Free',
      description: 'Official undergraduate design entrance papers focusing on visualization, spatial ability, and creative problem solving.',
      url: 'https://www.uceed.iitb.ac.in/',
      highlight: true
    },
    {
      id: 'apt-22',
      streamIds: ['design'],
      title: 'Laws of UX & Usability Quizzes',
      category: 'UI/UX Product Design',
      difficulty: 'Beginner → Intermediate',
      cost: 'Free',
      description: 'Psychology-backed heuristics and best practices every product designer applies in portfolio case studies.',
      url: 'https://lawsofux.com/',
      highlight: false
    },
    // Civil Services
    {
      id: 'apt-23',
      streamIds: ['civil-services'],
      title: 'UPSC Official Previous Papers',
      category: 'CSE, CDS & NDA Archives',
      difficulty: 'Exam Standard',
      cost: 'Free',
      description: 'Authentic archive of UPSC Prelims, Mains, NDA, and Engineering Services question papers.',
      url: 'https://upsc.gov.in/examinations/previous-question-papers',
      highlight: true
    },
    {
      id: 'apt-24',
      streamIds: ['civil-services'],
      title: 'Drishti IAS Daily Quizzes',
      category: 'Current Affairs & GS Prelims',
      difficulty: 'Intermediate → Hard',
      cost: 'Free',
      description: 'Daily editorial analysis, static GS quizzes, and CSAT practice built around the UPSC syllabus.',
      url: 'https://www.drishtiias.com/quiz',
      highlight: true
    }
  ];

  const scholarships = [
    {
      id: 'sch-1',
      title: 'Central Sector Scheme of Scholarship (NSP)',
      provider: 'Ministry of Education, Govt. of India',
      amount: '₹12,000 – ₹20,000 / year',
      deadline: '2027-01-31',
      category: 'Government',
      streams: ['all'],
      eligibility: 'Above 80th percentile in Class 12 board exam; family income below ₹4.5 Lakh/year.',
      description: 'Merit-based financial support for meritorious undergraduate and postgraduate students enrolled in recognized Indian institutions.',
      url: 'https://scholarships.gov.in/',
      active: true,
      featured: true,
      updatedAt: '2026-12-20T09:00:00Z'
    },
    {
      id: 'sch-2',
      title: 'AICTE Pragati Scholarship for Girls',
      provider: 'All India Council for Technical Education',
      amount: '₹50,000 / year',
      deadline: '2027-01-18',
      category: 'Women in STEM',
      streams: ['engineering-cs', 'engineering-ec', 'engineering-core', 'design'],
      eligibility: 'Female students admitted to 1st year Degree/Diploma in AICTE-approved technical institutions; family income ≤ ₹8 Lakh.',
      description: 'Flagship grant encouraging young women to pursue engineering, technology, and architecture degrees without financial barriers.',
      url: 'https://www.aicte-india.org/schemes/students-development-schemes',
      active: true,
      featured: true,
      updatedAt: '2026-12-22T11:30:00Z'
    },
    {
      id: 'sch-3',
      title: 'Reliance Foundation Undergraduate Scholarship',
      provider: 'Reliance Foundation',
      amount: 'Up to ₹2,00,000 total',
      deadline: '2027-02-15',
      category: 'Merit',
      streams: ['all'],
      eligibility: '1st-year full-time UG students across any stream; household income under ₹15 Lakh (aptitude test required).',
      description: 'Supports 5,000 talented undergraduates annually with tuition aid, alumni mentorship, and career readiness workshops.',
      url: 'https://www.scholarships.reliancefoundation.org/',
      active: true,
      featured: true,
      updatedAt: '2026-12-18T14:00:00Z'
    },
    {
      id: 'sch-4',
      title: 'Tata Trusts Medical & Healthcare Scholarship',
      provider: 'Tata Trusts',
      amount: '₹60,000 – ₹1,50,000 / year',
      deadline: '2027-02-28',
      category: 'Need-based',
      streams: ['medical'],
      eligibility: 'Students pursuing MBBS, BDS, B.Pharm, or Nursing in accredited Indian colleges with strong academic standing.',
      description: 'Dedicated tuition assistance for aspiring doctors, pharmacists, and allied healthcare professionals facing financial constraints.',
      url: 'https://www.tatatrusts.org/our-work/individual-grants-programme/education-grants',
      active: true,
      featured: false,
      updatedAt: '2026-12-19T10:15:00Z'
    },
    {
      id: 'sch-5',
      title: 'Aditya Birla Law & Leadership Fellowship',
      provider: 'Aditya Birla Group',
      amount: '₹1,80,000 / year',
      deadline: '2027-03-10',
      category: 'Merit',
      streams: ['law', 'commerce'],
      eligibility: 'Enrolled at top NLUs, IIMs, or IITs with proven leadership, moot court, or academic excellence.',
      description: 'Prestigious multi-year fellowship covering tuition and mentorship for future legal leaders, economists, and managers.',
      url: 'https://www.adityabirlascholars.net/',
      active: true,
      featured: true,
      updatedAt: '2026-12-21T08:45:00Z'
    },
    {
      id: 'sch-6',
      title: 'Siemens Scholarship Program',
      provider: 'Siemens India',
      amount: 'Full Tuition + Stipend',
      deadline: '2027-01-25',
      category: 'Need-based',
      streams: ['engineering-cs', 'engineering-ec', 'engineering-core'],
      eligibility: '1st-year B.Tech students in Mechanical, Electrical, ECE, CS/IT from government engineering colleges; income ≤ ₹2 Lakh.',
      description: 'Comprehensive award covering tuition, books, laptop allowance, internships, and industry mentorship at Siemens.',
      url: 'https://www.siemens.com/in/en/company/sustainability/corporate-citizenship/siemens-scholarship-program.html',
      active: true,
      featured: false,
      updatedAt: '2026-12-17T16:20:00Z'
    },
    {
      id: 'sch-7',
      title: 'HDFC Bank Parivartan ECSS Scholarship',
      provider: 'HDFC Bank',
      amount: '₹30,000 – ₹75,000',
      deadline: '2027-01-15',
      category: 'Need-based',
      streams: ['all'],
      eligibility: 'Minimum 55% in previous qualifying exam; annual family income ≤ ₹2.5 Lakh or facing personal/family crisis.',
      description: 'Flexible crisis-support scholarship helping school, diploma, UG, and PG students complete their chosen degree.',
      url: 'https://www.buddy4study.com/page/hdfc-bank-parivartans-ecss-programme',
      active: true,
      featured: false,
      updatedAt: '2026-12-23T12:00:00Z'
    },
    {
      id: 'sch-8',
      title: 'Generation Google Scholarship (APAC)',
      provider: 'Google',
      amount: '$2,500 USD (~₹2.1 Lakh)',
      deadline: '2027-03-22',
      category: 'International',
      streams: ['engineering-cs', 'engineering-ec'],
      eligibility: 'Women and underrepresented students pursuing CS, CE, or closely related degrees with strong technical leadership.',
      description: 'Global merit award empowering future computer scientists through funding and an invitation to the Google Scholars Retreat.',
      url: 'https://buildyourfuture.withgoogle.com/scholarships/generation-google-scholarship-apac',
      active: true,
      featured: true,
      updatedAt: '2026-12-24T09:10:00Z'
    },
    {
      id: 'sch-9',
      title: 'INSPIRE SHE (Scholarship for Higher Education)',
      provider: 'Dept. of Science & Technology (DST)',
      amount: '₹80,000 / year',
      deadline: '2027-02-10',
      category: 'Government',
      streams: ['medical', 'engineering-cs', 'engineering-ec', 'engineering-core'],
      eligibility: 'Top 1% in Class 12 board exams or JEE/NEET top 10,000 ranks pursuing natural or basic sciences.',
      description: 'National research-focused scholarship including annual summer mentorship attachments at premier laboratories.',
      url: 'https://online-inspire.gov.in/',
      active: true,
      featured: false,
      updatedAt: '2026-12-15T15:00:00Z'
    },
    {
      id: 'sch-10',
      title: 'Chevening & Fulbright-Nehru Master’s Grants',
      provider: 'UK FCDO / USIEF',
      amount: 'Full Tuition + Living + Flights',
      deadline: '2027-05-15',
      category: 'International',
      streams: ['law', 'commerce', 'design', 'civil-services', 'medical', 'engineering-cs'],
      eligibility: 'Bachelor’s degree with strong academic record and 2–3 years of leadership or professional work experience.',
      description: 'Fully funded postgraduate scholarships for study at top UK and US universities across policy, law, tech, and public health.',
      url: 'https://www.chevening.org/scholarships/',
      active: true,
      featured: false,
      updatedAt: '2026-12-14T10:00:00Z'
    }
  ];

  const courseAlerts = [
    {
      id: 'crs-1',
      title: 'SWAYAM / NPTEL Jan 2027 Semester Courses',
      provider: 'IITs & IISc (Free Audit)',
      type: 'Free Certification Course',
      streams: ['engineering-cs', 'engineering-ec', 'engineering-core', 'commerce', 'law'],
      deadline: '2027-01-24',
      fee: 'Free (₹1,000 optional exam)',
      description: 'Over 600+ university-level courses in DSA, VLSI, Thermodynamics, Corporate Law, and Financial Accounting with credit transfer.',
      url: 'https://swayam.gov.in/',
      priority: 'Urgent'
    },
    {
      id: 'crs-2',
      title: 'JEE Main 2027 Session 1 Admit & Prep Window',
      provider: 'National Testing Agency (NTA)',
      type: 'Entrance Exam Alert',
      streams: ['engineering-cs', 'engineering-ec', 'engineering-core', 'design'],
      deadline: '2027-01-22',
      fee: 'Official Portal',
      description: 'Final revision window and official mock test alerts for B.Tech / B.E. and B.Arch aspirants nationwide.',
      url: 'https://jeemain.nta.nic.in/',
      priority: 'Urgent'
    },
    {
      id: 'crs-3',
      title: 'Harvard CS50x 2027: Intro to Computer Science',
      provider: 'Harvard University / edX',
      type: 'Self-Paced MOOC',
      streams: ['engineering-cs', 'engineering-ec', 'commerce'],
      deadline: '2027-12-31',
      fee: 'Free Certificate Track',
      description: 'World-renowned beginner course covering C, Python, SQL, Web Development, and algorithmic problem solving.',
      url: 'https://cs50.harvard.edu/x/',
      priority: 'Featured'
    },
    {
      id: 'crs-4',
      title: 'NEET UG 2027 Information Bulletin & Registration',
      provider: 'NTA Medical',
      type: 'Entrance Exam Alert',
      streams: ['medical'],
      deadline: '2027-03-07',
      fee: '₹1,700 (General)',
      description: 'Expected registration alert for MBBS, BDS, BAMS, and allied medical admissions across government & private colleges.',
      url: 'https://neet.nta.nic.in/',
      priority: 'High'
    },
    {
      id: 'crs-5',
      title: 'CLAT 2027 Counselling & Seat Allotment Rounds',
      provider: 'Consortium of NLUs',
      type: 'Admission Alert',
      streams: ['law'],
      deadline: '2027-01-20',
      fee: 'Counselling Fee Applies',
      description: 'Track Round 2–5 allotment lists, float/freeze deadlines, and participating National Law University cutoffs.',
      url: 'https://consortiumofnlus.ac.in/',
      priority: 'Urgent'
    },
    {
      id: 'crs-6',
      title: 'GATE 2027 Mock Links & Exam Day Advisory',
      provider: 'IIT Roorkee / Organizing Institute',
      type: 'Entrance Exam Alert',
      streams: ['engineering-cs', 'engineering-ec', 'engineering-core'],
      deadline: '2027-02-05',
      fee: 'Registered Candidates',
      description: 'Official virtual calculator practice and branch-wise CS, EC, EE, ME, and CE mock tests before February exams.',
      url: 'https://gate2025.iitr.ac.in/',
      priority: 'High'
    },
    {
      id: 'crs-7',
      title: 'Google UX Design & Data Analytics Certificates',
      provider: 'Google / Coursera',
      type: 'Career Certificate',
      streams: ['design', 'engineering-cs', 'commerce'],
      deadline: '2027-06-30',
      fee: 'Financial Aid Available',
      description: 'Portfolio-ready applied tracks designed to land entry-level Product Design and Data Analyst internships in 3–6 months.',
      url: 'https://grow.google/certificates/',
      priority: 'Featured'
    },
    {
      id: 'crs-8',
      title: 'UPSC CSE 2027 Notification & Prelims Window',
      provider: 'Union Public Service Commission',
      type: 'Government Exam Alert',
      streams: ['civil-services'],
      deadline: '2027-02-18',
      fee: '₹100 (Exempt for Women/SC/ST)',
      description: 'Annual Civil Services notification for IAS, IPS, IFS, and allied Group A/B services. Apply early to secure preferred test center.',
      url: 'https://upsc.gov.in/',
      priority: 'High'
    }
  ];

  const placementDrives = [
    {
      id: 'plc-1',
      company: 'TCS NQT (Digital & Prime)',
      role: 'Software Developer / Systems Engineer',
      streamId: 'engineering-cs',
      package: '₹7.0 – ₹11.5 LPA',
      location: 'Pan India (Hybrid)',
      deadline: '2027-01-30',
      eligibility: '2026/2027 B.Tech / MCA / M.Sc graduates (60%+ throughout)',
      type: 'Off-Campus Drive',
      url: 'https://www.tcs.com/careers/india'
    },
    {
      id: 'plc-2',
      company: 'Qualcomm India',
      role: 'Associate Engineer — VLSI & Embedded',
      streamId: 'engineering-ec',
      package: '₹14.0 – ₹22.0 LPA',
      location: 'Hyderabad / Bengaluru / Noida',
      deadline: '2027-02-14',
      eligibility: 'B.Tech/M.Tech in ECE, EEE, or CS with strong Digital/C fundamentals',
      type: 'Campus & Referral',
      url: 'https://www.qualcomm.com/company/careers'
    },
    {
      id: 'plc-3',
      company: 'Larsen & Toubro (L&T)',
      role: 'Graduate Engineer Trainee (GET)',
      streamId: 'engineering-core',
      package: '₹6.5 – ₹8.5 LPA',
      location: 'Mumbai / Chennai / Project Sites',
      deadline: '2027-02-20',
      eligibility: '2027 B.Tech Mechanical, Civil, or Electrical (No active backlogs)',
      type: 'National Drive',
      url: 'https://www.larsentoubro.com/corporate/careers/'
    },
    {
      id: 'plc-4',
      company: 'Apollo Hospitals Group',
      role: 'Junior Resident / Clinical Fellowship',
      streamId: 'medical',
      package: '₹8.4 – ₹12.0 LPA',
      location: 'Chennai / Hyderabad / Delhi / Bengaluru',
      deadline: '2027-03-01',
      eligibility: 'MBBS completed with valid NMC / State Medical Council registration',
      type: 'Hospital Recruitment',
      url: 'https://www.apollohospitals.com/careers/'
    },
    {
      id: 'plc-5',
      company: 'Khaitan & Co',
      role: 'Assessment Intern / Legal Associate',
      streamId: 'law',
      package: '₹14.0 – ₹18.0 LPA',
      location: 'Mumbai / New Delhi / Bengaluru',
      deadline: '2027-02-08',
      eligibility: 'Final-year 5-year/3-year LLB students with corporate or IPR focus',
      type: 'Law Firm Hiring',
      url: 'https://www.khaitanco.com/careers'
    },
    {
      id: 'plc-6',
      company: 'Deloitte India (USI)',
      role: 'Business / Financial Advisory Analyst',
      streamId: 'commerce',
      package: '₹8.0 – ₹13.0 LPA',
      location: 'Bengaluru / Gurugram / Hyderabad / Pune',
      deadline: '2027-01-28',
      eligibility: 'B.Com (Hons), BBA, CA, or MBA graduates with Excel/SQL fluency',
      type: 'Campus & Off-Campus',
      url: 'https://www2.deloitte.com/in/en/careers.html'
    },
    {
      id: 'plc-7',
      company: 'Razorpay Design Studio',
      role: 'Product Design Intern (PPO Track)',
      streamId: 'design',
      package: '₹60k/mo Stipend · ₹18 LPA PPO',
      location: 'Bengaluru',
      deadline: '2027-02-12',
      eligibility: 'B.Des / M.Des / self-taught designers with 2+ shipped UX case studies',
      type: 'Internship + PPO',
      url: 'https://razorpay.com/jobs/'
    },
    {
      id: 'plc-8',
      company: 'RBI Grade B Officer Track',
      role: 'Manager — Reserve Bank of India',
      streamId: 'civil-services',
      package: '₹18.0 – ₹21.0 LPA (Gross + Quarters)',
      location: 'All India Postings',
      deadline: '2027-04-10',
      eligibility: 'Graduate in any discipline with minimum 60% marks (50% SC/ST/PwBD)',
      type: 'Public Sector Exam',
      url: 'https://opportunities.rbi.org.in/'
    }
  ];

  const quizQuestions = [
    {
      id: 'q1',
      stream: 'engineering-cs',
      category: 'DSA & Logic',
      question: 'What is the worst-case time complexity of binary search on a sorted array of n elements?',
      options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
      answerIndex: 1,
      explanation: 'Binary search halves the remaining search space on every comparison, yielding O(log n) worst-case time.'
    },
    {
      id: 'q2',
      stream: 'engineering-cs',
      category: 'Data Structures',
      question: 'Which data structure follows the Last-In, First-Out (LIFO) principle?',
      options: ['Queue', 'Min Heap', 'Stack', 'Hash Table'],
      answerIndex: 2,
      explanation: 'A stack pushes and pops from the top, making the most recently inserted element the first removed (LIFO).'
    },
    {
      id: 'q3',
      stream: 'engineering-ec',
      category: 'Electronics',
      question: 'According to the Nyquist sampling theorem, the minimum sampling rate to avoid aliasing for a signal of max frequency f_max is:',
      options: ['f_max / 2', 'f_max', '2 × f_max', '4 × f_max'],
      answerIndex: 2,
      explanation: 'A band-limited signal must be sampled at strictly greater than twice its highest frequency component (2 × f_max).'
    },
    {
      id: 'q4',
      stream: 'engineering-ec',
      category: 'Digital Logic',
      question: 'Which logic gate outputs HIGH (1) only when both of its inputs are DIFFERENT?',
      options: ['AND', 'OR', 'XOR', 'XNOR'],
      answerIndex: 2,
      explanation: 'XOR (Exclusive OR) outputs 1 when inputs differ (0,1 or 1,0) and 0 when inputs match.'
    },
    {
      id: 'q5',
      stream: 'medical',
      category: 'Biology & Medicine',
      question: 'Which organ produces insulin to regulate blood glucose levels?',
      options: ['Liver', 'Pancreas', 'Spleen', 'Adrenal gland'],
      answerIndex: 1,
      explanation: 'Beta cells in the islets of Langerhans within the pancreas synthesize and secrete insulin.'
    },
    {
      id: 'q6',
      stream: 'medical',
      category: 'Physiology',
      question: 'Which blood vessel carries oxygenated blood from the lungs back to the left atrium of the heart?',
      options: ['Pulmonary artery', 'Superior vena cava', 'Pulmonary vein', 'Aorta'],
      answerIndex: 2,
      explanation: 'Unlike most veins, pulmonary veins carry freshly oxygenated blood from the lungs to the left atrium.'
    },
    {
      id: 'q7',
      stream: 'law',
      category: 'Legal Reasoning',
      question: 'Which fundamental right in the Indian Constitution is known as the "heart and soul" of the Constitution (Article 32)?',
      options: ['Right to Equality', 'Right to Freedom of Speech', 'Right to Constitutional Remedies', 'Right to Education'],
      answerIndex: 2,
      explanation: 'Dr. B.R. Ambedkar described Article 32 (Right to Constitutional Remedies) as the heart and soul of the Constitution.'
    },
    {
      id: 'q8',
      stream: 'law',
      category: 'Contract Law',
      question: 'A legal principle stating "let the buyer beware" in commercial transactions is known as:',
      options: ['Habeas Corpus', 'Caveat Emptor', 'Res Judicata', 'Sub Judice'],
      answerIndex: 1,
      explanation: 'Caveat emptor places responsibility on the buyer to inspect goods for quality and suitability before purchase.'
    },
    {
      id: 'q9',
      stream: 'general',
      category: 'Quantitative Aptitude',
      question: 'A laptop priced at ₹60,000 gets a 15% discount followed by an additional 10% coupon on the discounted price. What is the final price?',
      options: ['₹45,000', '₹45,900', '₹46,500', '₹48,000'],
      answerIndex: 1,
      explanation: '15% off ₹60,000 = ₹51,000. Taking another 10% off ₹51,000 subtracts ₹5,100, giving ₹45,900.'
    },
    {
      id: 'q10',
      stream: 'general',
      category: 'Logical Reasoning',
      question: 'Complete the number series: 2, 6, 12, 20, 30, ?',
      options: ['38', '40', '42', '44'],
      answerIndex: 2,
      explanation: 'The pattern is n × (n + 1): 1×2, 2×3, 3×4, 4×5, 5×6, so the next term is 6×7 = 42.'
    }
  ];

  const users = [
    {
      id: 'admin-1',
      role: 'admin',
      name: 'Dr. Meera Nair (Admin)',
      email: 'admin@careercompass.edu',
      passwordHash: hashPassword('Admin@2026'),
      phone: '+91 98450 00100',
      city: 'Bengaluru',
      streamId: 'engineering-cs',
      subBranch: 'Administration & Counselling',
      educationLevel: 'Faculty / Director',
      institution: 'CareerCompass National Hub',
      graduationYear: '',
      careerGoal: 'Empower students with transparent career data and timely scholarship alerts.',
      savedScholarships: [],
      subscribedAlerts: [],
      quizAttempts: [],
      createdAt: '2026-10-01T08:00:00Z'
    },
    {
      id: 'stu-1',
      role: 'student',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@student.edu',
      passwordHash: hashPassword('Student@2026'),
      phone: '+91 98112 34567',
      city: 'Pune',
      streamId: 'engineering-cs',
      subBranch: 'Computer Science (CSE)',
      educationLevel: 'B.Tech 3rd Year',
      institution: 'COEP Technological University',
      graduationYear: '2027',
      careerGoal: 'Software Engineer at a product company or AI research internship.',
      savedScholarships: ['sch-3', 'sch-6'],
      subscribedAlerts: ['engineering-cs', 'scholarships', 'placements'],
      quizAttempts: [
        { date: '2026-12-18T14:20:00Z', stream: 'engineering-cs', score: 4, total: 4 }
      ],
      createdAt: '2026-11-12T10:30:00Z'
    },
    {
      id: 'stu-2',
      role: 'student',
      name: 'Ananya Iyer',
      email: 'ananya.iyer@student.edu',
      passwordHash: hashPassword('Student@2026'),
      phone: '+91 99401 77823',
      city: 'Chennai',
      streamId: 'engineering-ec',
      subBranch: 'VLSI & Chip Design',
      educationLevel: 'B.Tech 4th Year',
      institution: 'NIT Tiruchirappalli',
      graduationYear: '2027',
      careerGoal: 'VLSI Design Engineer at Qualcomm or Texas Instruments.',
      savedScholarships: ['sch-2', 'sch-8'],
      subscribedAlerts: ['engineering-ec', 'scholarships', 'placements'],
      quizAttempts: [
        { date: '2026-12-20T09:15:00Z', stream: 'engineering-ec', score: 3, total: 4 }
      ],
      createdAt: '2026-11-18T12:00:00Z'
    },
    {
      id: 'stu-3',
      role: 'student',
      name: 'Rohan Deshmukh',
      email: 'rohan.deshmukh@student.edu',
      passwordHash: hashPassword('Student@2026'),
      phone: '+91 97654 22190',
      city: 'Nagpur',
      streamId: 'medical',
      subBranch: 'MBBS (Medicine & Surgery)',
      educationLevel: 'MBBS 2nd Year',
      institution: 'AIIMS Nagpur',
      graduationYear: '2029',
      careerGoal: 'Pursue MD Internal Medicine and clinical cardiology research.',
      savedScholarships: ['sch-4', 'sch-9'],
      subscribedAlerts: ['medical', 'scholarships'],
      quizAttempts: [
        { date: '2026-12-21T16:40:00Z', stream: 'medical', score: 4, total: 4 }
      ],
      createdAt: '2026-11-22T09:45:00Z'
    },
    {
      id: 'stu-4',
      role: 'student',
      name: 'Kavya Menon',
      email: 'kavya.menon@student.edu',
      passwordHash: hashPassword('Student@2026'),
      phone: '+91 94471 88321',
      city: 'Kochi',
      streamId: 'law',
      subBranch: 'Corporate & M&A Law',
      educationLevel: 'BA LLB 3rd Year',
      institution: 'NUALS Kochi',
      graduationYear: '2028',
      careerGoal: 'Corporate M&A Associate at a Tier-1 law firm or LLM abroad.',
      savedScholarships: ['sch-5', 'sch-10'],
      subscribedAlerts: ['law', 'scholarships', 'courses'],
      quizAttempts: [
        { date: '2026-12-22T11:10:00Z', stream: 'law', score: 3, total: 4 }
      ],
      createdAt: '2026-11-25T15:20:00Z'
    },
    {
      id: 'stu-5',
      role: 'student',
      name: 'Vikram Reddy',
      email: 'vikram.reddy@student.edu',
      passwordHash: hashPassword('Student@2026'),
      phone: '+91 90002 65412',
      city: 'Hyderabad',
      streamId: 'engineering-core',
      subBranch: 'Mechanical Engineering',
      educationLevel: 'B.Tech 3rd Year',
      institution: 'Osmania University College of Engg.',
      graduationYear: '2027',
      careerGoal: 'Electric Vehicle powertrain engineering or GATE ME for PSU.',
      savedScholarships: ['sch-6'],
      subscribedAlerts: ['engineering-core', 'placements'],
      quizAttempts: [],
      createdAt: '2026-12-01T08:15:00Z'
    },
    {
      id: 'stu-6',
      role: 'student',
      name: 'Sneha Kulkarni',
      email: 'sneha.kulkarni@student.edu',
      passwordHash: hashPassword('Student@2026'),
      phone: '+91 98223 11408',
      city: 'Mumbai',
      streamId: 'commerce',
      subBranch: 'Chartered Accountancy (CA)',
      educationLevel: 'B.Com Final Year',
      institution: 'HR College of Commerce',
      graduationYear: '2027',
      careerGoal: 'Clear CA Final and join Big 4 valuation / advisory.',
      savedScholarships: ['sch-1', 'sch-5'],
      subscribedAlerts: ['commerce', 'placements'],
      quizAttempts: [
        { date: '2026-12-23T18:00:00Z', stream: 'general', score: 3, total: 4 }
      ],
      createdAt: '2026-12-04T13:10:00Z'
    },
    {
      id: 'stu-7',
      role: 'student',
      name: 'Diya Chatterjee',
      email: 'diya.c@student.edu',
      passwordHash: hashPassword('Student@2026'),
      phone: '+91 98301 55209',
      city: 'Kolkata',
      streamId: 'design',
      subBranch: 'UI/UX & Product Design',
      educationLevel: 'B.Des 2nd Year',
      institution: 'NID Ahmedabad',
      graduationYear: '2028',
      careerGoal: 'Lead fintech product design or accessible healthcare UX.',
      savedScholarships: ['sch-2', 'sch-3'],
      subscribedAlerts: ['design', 'courses', 'placements'],
      quizAttempts: [],
      createdAt: '2026-12-07T10:50:00Z'
    },
    {
      id: 'stu-8',
      role: 'student',
      name: 'Arjun Verma',
      email: 'arjun.verma@student.edu',
      passwordHash: hashPassword('Student@2026'),
      phone: '+91 95551 30982',
      city: 'Lucknow',
      streamId: 'civil-services',
      subBranch: 'UPSC CSE (IAS/IPS/IFS)',
      educationLevel: 'Class 12 / Graduate Prep',
      institution: 'University of Delhi',
      graduationYear: '2026',
      careerGoal: 'Crack UPSC CSE and work in education and rural infrastructure policy.',
      savedScholarships: ['sch-1', 'sch-7'],
      subscribedAlerts: ['civil-services', 'courses'],
      quizAttempts: [
        { date: '2026-12-25T07:30:00Z', stream: 'general', score: 4, total: 4 }
      ],
      createdAt: '2026-12-10T11:25:00Z'
    }
  ];

  const inquiries = [
    {
      id: 'inq-1',
      studentId: 'stu-2',
      studentName: 'Ananya Iyer',
      studentEmail: 'ananya.iyer@student.edu',
      streamId: 'engineering-ec',
      subject: 'Should I choose VLSI vs Embedded Systems for M.Tech?',
      message: 'I scored well in digital electronics and love Verilog. Should I prepare strictly for GATE EC VLSI or apply directly to Qualcomm off-campus?',
      status: 'Pending',
      adminReply: '',
      createdAt: '2026-12-26T09:20:00Z'
    },
    {
      id: 'inq-2',
      studentId: 'stu-4',
      studentName: 'Kavya Menon',
      studentEmail: 'kavya.menon@student.edu',
      streamId: 'law',
      subject: 'Eligibility for Chevening & Aditya Birla Fellowship',
      message: 'Can 3rd-year BA LLB students apply early or only final-year students? Looking for mentorship on SOP writing.',
      status: 'Responded',
      adminReply: 'Aditya Birla accepts enrolled NLU scholars in designated years; Chevening requires 2 years of post-graduation work experience. Book a 15-min review after your summer internship!',
      createdAt: '2026-12-23T14:40:00Z'
    },
    {
      id: 'inq-3',
      studentId: 'stu-3',
      studentName: 'Rohan Deshmukh',
      studentEmail: 'rohan.deshmukh@student.edu',
      streamId: 'medical',
      subject: 'Document checklist for Tata Trusts Medical Scholarship',
      message: 'Is the income certificate from Tahsildar mandatory before January or can college bonafide letter be uploaded first?',
      status: 'Pending',
      adminReply: '',
      createdAt: '2026-12-27T17:10:00Z'
    }
  ];

  return {
    streams,
    aptitudeLinks,
    scholarships,
    courseAlerts,
    placementDrives,
    quizQuestions,
    users,
    inquiries
  };
}

module.exports = { buildSeedData };
