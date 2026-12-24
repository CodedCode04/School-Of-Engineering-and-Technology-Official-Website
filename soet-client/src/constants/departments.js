// Each department gathers what the rest of the site already says about it.
// `codes` match constants/programs.js and syllabus.js, `lab` matches labs.js,
// `head` matches the leadership list on /about.
export const DEPARTMENTS = [
    {
        slug: 'computer-science', name: 'Computer science', photo: 'computer-lab',
        summary: 'Programming, artificial intelligence, data, cloud and connected devices.',
        codes: ['BT-ECS', 'BT-CSBS', 'BT-AIML', 'MT-AIDS', 'MT-CC', 'MT-IoT', 'DIP-CSE'],
        lab: 'Computer science and engineering', head: { name: 'Prof. Ashish Suryavanshi', phone: '8770122362' },
        staff: ['Mr. Ashish Suryavanshi', 'Mrs. Pratibha Saraf'], email: 'cse.hod@vikramuniv.ac.in',
        research: ['IoT and sensor networks', 'Connected devices and industrial automation'],
    },
    {
        slug: 'electronics-communication', name: 'Electronics and communication', photo: 'electronics-kit',
        summary: 'Circuits, communication systems, embedded hardware and chip design.',
        codes: ['BT-EC', 'MT-DC', 'DIP-ECE'],
        lab: 'Electronics and communication', head: { name: 'Prof. Amit Thakur', phone: '9993741159' },
        deptKey: 'ece', email: 'ece.hod@vikramuniv.ac.in', placementBranch: 'Electronics',
        research: ['Communication systems and protocols', 'Very large scale integration and chip design'],
    },
    {
        slug: 'mechanical', name: 'Mechanical engineering', photo: 'mechanical-lab',
        summary: 'Design, manufacturing and thermal systems.',
        codes: ['BT-ME', 'MT-TE', 'MTWP-TE', 'DIP-ME'],
        lab: 'Mechanical engineering', head: { name: 'Prof. Khemraj Bairagi', phone: '7222926136' },
        deptKey: 'mechanical', email: 'me.hod@vikramuniv.ac.in', placementBranch: 'Mechanical',
        research: ['Heat transfer and thermal optimisation'],
    },
    {
        slug: 'civil', name: 'Civil engineering', photo: 'survey-field',
        summary: 'Structures, construction, surveying and the environment.',
        codes: ['BT-CE', 'MT-SE', 'MT-CPM', 'MT-EV', 'MTWP-SE', 'DIP-CE'],
        lab: 'Civil engineering', head: { name: 'Prof. Rajesh Chouhan', phone: '9893295134' },
        deptKey: 'civil', email: 'ce.hod@vikramuniv.ac.in', placementBranch: 'Civil',
        research: ['Structural design and analysis'],
    },
    {
        slug: 'electrical', name: 'Electrical engineering', photo: 'electronics-trainer',
        summary: 'Power systems, electrical machines, control and energy.',
        codes: ['BT-EE', 'MT-PSA', 'MT-ET', 'MTWP-PSA', 'DIP-EE'],
        lab: 'Electrical engineering', head: { name: 'Prof. Raghunandan Singh Baghel', phone: '8839593759' },
        deptKey: 'electrical', email: 'ee.hod@vikramuniv.ac.in', placementBranch: 'Electrical',
        research: ['Smart grids and automated power systems', 'Sustainable energy and green technology'],
    },
    {
        slug: 'agricultural', name: 'Agricultural engineering', photo: 'agricultural-lab',
        summary: 'Farm machinery, irrigation, soil and water, and food processing.',
        codes: ['BT-AG'],
        lab: 'Agricultural engineering', head: { name: 'Prof. Dr. Sachin Sironiya', phone: '9179807955' },
        staff: [], email: 'ag.hod@vikramuniv.ac.in', research: [],
    },
];
