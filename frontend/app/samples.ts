export type Example = {
    question: string;
    answer: string;
    quote?: string;
    excerpt?: number;
};

export const samples = [
    {
        title: "Reflective Essay",
        file: "dana_teng_reflection.docx",
        unsupported: "How many students used the tutor?",
        examples: [
            {
                question: "Who is Prerng Rean for?",
                answer: "Prerng Rean is a math tutor for Cambodian students preparing for the Grade 12 national exam.",
                quote: "In CSCI 441, my team built Prerng Rean, a math tutor for Cambodian students preparing for the Grade 12 national exam.",
                excerpt: 1,
            },
            {
                question: "Why use official exam papers?",
                answer: "The papers helped the team create realistic practice questions and check the tutor’s answers.",
                quote: "I looked for official papers so the examples would reflect what students see on the actual exam. Those examples gave us a way to check the tutor’s answers.",
                excerpt: 2,
            },
            {
                question: "What did the database make possible?",
                answer: "It let students return to a previous chat after they finished studying for the day.",
                quote: "The exam papers showed us the kinds of questions students need to practice. The database helped us build a chat that students could come back to after they finished studying for the day.",
                excerpt: 1,
            },
        ],
    },
    {
        title: "Internship Report",
        file: "sopheak_teng_intern.docx",
        unsupported: "How many surveys were completed?",
        examples: [
            {
                question: "Where was the internship?",
                answer: "The internship was at the University of Cambodia, in internal quality assurance and accreditation.",
                quote: "I worked as an Internal Quality Assurance and Accreditation Intern at the University of Cambodia.",
                excerpt: 1,
            },
            {
                question: "Why change the survey forms?",
                answer: "Students typed in instructor names. With more than 50 instructors, spelling differences made it hard to group responses.",
                quote: "In the original student survey, students had to type their instructors’ names. With more than 50 instructors, misspellings made it hard to group responses by instructor.",
                excerpt: 2,
            },
            {
                question: "What was the main contribution?",
                answer: "The intern’s main contribution was reorganizing the survey forms.",
                quote: "My main contribution was reorganizing the survey forms.",
                excerpt: 2,
            },
        ],
    },
];

export function findExample(sample: typeof samples[number], question: string): Example {
    const normalize = (value: string) => value.toLowerCase().replace(/\?$/, "").trim();
    const key = normalize(question);
    const match = sample.examples.find(example => normalize(example.question) === key);
    if (match) return match;

    return {
        question,
        answer: key === normalize(sample.unsupported)
            ? "I don’t have enough information in this excerpt to answer."
            : "This demo only answers sample questions. Choose a suggestion below to see the original passage.",
    };
}
