import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PageBanner from '../components/PageBanner';
import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import '../styles/syllabus.css';
import { resolveAssetUrl } from '../utils/assetUrl';
import SEO from '../components/SEO';

const API_URL = import.meta.env.VITE_API_BASE_URL || '';

const BREADCRUMBS = [
    { label: 'Home', to: '/' },
    { label: 'Syllabus', to: null }
];

const PROGRAM_FILTERS = [
    { id: 'all', label: 'All Programs' },
    { id: 'btech', label: 'B.Tech (4 Years)' },
    { id: 'mtech', label: 'M.Tech (2 Years)' },
    { id: 'wp', label: 'Working Professionals' },
    { id: 'diploma', label: 'Diploma Engineering' }
];

const BTECH_SYLLABI = [
    {
        code: 'BT-CE',
        title: 'Civil Engineering',
        program: 'B.Tech',
        duration: '4 Years • 8 Semesters',
        intake: 'Intake: 54 Seats',
        icon: 'fas fa-building',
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
        program: 'B.Tech',
        duration: '4 Years • 8 Semesters',
        intake: 'Intake: 54 Seats',
        icon: 'fas fa-cogs',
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
        program: 'B.Tech',
        duration: '4 Years • 8 Semesters',
        intake: 'Intake: 54 Seats',
        icon: 'fas fa-bolt',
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
        program: 'B.Tech',
        duration: '4 Years • 8 Semesters',
        intake: 'Intake: 54 Seats',
        icon: 'fas fa-microchip',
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
        program: 'B.Tech',
        duration: '4 Years • 8 Semesters',
        intake: 'Intake: 54 Seats',
        icon: 'fas fa-laptop-code',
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
        program: 'B.Tech',
        duration: '4 Years • 8 Semesters',
        intake: 'Intake: 30 Seats',
        icon: 'fas fa-seedling',
        description: 'Soil and water conservation, precision irrigation technology, agricultural machinery, and farm automation systems.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: 'Sem 3-8 Scheme & Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/btech-agri-syllabus.pdf' }
        ]
    },
    {
        code: 'BT-CSBS',
        title: 'Computer Science & Business System',
        program: 'B.Tech',
        duration: '4 Years • 8 Semesters',
        intake: 'Intake: 30 Seats',
        icon: 'fas fa-briefcase',
        description: 'Industry-oriented program combining computer science, enterprise cloud systems, and financial/business analytics.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: 'Sem 3-8 Scheme & Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/btech-csbs-syllabus.pdf' }
        ]
    },
    {
        code: 'BT-AIML',
        title: 'CSE (AI & Machine Learning)',
        program: 'B.Tech',
        duration: '4 Years • 8 Semesters',
        intake: 'Intake: 30 Seats',
        icon: 'fas fa-brain',
        description: 'Deep neural architectures, natural language processing, cognitive computing, and computer vision technologies.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: 'Sem 3-8 Scheme & Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/btech-cse-aiml-syllabus.pdf' }
        ]
    },
    {
        code: 'BT-DT',
        title: 'Dairy Technology',
        program: 'B.Tech',
        duration: '4 Years • 8 Semesters',
        intake: 'Intake: 30 Seats',
        icon: 'fas fa-cheese',
        description: 'Dairy processing plant engineering, microbiology, food preservation protocols, and dairy enterprise management.',
        semesters: [
            { name: '1st Year (Common)', url: 'https://drive.google.com/file/d/14dBkEfirmKVeEAVfGV_TuNS4q8tzlhn9/view?usp=drive_link' },
            { name: 'Sem 3-8 Scheme & Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/btech-dairy-tech-syllabus.pdf' }
        ]
    }
];

const MTECH_SYLLABI = [
    {
        code: 'MT-DC',
        title: 'Digital Communication',
        program: 'M.Tech',
        dept: 'Electronics & Communication',
        icon: 'fas fa-wifi',
        duration: '2 Years • 4 Semesters',
        intake: 'Intake: 18 Seats',
        description: 'Advanced communication theory, digital signal processing, 5G architectures, and MIMO antenna arrays.',
        semesters: [
            { name: 'Semester 1-2 Scheme', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-digital-sem1.pdf' },
            { name: 'Semester 3-4 Dissertation', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-digital-sem3.pdf' }
        ]
    },
    {
        code: 'MT-TE',
        title: 'Thermal Engineering',
        program: 'M.Tech',
        dept: 'Mechanical Engineering',
        icon: 'fas fa-thermometer-half',
        duration: '2 Years • 4 Semesters',
        intake: 'Intake: 18 Seats',
        description: 'Computational fluid dynamics, advanced heat transfer modeling, and sustainable energy generation systems.',
        semesters: [
            { name: 'Semester 1-2 Scheme', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-thermal-sem1.pdf' },
            { name: 'Semester 3-4 Dissertation', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-thermal-sem3.pdf' }
        ]
    },
    {
        code: 'MT-PSA',
        title: 'Power System and Automation',
        program: 'M.Tech',
        dept: 'Electrical Engineering',
        icon: 'fas fa-bolt',
        duration: '2 Years • 4 Semesters',
        intake: 'Intake: 18 Seats',
        description: 'Modern smart grid operations, high-voltage substations, SCADA automation, and power security analytics.',
        semesters: [
            { name: 'Semester 1-2 Scheme', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-power-sem1.pdf' },
            { name: 'Semester 3-4 Dissertation', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-power-sem3.pdf' }
        ]
    },
    {
        code: 'MT-ET',
        title: 'Energy Technology',
        program: 'M.Tech',
        dept: 'Electrical Engineering',
        icon: 'fas fa-leaf',
        duration: '2 Years • 4 Semesters',
        intake: 'Intake: 18 Seats',
        description: 'Renewable energy systems, energy auditing, solar thermal technologies, and energy storage engineering.',
        semesters: [
            { name: 'Semester 1-2 Scheme', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-energy-sem1.pdf' },
            { name: 'Semester 3-4 Dissertation', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-energy-sem3.pdf' }
        ]
    },
    {
        code: 'MT-IoT',
        title: 'IoT and Sensor Systems',
        program: 'M.Tech',
        dept: 'Electronics & Computer Science',
        icon: 'fas fa-network-wired',
        duration: '2 Years • 4 Semesters',
        intake: 'Intake: 18 Seats',
        description: 'Smart sensing arrays, edge computing, wireless sensor protocols, and industrial IoT architecture.',
        semesters: [
            { name: 'Semester 1-2 Scheme', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-iot-sem1.pdf' },
            { name: 'Semester 3-4 Dissertation', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-iot-sem3.pdf' }
        ]
    },
    {
        code: 'MT-CC',
        title: 'Cloud Computing',
        program: 'M.Tech',
        dept: 'Electronics & Computer Science',
        icon: 'fas fa-cloud',
        duration: '2 Years • 4 Semesters',
        intake: 'Intake: 18 Seats',
        description: 'Enterprise cloud infrastructure, container orchestration, microservices, and serverless architectures.',
        semesters: [
            { name: 'Semester 1-2 Scheme', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-cloud-sem1.pdf' },
            { name: 'Semester 3-4 Dissertation', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-cloud-sem3.pdf' }
        ]
    },
    {
        code: 'MT-AIDS',
        title: 'Artificial Intelligence and Data Science',
        program: 'M.Tech',
        dept: 'Electronics & Computer Science',
        icon: 'fas fa-brain',
        duration: '2 Years • 4 Semesters',
        intake: 'Intake: 18 Seats',
        description: 'Advanced statistical machine learning, big data technologies, NLP, and computer vision systems.',
        semesters: [
            { name: 'Semester 1-2 Scheme', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-ai-ds-sem1.pdf' },
            { name: 'Semester 3-4 Dissertation', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-ai-ds-sem3.pdf' }
        ]
    },
    {
        code: 'MT-SE',
        title: 'Structural Engineering',
        program: 'M.Tech',
        dept: 'Civil Engineering',
        icon: 'fas fa-building',
        duration: '2 Years • 4 Semesters',
        intake: 'Intake: 18 Seats',
        description: 'Advanced structural mechanics, earthquake resistant building design, and finite element modeling.',
        semesters: [
            { name: 'Semester 1-2 Scheme', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-structural-sem1.pdf' },
            { name: 'Semester 3-4 Dissertation', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-structural-sem3.pdf' }
        ]
    },
    {
        code: 'MT-CPM',
        title: 'Construction Planning Management',
        program: 'M.Tech',
        dept: 'Civil Engineering',
        icon: 'fas fa-tasks',
        duration: '2 Years • 4 Semesters',
        intake: 'Intake: 18 Seats',
        description: 'Infrastructure project economics, risk management, BIM scheduling, and safety protocols.',
        semesters: [
            { name: 'Semester 1-2 Scheme', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-cpm-sem1.pdf' },
            { name: 'Semester 3-4 Dissertation', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-cpm-sem3.pdf' }
        ]
    },
    {
        code: 'MT-EV',
        title: 'Environmental Engineering',
        program: 'M.Tech',
        dept: 'Civil Engineering',
        icon: 'fas fa-recycle',
        duration: '2 Years • 4 Semesters',
        intake: 'Intake: 18 Seats',
        description: 'Environmental impact assessment, air and water pollution control, and industrial wastewater remediation.',
        semesters: [
            { name: 'Semester 1-2 Scheme', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-environmental-sem1.pdf' },
            { name: 'Semester 3-4 Dissertation', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-environmental-sem3.pdf' }
        ]
    }
];

const WORKING_PROFESSIONALS_SYLLABI = [
    {
        code: 'MTWP-SE',
        title: 'Structural Engineering',
        program: 'M.Tech (Working Professionals)',
        dept: 'Civil Engineering',
        icon: 'fas fa-building',
        duration: '2 Years • Flexible Modular',
        intake: 'Intake: 18 Seats',
        description: 'Special modular evening/weekend curriculum tailored for practicing structural design and civil site engineers.',
        semesters: [
            { name: 'Modular Scheme & Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-wp-structural.pdf' }
        ]
    },
    {
        code: 'MTWP-TE',
        title: 'Thermal Engineering',
        program: 'M.Tech (Working Professionals)',
        dept: 'Mechanical Engineering',
        icon: 'fas fa-thermometer-half',
        duration: '2 Years • Flexible Modular',
        intake: 'Intake: 18 Seats',
        description: 'Tailored courses in industrial refrigeration, power plant optimization, and HVAC system modeling for industry engineers.',
        semesters: [
            { name: 'Modular Scheme & Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-wp-thermal.pdf' }
        ]
    },
    {
        code: 'MTWP-PSA',
        title: 'Power System and Automation',
        program: 'M.Tech (Working Professionals)',
        dept: 'Electrical Engineering',
        icon: 'fas fa-bolt',
        duration: '2 Years • Flexible Modular',
        intake: 'Intake: 18 Seats',
        description: 'Advanced grid engineering, switchgear protection, and automated substation design for utility professionals.',
        semesters: [
            { name: 'Modular Scheme & Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/mtech-wp-power.pdf' }
        ]
    }
];

const DIPLOMA_SYLLABI = [
    {
        code: 'DIP-CE',
        title: 'Civil Engineering',
        program: 'Diploma',
        dept: 'Civil Engineering',
        icon: 'fas fa-building',
        duration: '3 Years • 6 Semesters',
        intake: 'Intake: 30 Seats',
        description: 'Foundational land surveying, material testing, construction supervision, and civil CAD drafting.',
        semesters: [
            { name: 'Complete 3-Year Diploma Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/diploma-civil.pdf' }
        ]
    },
    {
        code: 'DIP-CSE',
        title: 'Computer Science & Engineering',
        program: 'Diploma',
        dept: 'Electronics & Computer Science',
        icon: 'fas fa-laptop-code',
        duration: '3 Years • 6 Semesters',
        intake: 'Intake: 30 Seats',
        description: 'Programming fundamentals, database management, computer networks, and operating system basics.',
        semesters: [
            { name: 'Complete 3-Year Diploma Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/diploma-cse.pdf' }
        ]
    },
    {
        code: 'DIP-EE',
        title: 'Electrical Engineering',
        program: 'Diploma',
        dept: 'Electrical Engineering',
        icon: 'fas fa-bolt',
        duration: '3 Years • 6 Semesters',
        intake: 'Intake: 30 Seats',
        description: 'Electrical machines, power installation, industrial wiring, and instrumentation fundamentals.',
        semesters: [
            { name: 'Complete 3-Year Diploma Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/diploma-electrical.pdf' }
        ]
    },
    {
        code: 'DIP-ECE',
        title: 'Electronics & Communication Engineering',
        program: 'Diploma',
        dept: 'Electronics & Communication',
        icon: 'fas fa-microchip',
        duration: '3 Years • 6 Semesters',
        intake: 'Intake: 30 Seats',
        description: 'Electronic workshop practices, digital electronics, communication fundamentals, and hardware testing.',
        semesters: [
            { name: 'Complete 3-Year Diploma Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/diploma-ece.pdf' }
        ]
    },
    {
        code: 'DIP-ME',
        title: 'Mechanical Engineering',
        program: 'Diploma',
        dept: 'Mechanical Engineering',
        icon: 'fas fa-cogs',
        duration: '3 Years • 6 Semesters',
        intake: 'Intake: 30 Seats',
        description: 'Machine shop practices, metallurgy, thermodynamics, technical drawing, and manufacturing technology.',
        semesters: [
            { name: 'Complete 3-Year Diploma Syllabus', url: 'https://vikramuniv.ac.in/uploads/syllabus/diploma-mechanical.pdf' }
        ]
    }
];

const ACADEMIC_RESOURCES = [
    {
        title: 'Academic Calendar',
        icon: 'fas fa-calendar-alt',
        desc: 'Important semester dates, schedule of teaching classes, mid-term tests, and examination windows.',
        action: 'View Calendar',
        url: 'https://vikramuniv.ac.in/academic-calendar/'
    },
    {
        title: 'Examination Results',
        icon: 'fas fa-file-alt',
        desc: 'Check semester end examination announcements, grade lists, and official notification documents.',
        action: 'Check Results',
        url: 'https://btechresults.vikramuniv.ac.in/public/index.php'
    },
    {
        title: 'Course Regulations',
        icon: 'fas fa-book',
        desc: 'Academic guidelines, university ordinance, minimum passing criteria, and attendance rules.',
        action: 'View Regulations',
        url: 'https://vikramuniv.ac.in/regulations/'
    },
    {
        title: 'Credit System (CBCS)',
        icon: 'fas fa-graduation-cap',
        desc: 'Choice Based Credit System grading scheme, credit distribution, and CGPA evaluation structure.',
        action: 'Learn More',
        url: 'https://vikramuniv.ac.in/credit-system/'
    }
];

export default function Syllabus() {
    const { user } = useAuth();
    const [selectedProgram, setSelectedProgram] = useState('all');
    const [dynamicSyllabi, setDynamicSyllabi] = useState([]);

    useEffect(() => {
        document.title = "Academic Syllabus - SoET | Samrat Vikramaditya Vishwavidyalaya Ujjain";
    }, []);

    // If user is authenticated, attempt to fetch dynamic uploads
    useEffect(() => {
        if (user) {
            axios.get(`${API_URL}/api/syllabus`, { withCredentials: true })
                .then(res => {
                    if (Array.isArray(res.data)) {
                        setDynamicSyllabi(res.data);
                    }
                })
                .catch(() => {
                    // Fail silently for public viewing
                });
        }
    }, [user]);

    const getFilterCount = (id) => {
        if (id === 'all') return BTECH_SYLLABI.length + MTECH_SYLLABI.length + WORKING_PROFESSIONALS_SYLLABI.length + DIPLOMA_SYLLABI.length;
        if (id === 'btech') return BTECH_SYLLABI.length;
        if (id === 'mtech') return MTECH_SYLLABI.length;
        if (id === 'wp') return WORKING_PROFESSIONALS_SYLLABI.length;
        if (id === 'diploma') return DIPLOMA_SYLLABI.length;
        return 0;
    };

    const showBTech = selectedProgram === 'all' || selectedProgram === 'btech';
    const showMTech = selectedProgram === 'all' || selectedProgram === 'mtech';
    const showWP = selectedProgram === 'all' || selectedProgram === 'wp';
    const showDiploma = selectedProgram === 'all' || selectedProgram === 'diploma';

    return (
        <>
            <SEO
                title="Engineering Syllabus | SOET Ujjain"
                description="Access B.Tech, M.Tech, Diploma, and working professional engineering syllabi for SOET, Samrat Vikramaditya University, Ujjain."
                keywords="SOET syllabus, B.Tech syllabus Ujjain, M.Tech syllabus, Samrat Vikramaditya University syllabus"
                canonicalUrl="/syllabus"
            />
            <PageBanner
                title="Academic Syllabus & Curricula"
                subtitle="Complete semester schemes, course outlines, and curriculum downloads for all 27 approved programs"
                breadcrumbs={BREADCRUMBS}
            />

            <section className="syllabus-btech-section" id="syllabus-content" aria-labelledby="syllabus-main-heading">
                <div className="container">
                    {/* Program Filter Toolbar */}
                    <Card className="syllabus-toolbar-card" role="region" aria-label="Program filter toolbar" style={{ marginBottom: '40px' }}>
                        <div className="syllabus-toolbar-inner">
                            <span className="syllabus-toolbar-label">
                                <i className="fas fa-filter" aria-hidden="true"></i> Filter by Program:
                            </span>
                            <div className="syllabus-toolbar-chips" role="group" aria-label="Program filter buttons">
                                {PROGRAM_FILTERS.map(filter => (
                                    <button
                                        key={filter.id}
                                        type="button"
                                        className={`syllabus-chip ${selectedProgram === filter.id ? 'active' : ''}`}
                                        onClick={() => setSelectedProgram(filter.id)}
                                        aria-pressed={selectedProgram === filter.id}
                                    >
                                        <span>{filter.label}</span>
                                        <span className="syllabus-chip-count">{getFilterCount(filter.id)}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </Card>

                    {/* Dynamic Logged-in Branch Syllabus (if available) */}
                    {user && dynamicSyllabi.length > 0 && (
                        <div style={{ marginBottom: '36px' }}>
                            <Card className="dynamic-syllabus-banner" style={{ borderLeft: '4px solid var(--maroon-700)', padding: '24px', backgroundColor: 'var(--cream-50)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                                    <div className="syllabus-icon-circle">
                                        <i className="fas fa-graduation-cap" aria-hidden="true"></i>
                                    </div>
                                    <div>
                                        <h3 style={{ margin: 0, color: 'var(--indigo-900)', fontSize: '20px', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>
                                            My Uploaded Course Syllabus ({user.branch?.name || 'Assigned Branch'})
                                        </h3>
                                        <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '14px' }}>
                                            Latest syllabus files uploaded by your department faculty
                                        </p>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
                                    {dynamicSyllabi.map(item => (
                                        <div key={item._id} style={{ background: '#fff', border: '1px solid rgba(30,23,96,0.1)', borderRadius: '12px', padding: '16px' }}>
                                            <div style={{ fontWeight: 700, color: 'var(--indigo-900)' }}>{item.subjectName}</div>
                                            <div style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 0' }}>Code: {item.subjectCode} | Sem {item.semester}</div>
                                            {item.file && (
                                                <a 
                                                    href={resolveAssetUrl(item.file)} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer" 
                                                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--maroon-700)', fontWeight: 600, textDecoration: 'none', marginTop: '8px' }}
                                                >
                                                    <i className="fas fa-file-pdf"></i> Download PDF
                                                </a>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </div>
                    )}

                    {/* 1. B.Tech Programs */}
                    {showBTech && (
                        <div style={{ marginBottom: '56px' }}>
                            <SectionHeader
                                eyebrow="UNDERGRADUATE PROGRAMS (4 YEARS)"
                                title="Bachelor of Technology (B.Tech) Syllabus"
                                subtitle="AICTE-aligned 4-year curricula with Choice Based Credit System (CBCS) across 9 engineering specializations."
                                align="left"
                            />
                            <div className="syllabus-grid">
                                {BTECH_SYLLABI.map(dept => (
                                    <Card key={dept.code} className="syllabus-program-card">
                                        <div className="syllabus-card-header">
                                            <div className="syllabus-icon-circle" aria-hidden="true">
                                                <i className={dept.icon}></i>
                                            </div>
                                            <div className="syllabus-card-title-wrap">
                                                <div className="syllabus-card-badges">
                                                    <span className="syllabus-program-badge">{dept.program}</span>
                                                    <span className="syllabus-dept-badge">{dept.code}</span>
                                                </div>
                                                <h3 className="syllabus-card-title">{dept.title}</h3>
                                                <p className="syllabus-card-subtitle">{dept.duration} &bull; {dept.intake}</p>
                                            </div>
                                        </div>
                                        <p className="syllabus-card-desc">{dept.description}</p>
                                        <div className="syllabus-downloads-wrap">
                                            <div className="syllabus-downloads-label">
                                                <i className="fas fa-file-pdf" aria-hidden="true"></i>
                                                <span>Curriculum & Schemes</span>
                                            </div>
                                            {dept.semesters.map((sem, sIdx) => sem.url ? (
                                                <a
                                                    key={sIdx}
                                                    href={sem.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="syllabus-download-row"
                                                    title={`Download ${sem.name} for ${dept.title}`}
                                                >
                                                    <div className="syllabus-download-left">
                                                        <i className="fas fa-file-pdf syllabus-pdf-icon" aria-hidden="true"></i>
                                                        <span className="syllabus-download-name">{sem.name}</span>
                                                    </div>
                                                    <span className="syllabus-download-action">
                                                        <i className="fas fa-arrow-down" aria-hidden="true"></i> PDF
                                                    </span>
                                                </a>
                                            ) : (
                                                <div key={sIdx} className="syllabus-download-row disabled" aria-disabled="true">
                                                    <div className="syllabus-download-left">
                                                        <i className="fas fa-clock syllabus-pdf-icon" aria-hidden="true"></i>
                                                        <span className="syllabus-download-name">{sem.name}</span>
                                                    </div>
                                                    <span className="syllabus-status-pill">Pending</span>
                                                </div>
                                            ))}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 2. M.Tech Programs */}
                    {showMTech && (
                        <div style={{ marginBottom: '56px' }}>
                            <SectionHeader
                                eyebrow="POSTGRADUATE PROGRAMS (2 YEARS)"
                                title="Master of Technology (M.Tech) Syllabus"
                                subtitle="10 advanced engineering specializations with research dissertation and state-of-the-art laboratory coursework (18 seats each)."
                                align="left"
                            />
                            <div className="syllabus-grid">
                                {MTECH_SYLLABI.map(prog => (
                                    <Card key={prog.code} className="syllabus-program-card">
                                        <div className="syllabus-card-header">
                                            <div className="syllabus-icon-circle indigo-variant" aria-hidden="true">
                                                <i className={prog.icon}></i>
                                            </div>
                                            <div className="syllabus-card-title-wrap">
                                                <div className="syllabus-card-badges">
                                                    <span className="syllabus-program-badge">M.Tech</span>
                                                    <span className="syllabus-dept-badge">{prog.code}</span>
                                                </div>
                                                <h3 className="syllabus-card-title">{prog.title}</h3>
                                                <p className="syllabus-card-subtitle">{prog.duration} &bull; {prog.intake}</p>
                                            </div>
                                        </div>
                                        <p className="syllabus-card-desc">{prog.description}</p>
                                        <div className="syllabus-downloads-wrap">
                                            <div className="syllabus-downloads-label">
                                                <i className="fas fa-file-pdf" aria-hidden="true"></i>
                                                <span>Curriculum & Research Modules</span>
                                            </div>
                                            {prog.semesters.map((sem, sIdx) => (
                                                <a
                                                    key={sIdx}
                                                    href={sem.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="syllabus-download-row"
                                                    title={`Download ${sem.name} for ${prog.title}`}
                                                >
                                                    <div className="syllabus-download-left">
                                                        <i className="fas fa-file-pdf syllabus-pdf-icon" aria-hidden="true"></i>
                                                        <span className="syllabus-download-name">{sem.name}</span>
                                                    </div>
                                                    <span className="syllabus-download-action">
                                                        <i className="fas fa-arrow-down" aria-hidden="true"></i> PDF
                                                    </span>
                                                </a>
                                            ))}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 3. M.Tech for Working Professionals */}
                    {showWP && (
                        <div style={{ marginBottom: '56px' }}>
                            <SectionHeader
                                eyebrow="FLEXIBLE INDUSTRY PROGRAMS"
                                title="M.Tech for Working Professionals"
                                subtitle="Modular weekend and evening programs enabling practicing engineers to upgrade credentials without career disruption."
                                align="left"
                            />
                            <div className="syllabus-grid">
                                {WORKING_PROFESSIONALS_SYLLABI.map(prog => (
                                    <Card key={prog.code} className="syllabus-program-card">
                                        <div className="syllabus-card-header">
                                            <div className="syllabus-icon-circle indigo-variant" aria-hidden="true">
                                                <i className={prog.icon}></i>
                                            </div>
                                            <div className="syllabus-card-title-wrap">
                                                <div className="syllabus-card-badges">
                                                    <span className="syllabus-program-badge">M.Tech (WP)</span>
                                                    <span className="syllabus-dept-badge">{prog.code}</span>
                                                </div>
                                                <h3 className="syllabus-card-title">{prog.title}</h3>
                                                <p className="syllabus-card-subtitle">{prog.duration} &bull; {prog.intake}</p>
                                            </div>
                                        </div>
                                        <p className="syllabus-card-desc">{prog.description}</p>
                                        <div className="syllabus-downloads-wrap">
                                            <div className="syllabus-downloads-label">
                                                <i className="fas fa-file-pdf" aria-hidden="true"></i>
                                                <span>Flexible Modular Scheme</span>
                                            </div>
                                            {prog.semesters.map((sem, sIdx) => (
                                                <a
                                                    key={sIdx}
                                                    href={sem.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="syllabus-download-row"
                                                    title={`Download ${sem.name} for ${prog.title}`}
                                                >
                                                    <div className="syllabus-download-left">
                                                        <i className="fas fa-file-pdf syllabus-pdf-icon" aria-hidden="true"></i>
                                                        <span className="syllabus-download-name">{sem.name}</span>
                                                    </div>
                                                    <span className="syllabus-download-action">
                                                        <i className="fas fa-arrow-down" aria-hidden="true"></i> PDF
                                                    </span>
                                                </a>
                                            ))}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 4. Diploma in Engineering */}
                    {showDiploma && (
                        <div style={{ marginBottom: '56px' }}>
                            <SectionHeader
                                eyebrow="POLYTECHNIC STUDIES (3 YEARS)"
                                title="Diploma in Engineering Syllabus"
                                subtitle="Practical and technical skill-building programs across 5 foundational engineering disciplines (30 seats each)."
                                align="left"
                            />
                            <div className="syllabus-grid">
                                {DIPLOMA_SYLLABI.map(prog => (
                                    <Card key={prog.code} className="syllabus-program-card">
                                        <div className="syllabus-card-header">
                                            <div className="syllabus-icon-circle" aria-hidden="true">
                                                <i className={prog.icon}></i>
                                            </div>
                                            <div className="syllabus-card-title-wrap">
                                                <div className="syllabus-card-badges">
                                                    <span className="syllabus-program-badge">Diploma</span>
                                                    <span className="syllabus-dept-badge">{prog.code}</span>
                                                </div>
                                                <h3 className="syllabus-card-title">{prog.title}</h3>
                                                <p className="syllabus-card-subtitle">{prog.duration} &bull; {prog.intake}</p>
                                            </div>
                                        </div>
                                        <p className="syllabus-card-desc">{prog.description}</p>
                                        <div className="syllabus-downloads-wrap">
                                            <div className="syllabus-downloads-label">
                                                <i className="fas fa-file-pdf" aria-hidden="true"></i>
                                                <span>Curriculum Framework</span>
                                            </div>
                                            {prog.semesters.map((sem, sIdx) => (
                                                <a
                                                    key={sIdx}
                                                    href={sem.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="syllabus-download-row"
                                                    title={`Download ${sem.name} for ${prog.title}`}
                                                >
                                                    <div className="syllabus-download-left">
                                                        <i className="fas fa-file-pdf syllabus-pdf-icon" aria-hidden="true"></i>
                                                        <span className="syllabus-download-name">{sem.name}</span>
                                                    </div>
                                                    <span className="syllabus-download-action">
                                                        <i className="fas fa-arrow-down" aria-hidden="true"></i> PDF
                                                    </span>
                                                </a>
                                            ))}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* University Academic Resources Section */}
            <section className="syllabus-resources-section" aria-labelledby="resources-heading">
                <div className="container">
                    <SectionHeader
                        eyebrow="ACADEMIC PORTALS"
                        title="University Academic Resources"
                        subtitle="Direct links to Samrat Vikramaditya University, Ujjain examination schedules, academic calendar, ordinances, and grading notifications."
                        align="left"
                        id="resources-heading"
                    />
                    <div className="resources-grid">
                        {ACADEMIC_RESOURCES.map((res, idx) => (
                            <Card key={idx} className="syllabus-resource-card">
                                <div className="syllabus-resource-icon" aria-hidden="true">
                                    <i className={res.icon}></i>
                                </div>
                                <h3 className="syllabus-resource-title">{res.title}</h3>
                                <p className="syllabus-resource-desc">{res.desc}</p>
                                <div className="syllabus-resource-action">
                                    <Button
                                        variant="secondary"
                                        size="small"
                                        href={res.url}
                                        target="_blank"
                                        icon="fas fa-external-link-alt"
                                        iconPosition="right"
                                    >
                                        {res.action}
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
