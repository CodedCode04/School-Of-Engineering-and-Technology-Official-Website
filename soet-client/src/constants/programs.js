export const PROGRAM_CATEGORIES = [
    { id: 'all', label: 'All Programs' },
    { id: 'B.Tech', label: 'B.Tech (Undergraduate)' },
    { id: 'M.Tech', label: 'M.Tech (Postgraduate)' },
    { id: 'M.Tech (Working Professionals)', label: 'M.Tech (Working Professionals)' },
    { id: 'Diploma', label: 'Diploma in Engineering' },
];

export const APPROVED_PROGRAMS = [
    // 1. Undergraduate Programs (B.Tech) — 4 Years
    {
        program: 'B.Tech',
        name: 'Civil Engineering',
        code: 'BT-CE',
        intake: 54,
        duration: '4 Years',
        icon: 'fas fa-building',
        description: 'Structural design, construction management, environmental engineering, and infrastructure development.',
        dept: 'Civil Engineering'
    },
    {
        program: 'B.Tech',
        name: 'Mechanical Engineering',
        code: 'BT-ME',
        intake: 54,
        duration: '4 Years',
        icon: 'fas fa-cogs',
        description: 'Design, manufacturing, thermal systems, and automation.',
        dept: 'Mechanical Engineering'
    },
    {
        program: 'B.Tech',
        name: 'Electrical Engineering',
        code: 'BT-EE',
        intake: 54,
        duration: '4 Years',
        icon: 'fas fa-bolt',
        description: 'Power systems, electrical machines, smart grids, and control systems.',
        dept: 'Electrical Engineering'
    },
    {
        program: 'B.Tech',
        name: 'Electronics & Communication',
        code: 'BT-EC',
        intake: 54,
        duration: '4 Years',
        icon: 'fas fa-microchip',
        description: 'Digital systems, communication networks, embedded systems, and VLSI design.',
        dept: 'Electronics & Communication'
    },
    {
        program: 'B.Tech',
        name: 'Electronics & Computer Science',
        code: 'BT-ECS',
        intake: 54,
        duration: '4 Years',
        icon: 'fas fa-laptop-code',
        description: 'Programming, artificial intelligence, machine learning, and embedded computing.',
        dept: 'Electronics & Computer Science'
    },
    {
        program: 'B.Tech',
        name: 'Agricultural Engineering',
        code: 'BT-AG',
        intake: 30,
        duration: '4 Years',
        icon: 'fas fa-seedling',
        description: 'Farm machinery, irrigation, precision farming, and food processing systems.',
        dept: 'Agricultural Engineering'
    },
    {
        program: 'B.Tech',
        name: 'Computer Science & Business System',
        code: 'BT-CSBS',
        intake: 30,
        duration: '4 Years',
        icon: 'fas fa-briefcase',
        description: 'Bridging computer science fundamentals and modern enterprise business analytics.',
        dept: 'Computer Science & Business System'
    },
    {
        program: 'B.Tech',
        name: 'CSE (AI & Machine Learning)',
        code: 'BT-AIML',
        intake: 30,
        duration: '4 Years',
        icon: 'fas fa-brain',
        description: 'Deep learning, neural networks, cognitive computing, and computer vision.',
        dept: 'CSE (AI & Machine Learning)'
    },
    {
        program: 'B.Tech',
        name: 'Dairy Technology',
        code: 'BT-DT',
        intake: 30,
        duration: '4 Years',
        icon: 'fas fa-cheese',
        description: 'Dairy chemistry, processing, quality management, and plant automation.',
        dept: 'Dairy Technology'
    },

    // 2. Postgraduate Programs (M.Tech) — 2 Years (Intake: 18 each)
    {
        program: 'M.Tech',
        name: 'Digital Communication',
        fullName: 'M.Tech Digital Communication',
        code: 'MT-DC',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-wifi',
        description: 'Advanced communication systems, digital signal processing, and 5G networks.',
        dept: 'Electronics & Communication'
    },
    {
        program: 'M.Tech',
        name: 'Thermal Engineering',
        fullName: 'M.Tech Thermal Engineering',
        code: 'MT-TE',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-thermometer-half',
        description: 'Computational fluid dynamics, heat transfer, and advanced thermal power systems.',
        dept: 'Mechanical Engineering'
    },
    {
        program: 'M.Tech',
        name: 'Power System and Automation',
        fullName: 'M.Tech Power System and Automation',
        code: 'MT-PSA',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-bolt',
        description: 'Smart grid operations, renewable grid integration, and substation automation.',
        dept: 'Electrical Engineering'
    },
    {
        program: 'M.Tech',
        name: 'Energy Technology',
        fullName: 'M.Tech Energy Technology',
        code: 'MT-ET',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-leaf',
        description: 'Sustainable energy, solar photovoltaics, biofuels, and energy audits.',
        dept: 'Electrical Engineering'
    },
    {
        program: 'M.Tech',
        name: 'IoT and Sensor Systems',
        fullName: 'M.Tech IoT and Sensor Systems',
        code: 'MT-IoT',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-network-wired',
        description: 'Embedded sensory networks, IoT protocols, and smart city architectures.',
        dept: 'Electronics & Computer Science'
    },
    {
        program: 'M.Tech',
        name: 'Cloud Computing',
        fullName: 'M.Tech Cloud Computing',
        code: 'MT-CC',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-cloud',
        description: 'Distributed cloud architectures, virtualization, containerization, and DevOps.',
        dept: 'Electronics & Computer Science'
    },
    {
        program: 'M.Tech',
        name: 'Artificial Intelligence and Data Science',
        fullName: 'M.Tech Artificial Intelligence and Data Science',
        code: 'MT-AIDS',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-brain',
        description: 'Big data pipelines, generative AI, advanced machine learning, and data analytics.',
        dept: 'Electronics & Computer Science'
    },
    {
        program: 'M.Tech',
        name: 'Structural Engineering',
        fullName: 'M.Tech Structural Engineering',
        code: 'MT-SE',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-building',
        description: 'Earthquake-resistant design, high-rise structural mechanics, and finite element modeling.',
        dept: 'Civil Engineering'
    },
    {
        program: 'M.Tech',
        name: 'Construction Planning Management',
        fullName: 'M.Tech Construction Planning Management',
        code: 'MT-CPM',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-tasks',
        description: 'Project lifecycle scheduling, construction safety, BIM, and cost estimation.',
        dept: 'Civil Engineering'
    },
    {
        program: 'M.Tech',
        name: 'Environmental Engineering',
        fullName: 'M.Tech Environmental Engineering',
        code: 'MT-EV',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-recycle',
        description: 'Wastewater treatment, environmental impact assessment, and pollution control.',
        dept: 'Civil Engineering'
    },

    // 3. M.Tech for Working Professionals
    {
        program: 'M.Tech (Working Professionals)',
        name: 'Structural Engineering (WP)',
        fullName: 'M.Tech (WP) Structural Engineering',
        code: 'MTWP-SE',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-building',
        description: 'Flexible curriculum designed for working civil engineers specializing in advanced structures.',
        dept: 'Civil Engineering'
    },
    {
        program: 'M.Tech (Working Professionals)',
        name: 'Thermal Engineering (WP)',
        fullName: 'M.Tech (WP) Thermal Engineering',
        code: 'MTWP-TE',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-thermometer-half',
        description: 'Evening and weekend modules in industrial thermal systems and energy optimization.',
        dept: 'Mechanical Engineering'
    },
    {
        program: 'M.Tech (Working Professionals)',
        name: 'Power System and Automation (WP)',
        fullName: 'M.Tech (WP) Power System and Automation',
        code: 'MTWP-PSA',
        intake: 18,
        duration: '2 Years',
        icon: 'fas fa-bolt',
        description: 'Specialized modular program for practicing power engineers and utility professionals.',
        dept: 'Electrical Engineering'
    },

    // 4. Diploma in Engineering (Intake: 30 each)
    {
        program: 'Diploma',
        name: 'Civil Engineering',
        fullName: 'Diploma in Civil Engineering',
        code: 'DIP-CE',
        intake: 30,
        duration: '3 Years',
        icon: 'fas fa-building',
        description: 'Surveying, material testing, construction supervision, and drafting techniques.',
        dept: 'Civil Engineering'
    },
    {
        program: 'Diploma',
        name: 'Computer Science & Engineering',
        fullName: 'Diploma in Computer Science & Engineering',
        code: 'DIP-CSE',
        intake: 30,
        duration: '3 Years',
        icon: 'fas fa-laptop-code',
        description: 'Software development, networking fundamentals, database administration, and hardware maintenance.',
        dept: 'Electronics & Computer Science'
    },
    {
        program: 'Diploma',
        name: 'Electrical Engineering',
        fullName: 'Diploma in Electrical Engineering',
        code: 'DIP-EE',
        intake: 30,
        duration: '3 Years',
        icon: 'fas fa-bolt',
        description: 'Electrical machines, wiring, industrial control panels, and maintenance protocols.',
        dept: 'Electrical Engineering'
    },
    {
        program: 'Diploma',
        name: 'Electronics & Communication Engineering',
        fullName: 'Diploma in Electronics & Communication Engineering',
        code: 'DIP-ECE',
        intake: 30,
        duration: '3 Years',
        icon: 'fas fa-microchip',
        description: 'Electronic circuitry, soldering and fabrication, communication devices, and instrumentation.',
        dept: 'Electronics & Communication'
    },
    {
        program: 'Diploma',
        name: 'Mechanical Engineering',
        fullName: 'Diploma in Mechanical Engineering',
        code: 'DIP-ME',
        intake: 30,
        duration: '3 Years',
        icon: 'fas fa-cogs',
        description: 'Workshop practice, machining, thermodynamics, manufacturing, and drafting.',
        dept: 'Mechanical Engineering'
    }
];

export const BTECH_PROGRAMS = APPROVED_PROGRAMS.filter(p => p.program === 'B.Tech');
export const MTECH_PROGRAMS = APPROVED_PROGRAMS.filter(p => p.program === 'M.Tech');
export const WORKING_PROFESSIONALS_PROGRAMS = APPROVED_PROGRAMS.filter(p => p.program === 'M.Tech (Working Professionals)');
export const DIPLOMA_PROGRAMS = APPROVED_PROGRAMS.filter(p => p.program === 'Diploma');
