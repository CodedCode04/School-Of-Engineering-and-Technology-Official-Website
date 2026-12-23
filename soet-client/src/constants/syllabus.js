// Syllabus files by programme, shown on /syllabus and the department pages.
const BTECH_SYLLABI = [
    {
        code: 'BT-CE',
        title: 'Civil Engineering',
        duration: '4 years, 8 semesters',
        intake: '54 seats',
        description: 'Structural mechanics, geotechnical engineering, surveying, hydrology, and modern construction management.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: '3rd Semester', url: 'https://drive.google.com/file/d/1FJfQcs4wiJhO21NH46EDs2gynC3YQGYy/view?usp=drive_link' },
            { name: '4th Semester', url: 'https://drive.google.com/file/d/1WfF7YHIDUiKhHAD44QYTNy6o53uaV0qB/view?usp=drive_link' },
            { name: '5th Semester', url: 'https://drive.google.com/file/d/1A4JCwab6I6yVQjNwfGsugOU0g_ZqlUdc/view?usp=drive_link' },
            { name: '6th Semester', url: 'https://drive.google.com/file/d/12DsY2KmnGu0o80a2Bva3rDvq4E4y7vAA/view?usp=drive_link' },
        ]
    },
    {
        code: 'BT-ME',
        title: 'Mechanical Engineering',
        duration: '4 years, 8 semesters',
        intake: '54 seats',
        description: 'Applied thermodynamics, machine design, CAD/CAM, fluid mechanics, robotics, and industrial production.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: '3rd Semester', url: 'https://drive.google.com/file/d/1BS2b-X7fiRTQlbdusS6fH34-yPTbBtI0/view?usp=drive_link' },
            { name: '4th Semester', url: 'https://drive.google.com/file/d/1C50N1eAW9TD1kCnwxfE4LkS738KxbrA1/view?usp=drive_link' },
            { name: '5th Semester', url: 'https://drive.google.com/file/d/1G_bP2cGglf_vKLEmcV4lsyJlzgGDMsFv/view?usp=drive_link' },
            { name: '6th Semester', url: 'https://drive.google.com/file/d/1BGe5xjowv32Gj20hr8BdiXpMEfjmRbgZ/view?usp=drive_link' },
        ]
    },
    {
        code: 'BT-EE',
        title: 'Electrical Engineering',
        duration: '4 years, 8 semesters',
        intake: '54 seats',
        description: 'Electrical machines, power systems, control systems, renewable energy integration, and smart grid automation.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: '3rd Semester', url: 'https://drive.google.com/file/d/1m8clAaRYgnfDXfjvZm-o3-YTtGXRxEk_/view?usp=drive_link' },
            { name: '4th Semester', url: 'https://drive.google.com/file/d/1pKG-DP5PMLvMMucV-_Z5ujV2loLFTyNj/view?usp=drive_link' },
            { name: '5th Semester', url: 'https://drive.google.com/file/d/147MYfYu_jYHBbmu0nnb4mobLdQQuzlC9/view?usp=drive_link' },
            { name: '6th Semester', url: 'https://drive.google.com/file/d/1I5eyOemd6RyVtLxnDochKEDHv2pYrx24/view?usp=drive_link' },
        ]
    },
    {
        code: 'BT-EC',
        title: 'Electronics & Communication',
        duration: '4 years, 8 semesters',
        intake: '54 seats',
        description: 'Analog and digital electronics, wireless communication, signal processing, VLSI design, and microcontrollers.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: '3rd Semester', url: 'https://drive.google.com/file/d/1dMt_7zw5YtTm-A2X5RMsQLn2aVr8jow5/view?usp=drive_link' },
            { name: '4th Semester', url: 'https://drive.google.com/file/d/1VJhglzBEhfkWrksUql5fMyAzAQqHKWWa/view?usp=drive_link' },
            { name: '5th Semester', url: 'https://drive.google.com/file/d/1sIs9PywHjXpebCoTICyyuDFWiusn_p_j/view?usp=drive_link' },
            { name: '6th Semester', url: 'https://drive.google.com/file/d/13ZA5DD751VkwPYX8SMpczPeuR-IkAMBk/view?usp=drive_link' },
        ]
    },
    {
        code: 'BT-ECS',
        title: 'Electronics & Computer Science',
        duration: '4 years, 8 semesters',
        intake: '54 seats',
        description: 'Integrated curriculum uniting computing algorithms, object-oriented systems, data structures, and embedded hardware.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: '3rd Semester', url: 'https://drive.google.com/file/d/13QGanvFARUQ2BB-QhrYwtU3gjCvMxr_I/view?usp=drive_link' },
            { name: '4th Semester', url: 'https://drive.google.com/file/d/1-l9jHprtHbf1EnPjDSeawAvUzJg2ztOc/view?usp=drive_link' },
            { name: '5th Semester', url: 'https://drive.google.com/file/d/1yN9lYTEITx5EQfeasm08N1jvpk5hHfii/view?usp=drive_link' },
            { name: '6th Semester', url: 'https://drive.google.com/file/d/1yMuJLiadlAv9RdhUhcLpwNRHRMRQMjWw/view?usp=drive_link' },
        ]
    },
    {
        code: 'BT-AG',
        title: 'Agricultural Engineering',
        duration: '4 years, 8 semesters',
        intake: '30 seats',
        description: 'Soil and water conservation, precision irrigation technology, agricultural machinery, and farm automation systems.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: 'Semesters 3 to 8', url: null }
        ]
    },
    {
        code: 'BT-CSBS',
        title: 'Computer Science & Business System',
        duration: '4 years, 8 semesters',
        intake: '30 seats',
        description: 'Industry-oriented program combining computer science, enterprise cloud systems, and financial/business analytics.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: 'Semesters 3 to 8', url: null }
        ]
    },
    {
        code: 'BT-AIML',
        title: 'CSE (AI & Machine Learning)',
        duration: '4 years, 8 semesters',
        intake: '30 seats',
        description: 'Deep neural architectures, natural language processing, cognitive computing, and computer vision technologies.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: 'Semesters 3 to 8', url: null }
        ]
    },
    {
        code: 'BT-DT',
        title: 'Dairy Technology',
        duration: '4 years, 8 semesters',
        intake: '30 seats',
        description: 'Dairy processing plant engineering, microbiology, food preservation protocols, and dairy enterprise management.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: 'Semesters 3 to 8', url: null }
        ]
    }
];

const MTECH_SYLLABI = [
    {
        code: 'MT-DC',
        title: 'Digital Communication',
        duration: '2 years, 4 semesters',
        intake: '18 seats',
        description: 'Advanced communication theory, digital signal processing, 5G architectures, and MIMO antenna arrays.',
        semesters: []
    },
    {
        code: 'MT-TE',
        title: 'Thermal Engineering',
        duration: '2 years, 4 semesters',
        intake: '18 seats',
        description: 'Computational fluid dynamics, advanced heat transfer modeling, and sustainable energy generation systems.',
        semesters: []
    },
    {
        code: 'MT-PSA',
        title: 'Power System and Automation',
        duration: '2 years, 4 semesters',
        intake: '18 seats',
        description: 'Modern smart grid operations, high-voltage substations, SCADA automation, and power security analytics.',
        semesters: []
    },
    {
        code: 'MT-ET',
        title: 'Energy Technology',
        duration: '2 years, 4 semesters',
        intake: '18 seats',
        description: 'Renewable energy systems, energy auditing, solar thermal technologies, and energy storage engineering.',
        semesters: []
    },
    {
        code: 'MT-IoT',
        title: 'IoT and Sensor Systems',
        duration: '2 years, 4 semesters',
        intake: '18 seats',
        description: 'Smart sensing arrays, edge computing, wireless sensor protocols, and industrial IoT architecture.',
        semesters: []
    },
    {
        code: 'MT-CC',
        title: 'Cloud Computing',
        duration: '2 years, 4 semesters',
        intake: '18 seats',
        description: 'Enterprise cloud infrastructure, container orchestration, microservices, and serverless architectures.',
        semesters: []
    },
    {
        code: 'MT-AIDS',
        title: 'Artificial Intelligence and Data Science',
        duration: '2 years, 4 semesters',
        intake: '18 seats',
        description: 'Advanced statistical machine learning, big data technologies, NLP, and computer vision systems.',
        semesters: []
    },
    {
        code: 'MT-SE',
        title: 'Structural Engineering',
        duration: '2 years, 4 semesters',
        intake: '18 seats',
        description: 'Advanced structural mechanics, earthquake resistant building design, and finite element modeling.',
        semesters: []
    },
    {
        code: 'MT-CPM',
        title: 'Construction Planning Management',
        duration: '2 years, 4 semesters',
        intake: '18 seats',
        description: 'Infrastructure project economics, risk management, BIM scheduling, and safety protocols.',
        semesters: []
    },
    {
        code: 'MT-EV',
        title: 'Environmental Engineering',
        duration: '2 years, 4 semesters',
        intake: '18 seats',
        description: 'Environmental impact assessment, air and water pollution control, and industrial wastewater remediation.',
        semesters: []
    }
];

const WORKING_PROFESSIONALS_SYLLABI = [
    {
        code: 'MTWP-SE',
        title: 'Structural Engineering',
        duration: '2 Years, Flexible Modular',
        intake: '18 seats',
        description: 'Special modular evening/weekend curriculum tailored for practicing structural design and civil site engineers.',
        semesters: []
    },
    {
        code: 'MTWP-TE',
        title: 'Thermal Engineering',
        duration: '2 Years, Flexible Modular',
        intake: '18 seats',
        description: 'Tailored courses in industrial refrigeration, power plant optimization, and HVAC system modeling for industry engineers.',
        semesters: []
    },
    {
        code: 'MTWP-PSA',
        title: 'Power System and Automation',
        duration: '2 Years, Flexible Modular',
        intake: '18 seats',
        description: 'Advanced grid engineering, switchgear protection, and automated substation design for utility professionals.',
        semesters: []
    }
];

const DIPLOMA_SYLLABI = [
    {
        code: 'DIP-CE',
        title: 'Civil Engineering',
        duration: '3 years, 6 semesters',
        intake: '30 seats',
        description: 'Foundational land surveying, material testing, construction supervision, and civil CAD drafting.',
        semesters: []
    },
    {
        code: 'DIP-CSE',
        title: 'Computer Science & Engineering',
        duration: '3 years, 6 semesters',
        intake: '30 seats',
        description: 'Programming fundamentals, database management, computer networks, and operating system basics.',
        semesters: []
    },
    {
        code: 'DIP-EE',
        title: 'Electrical Engineering',
        duration: '3 years, 6 semesters',
        intake: '30 seats',
        description: 'Electrical machines, power installation, industrial wiring, and instrumentation fundamentals.',
        semesters: []
    },
    {
        code: 'DIP-ECE',
        title: 'Electronics & Communication Engineering',
        duration: '3 years, 6 semesters',
        intake: '30 seats',
        description: 'Electronic workshop practices, digital electronics, communication fundamentals, and hardware testing.',
        semesters: []
    },
    {
        code: 'DIP-ME',
        title: 'Mechanical Engineering',
        duration: '3 years, 6 semesters',
        intake: '30 seats',
        description: 'Machine shop practices, metallurgy, thermodynamics, technical drawing, and manufacturing technology.',
        semesters: []
    }
];

export const LEVELS = [
    { id: 'btech', label: 'B.Tech', syllabi: BTECH_SYLLABI },
    { id: 'mtech', label: 'M.Tech', syllabi: MTECH_SYLLABI },
    { id: 'wp', label: 'M.Tech for working professionals', syllabi: WORKING_PROFESSIONALS_SYLLABI },
    { id: 'diploma', label: 'Diploma', syllabi: DIPLOMA_SYLLABI },
];
