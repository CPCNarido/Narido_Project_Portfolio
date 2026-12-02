/*
 * All portfolio content lives here. Edit this file to update the site.
 * Everything except the name and role is placeholder text.
 *
 * - profile.photo:       set to e.g. "assets/photo.jpg" to replace the doodle placeholder.
 * - projects[].images:   set "src" to e.g. "assets/tasktrail-1.png" to replace a placeholder.
 * - hackathons[].date:   "YYYY-MM"; entries are shown newest first.
 * - links[].icon:        one of "cv", "linkedin", "github", "email".
 */
window.PORTFOLIO = {
  profile: {
    greeting: "Hi there, I'm",
    name: "Christian Paul Narido",
    role: "Full Stack Project Manager",
    bio: [
      "I plan the roadmap and I write the code. I like turning messy ideas into clear sprints, then shipping them end to end, from database to UI.",
      "This is placeholder text: swap in a few lines about what you build, the teams you've led, and what you're looking for next."
    ],
    photo: "",
    photoCaption: "me, probably planning a sprint"
  },

  projects: [
    {
      title: "TaskTrail",
      summary: "A sprint planning board for small remote teams.",
      year: "2025",
      role: "Project Lead & Full Stack Dev",
      tech: ["React", "Node.js", "PostgreSQL"],
      description: [
        "Placeholder: TaskTrail helps teams of 3 to 10 people plan two-week sprints, estimate stories, and see blockers at a glance.",
        "Describe the problem, your role, the decisions you made, and the result (for example, \"cut planning meetings from 2 hours to 40 minutes\")."
      ],
      images: [
        { src: "", caption: "sprint board view" },
        { src: "", caption: "burndown chart" }
      ],
      links: { demo: "https://example.com/tasktrail", repo: "https://github.com/your-username/tasktrail" }
    },
    {
      title: "Budgetly",
      summary: "A shared expense tracker for roommates and trips.",
      year: "2024",
      role: "Full Stack Dev",
      tech: ["Vue", "Firebase", "Chart.js"],
      description: [
        "Placeholder: Budgetly splits bills between groups, tracks who owes whom, and sends gentle reminders.",
        "Add what you learned, a tricky bug you solved, or how many people used it."
      ],
      images: [
        { src: "", caption: "group balances" },
        { src: "", caption: "monthly report" }
      ],
      links: { demo: "https://example.com/budgetly", repo: "https://github.com/your-username/budgetly" }
    },
    {
      title: "CampusConnect",
      summary: "An events hub for student organizations.",
      year: "2024",
      role: "Project Manager",
      tech: ["Next.js", "Prisma", "Tailwind CSS"],
      description: [
        "Placeholder: CampusConnect lets student orgs post events, manage RSVPs, and check attendees in with a QR code.",
        "Mention the team size, how you ran the project, and the outcome."
      ],
      images: [
        { src: "", caption: "event feed" },
        { src: "", caption: "QR check-in" }
      ],
      links: { demo: "https://example.com/campusconnect", repo: "https://github.com/your-username/campusconnect" }
    },
    {
      title: "ShipLog",
      summary: "Turns merged pull requests into readable release notes.",
      year: "2023",
      role: "Solo Developer",
      tech: ["Python", "FastAPI", "GitHub API"],
      description: [
        "Placeholder: ShipLog reads merged pull requests, groups them by label, and drafts release notes that non-developers can follow.",
        "Explain why you built it and who uses it."
      ],
      images: [
        { src: "", caption: "generated notes" },
        { src: "", caption: "settings page" }
      ],
      links: { demo: "https://example.com/shiplog", repo: "https://github.com/your-username/shiplog" }
    },
    {
      title: "Pantry Pal",
      summary: "Suggests recipes from what's already in your fridge.",
      year: "2023",
      role: "Team Lead & Backend Dev",
      tech: ["React Native", "Express", "MongoDB"],
      description: [
        "Placeholder: Pantry Pal lets you scan or type your ingredients and suggests recipes that use them up before they expire.",
        "Add your favorite feature and a screenshot or two."
      ],
      images: [
        { src: "", caption: "ingredient scanner" },
        { src: "", caption: "recipe matches" }
      ],
      links: { demo: "https://example.com/pantrypal", repo: "https://github.com/your-username/pantry-pal" }
    }
  ],

  skills: [
    {
      group: "Project Management",
      items: ["Agile / Scrum", "Sprint Planning", "Roadmapping", "Stakeholder Communication", "Risk Management"]
    },
    {
      group: "Frontend",
      items: ["HTML & CSS", "JavaScript / TypeScript", "React", "Vue"]
    },
    {
      group: "Backend",
      items: ["Node.js / Express", "Python / FastAPI", "PostgreSQL", "REST APIs"]
    },
    {
      group: "Tools",
      items: ["Git & GitHub", "Jira", "Figma", "Docker"]
    }
  ],

  hackathons: [
    {
      name: "City Civic Hackathon",
      date: "2025-03",
      role: "Team Lead",
      result: "1st Place",
      note: "Placeholder: built a tool for reporting broken streetlights in 36 hours."
    },
    {
      name: "Green Tech Challenge",
      date: "2024-10",
      role: "Project Manager & Frontend",
      result: "Finalist",
      note: "Placeholder: a dashboard that tracks a campus's energy use."
    },
    {
      name: "Campus Code Jam",
      date: "2024-02",
      role: "Full Stack Dev",
      result: "Best UI Award",
      note: "Placeholder: a study-group matcher built over one weekend."
    },
    {
      name: "Open Data Hack Day",
      date: "2023-08",
      role: "Backend Dev",
      result: "Participant",
      note: "Placeholder: visualized public transport delays from open data."
    }
  ],

  linksIntro: "Grab my CV or say hi. I'd love to hear from you.",
  links: [
    { label: "Download CV", href: "assets/cv.pdf", icon: "cv", download: true },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/your-profile", icon: "linkedin" },
    { label: "GitHub", href: "https://github.com/your-username", icon: "github" },
    { label: "Email me", href: "mailto:christian.narido@example.com", icon: "email" }
  ],

  signoff: "Thanks for flipping through my notebook!"
};
