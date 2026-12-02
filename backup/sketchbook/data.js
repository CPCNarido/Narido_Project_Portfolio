/*
 * All portfolio content lives here. Edit this file to update the site.
 * Everything except the name and role is placeholder text.
 *
 * - profile.photo:       your photo; leave "" to show the doodle placeholder.
 * - certificates[]:      add one entry per certificate (put the image in assets/Certificates/).
 * - projects[].images:   screenshot paths; leave "src" empty to show a placeholder.
 * - projects[].highlight: optional short label; highlights the note on the board
 *                        (highlightDetail is the longer line shown on the project page).
 * - projects[].thumb:    optional screenshot shown as the snippet on the sticky note.
 *                        If left out, the first image with a "src" is used.
 * - projects[].role/tech: optional; empty values are hidden on the page.
 * - projects[].links:    "demo" and "repo" URLs; leave one "" to show a "coming soon" placeholder button.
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
    photo: "assets/MyPicture/Narido.jpg",
    photoCaption: "me, probably planning a sprint"
  },

  projects: [
    {
      title: "EaglePoint",
      summary: "A golf course management system for the Philippine Army Golf Course.",
      year: "2026",
      role: "",
      tech: ["Next.js", "React Native (Expo)", "NestJS", "Prisma", "PostgreSQL", "Socket.IO", "TypeScript"],
      thumb: "assets/eaglepoint/eaglepoint_02_admin_dashboard.jpg",
      highlight: "Implemented by the PAGC",
      highlightDetail: "Implemented and in use at the Philippine Army Golf Course (PAGC)",
      description: [
        "EaglePoint digitizes the daily operations of the Philippine Army Golf Course: reservations, player dispatching, and live bay monitoring.",
        "Each staff role gets its own module. Cashiers register civilian players for timed sessions, dispatchers assign players to open bays, ball handlers confirm ball pickup to start the session timer, and admins see every bay, staff member, and ball bucket in real time. Military members skip the cashier and go straight to the dispatcher queue."
      ],
      images: [
        { src: "assets/eaglepoint/eaglepoint_01_login.jpg", caption: "login" },
        { src: "assets/eaglepoint/eaglepoint_02_admin_dashboard.jpg", caption: "admin dashboard" },
        { src: "assets/eaglepoint/eaglepoint_03_dispatcher_dashboard.jpg", caption: "dispatcher dashboard" },
        { src: "assets/eaglepoint/eaglepoint_04_cashier_transactions.jpg", caption: "cashier transactions" },
        { src: "assets/eaglepoint/eaglepoint_05_ballhandler_tracker.jpg", caption: "ball handler tracker" }
      ],
      links: {
        demo: "https://eaglepoint-website-thesis.onrender.com/",
        repo: "https://github.com/CPCNarido/EaglePoint.git"
      }
    },
    {
      title: "BrainBurst",
      summary: "A quiz and flashcard maker with an AI quiz generator.",
      year: "2024",
      role: "",
      tech: ["ASP.NET Core MVC", "C#", "Entity Framework Core", "MySQL"],
      description: [
        "BrainBurst lets students build quizzes and flashcard decks, generate quizzes with AI, study in flashcard mode, and take quizzes from their dashboard."
      ],
      images: [
        { src: "assets/brainburst/01_homepage.jpg", caption: "homepage" },
        { src: "assets/brainburst/02_student_dashboard.jpg", caption: "student dashboard" },
        { src: "assets/brainburst/03_ai_quiz_generator.jpg", caption: "AI quiz generator" },
        { src: "assets/brainburst/04_flashcard_study_mode.jpg", caption: "flashcard study mode" },
        { src: "assets/brainburst/05_take_quiz.jpg", caption: "taking a quiz" }
      ],
      links: { demo: "", repo: "https://github.com/CPCNarido/BrainBurstv" }
    },
    {
      title: "TicTapHold",
      summary: "A fast pixel-art arcade game about tapping left or right.",
      year: "2025",
      role: "",
      tech: ["Unity 6", "C#"],
      description: [
        "TicTapHold sends arrow tiles toward the left and right sides of the screen. Tap the matching side to score and keep your combo going.",
        "It has Easy and Average difficulty modes, audio settings, and an after-game results screen."
      ],
      images: [
        { src: "assets/TicTapHold/START.png", caption: "start screen" },
        { src: "assets/TicTapHold/Gameplay(Easy and Average).png", caption: "gameplay (easy & average)" },
        { src: "assets/TicTapHold/Settings AUDIO.png", caption: "audio settings" },
        { src: "assets/TicTapHold/AFTER GAME SCREEN.png", caption: "after-game screen" }
      ],
      links: { demo: "", repo: "https://github.com/CPCNarido/TicTapHoldV1" }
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

  // image: certificate file; verify: optional link where the credential can be checked.
  certificates: [
    {
      title: "Information Technology Specialist: Databases",
      issuer: "Certiport · Pearson",
      date: "November 16, 2026",
      credentialId: "r6kA-uSrC",
      verify: "https://verify.certiport.com",
      image: "assets/Certificates/Narido_DBMS_CERTIFICATE.png"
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
