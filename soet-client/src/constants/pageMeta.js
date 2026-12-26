// Title and description of each public page. The pages use them in the browser and
// worker.js puts them in the first HTML response, which is what search engines read.
export const PAGE_META = {
    '/about': {
        title: "About SOET | Premier Government Engineering Institute at Samrat Vikramaditya University, Ujjain",
        description: "Learn about SOET, its faculty, leadership, research, and engineering education at Samrat Vikramaditya University in Ujjain."
    },
    '/academics': {
        title: "B.Tech & M.Tech Programs | Engineering Courses at SOET Samrat Vikramaditya University, Ujjain",
        description: "Explore B.Tech and M.Tech engineering courses at SOET Samrat Vikramaditya University in Ujjain, Madhya Pradesh."
    },
    '/activities': {
        title: "Activities, Events & Clubs | SOET Ujjain",
        description: "Discover academic activities, cultural events, sports, social initiatives, and student clubs at SOET, Samrat Vikramaditya University, Ujjain."
    },
    '/admissions': {
        title: "B.Tech & M.Tech Admissions | Engineering Colleges in Ujjain & MP - SOET Samrat Vikramaditya University",
        description: "Eligibility, application steps, documents and admission contacts for B.Tech, M.Tech and diploma programmes at SOET, a government engineering college in Ujjain, Madhya Pradesh."
    },
    '/announcements': {
        title: "Announcements & Notices | SOET Ujjain",
        description: "Read the latest academic announcements, admissions notices, events, results, and placement updates from SOET, Samrat Vikramaditya University, Ujjain."
    },
    '/contact': {
        title: "Contact SOET Samrat Vikramaditya University | Engineering College Campus in Ujjain",
        description: "Get the official address, phone, email, directions, and enquiry details for SOET Samrat Vikramaditya University in Ujjain."
    },
    '/departments': {
        title: "Engineering Departments | SOET Ujjain",
        description: "Six engineering departments at SOET, Samrat Vikramaditya University, Ujjain: programmes, staff, laboratories, placements and syllabus for each."
    },
    '/facilities': {
        title: "Facilities & Laboratories | SOET Ujjain",
        description: "Explore laboratories, campus infrastructure, technology, safety, and student facilities at SOET, Samrat Vikramaditya University, Ujjain."
    },
    '/placement-cell': {
        title: "Training & Placement Cell | SOET Samrat Vikramaditya University, Ujjain",
        description: "Explore the Training & Placement Cell at SOET, Ujjain: career counselling, industry training, campus recruitment drives, internships, notable placements, and recruiting partners."
    },
    '/privacy-policy': {
        title: "Privacy Policy | SOET Samrat Vikramaditya University, Ujjain",
        description: "Read the Privacy Policy for the School of Engineering and Technology, Samrat Vikramaditya University, Ujjain."
    },
    '/refund-and-payment-policy': {
        title: "Refund & Payment Policy | SOET Samrat Vikramaditya University, Ujjain",
        description: "Read the Refund and Payment Policy information for School of Engineering and Technology, Samrat Vikramaditya University, Ujjain."
    },
    '/sitemap': {
        title: "HTML Sitemap | SOET Samrat Vikramaditya University, Ujjain",
        description: "Browse all public pages of the School of Engineering and Technology, Samrat Vikramaditya University, Ujjain."
    },
    '/success-stories': {
        title: "Alumni stories | SOET Ujjain",
        description: "Graduates of SOET, Samrat Vikramaditya University, Ujjain, on their careers since leaving."
    },
    '/syllabus': {
        title: "Engineering Syllabus | SOET Ujjain",
        description: "Access B.Tech, M.Tech, Diploma, and working professional engineering syllabi for SOET, Samrat Vikramaditya University, Ujjain."
    },
    '/terms-and-conditions': {
        title: "Terms & Conditions | SOET Samrat Vikramaditya University, Ujjain",
        description: "Read the Terms and Conditions for using the School of Engineering and Technology, Samrat Vikramaditya University website."
    }
};

export const departmentMeta = (dept) => ({
    title: `${dept.name} | SOET Ujjain`,
    description: `${dept.name} at SOET, Ujjain: ${dept.summary} Programmes, laboratory, faculty and syllabus.`
});
