/*
 * All portfolio content lives here. Edit this file to update the site.
 * Everything except the name and role is placeholder text.
 *
 * - profile.photo:       your photo; leave "" to show a placeholder.
 * - certificates[]:      add one entry per certificate (put the image in assets/Certificates/).
 * - projects[].images:   screenshot paths; leave "src" empty to show a placeholder.
 * - projects[].tabs:     optional; splits the details into tabs (e.g. Application / Website),
 *                        each with its own label, status, links, description and images (all optional).
 *                        Leave a link out entirely to hide its button; set it to "" to show "Coming soon".
 * - projects[].highlight: optional short label; shows the project as a large featured case study
 *                        with this badge (highlightDetail is the longer line shown in the project details).
 * - projects[].thumb:    optional screenshot shown on the project card.
 *                        If left out, the first image with a "src" is used.
 * - projects[].role/tech: optional; empty values are hidden on the page.
 * - projects[].links:    "demo" and "repo" URLs; leave one "" to show a disabled "Coming soon" button.
 * - hackathons[]:        date "YYYY" or "YYYY-MM" (newest first); photo/certificate paths are optional.
 * - links[].icon:        one of "cv", "linkedin", "github", "email".
 */
window.PORTFOLIO = {
  profile: {
    name: "Christian Paul Narido",
    role: "Full Stack Project Manager",
    bio: [
      "I plan the roadmap and I write the code. I like turning messy ideas into clear sprints, then shipping them end to end, from database to UI.",
      "This is placeholder text: swap in a few lines about what you build, the teams you've led, and what you're looking for next."
    ],
    photo: "assets/MyPicture/Narido.jpg"
  },

  projects: [
    {
      title: "EaglePoint",
      summary: "A golf course management system for the Philippine Army Golf Course.",
      year: "2026",
      role: "",
      tech: ["Next.js", "React Native (Expo)", "NestJS", "Prisma", "PostgreSQL", "Socket.IO", "TypeScript"],
      thumb: "assets/eaglepoint/App/eaglepoint_02_admin_dashboard.jpg",
      highlight: "Implemented at PAGC",
      highlightDetail: "The application is implemented and in use at the Philippine Army Golf Course (PAGC). The website is deployed but not yet implemented.",
      description: [
        "EaglePoint digitizes the daily operations of the Philippine Army Golf Course: reservations, player dispatching, and live bay monitoring.",
        "Each staff role gets its own module. Cashiers register civilian players for timed sessions, dispatchers assign players to open bays, ball handlers confirm ball pickup to start the session timer, and admins see every bay, staff member, and ball bucket in real time. Military members skip the cashier and go straight to the dispatcher queue."
      ],
      // tabs: each one has its own short description and screenshots in the project details
      tabs: [
        {
          label: "Application",
          status: "Implemented at PAGC",
          links: { repo: "https://github.com/CPCNarido/EaglePoint.git" },
          description: "The staff system that runs the range day to day, with a separate module for each role: admin, dispatcher, cashier, and ball handler.",
          images: [
            { src: "assets/eaglepoint/App/eaglepoint_01_login.jpg", caption: "Staff login" },
            { src: "assets/eaglepoint/App/eaglepoint_02_admin_dashboard.jpg", caption: "Admin dashboard" },
            { src: "assets/eaglepoint/App/eaglepoint_03_dispatcher_dashboard.jpg", caption: "Dispatcher dashboard" },
            { src: "assets/eaglepoint/App/eaglepoint_04_cashier_transactions.jpg", caption: "Cashier transactions" },
            { src: "assets/eaglepoint/App/eaglepoint_05_ballhandler_tracker.jpg", caption: "Ball handler tracker" }
          ]
        },
        {
          label: "Website",
          status: "Deployed, not yet implemented",
          links: {
            demo: "https://eaglepoint-website-thesis.onrender.com/",
            demoLabel: "Live website",
            repo: "https://github.com/CPCNarido/EaglePoint.git"
          },
          description: "The public website for the Philippine Army Golf Club, with its services, an About page, contact details, and a portal login for staff. It is deployed online but not yet implemented at the PAGC.",
          images: [
            { src: "assets/eaglepoint/Website/EaglePoint-Website-Homepage.png", caption: "Homepage" },
            { src: "assets/eaglepoint/Website/EaglePoint-Website-About Us.png", caption: "About Us" },
            { src: "assets/eaglepoint/Website/EaglePoint-Website-Services.png", caption: "Services" },
            { src: "assets/eaglepoint/Website/EaglePoint-Website-Contacts.png", caption: "Contact" }
          ]
        }
      ],
      // links live in each tab below (the application has no public demo)
      links: {}
    },
    {
      title: "Monk's Dream Jazz Bar",
      summary: "A staff operations and POS system for a jazz bar and cafe.",
      year: "",
      role: "",
      tech: [],
      thumb: "assets/Monks Jazz Club/md_admin.webp",
      description: [
        "Monk's Dream runs front-of-house and bar operations for a jazz bar and cafe. Staff clock in with a PIN, waiters track every table from seating to served, and the bar station works orders on a New, Preparing, and Ready board.",
        "Managers get a live dashboard with sales, best sellers, station ticket times, and alerts for voids, low stock, and missed clock-outs. Built-in team chat keeps the floor, bar, and cafe in sync."
      ],
      images: [
        { src: "assets/Monks Jazz Club/md_login.webp", caption: "Staff login & attendance" },
        { src: "assets/Monks Jazz Club/md_admin.webp", caption: "Admin dashboard" },
        { src: "assets/Monks Jazz Club/md_floor.webp", caption: "Table overview" },
        { src: "assets/Monks Jazz Club/md_bar.webp", caption: "Bar station orders" },
        { src: "assets/Monks Jazz Club/md_chat.webp", caption: "Team chat" }
      ],
      links: { demo: "", repo: "" }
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

  // date: "YYYY" or "YYYY-MM". photo / certificate: image paths (e.g. "assets/Hackathons/icon-2026.jpg");
  // leave them "" to show a "coming soon" placeholder. role and note are optional.
  hackathons: [
    {
      name: "ICON Hackathon 2026",
      date: "2026",
      result: "Champion",
      role: "",
      note: "",
      photo: "",
      certificate: ""
    },
    {
      name: "InfotechnOlympics 2024",
      date: "2024",
      result: "1st Runner Up",
      role: "",
      note: "",
      photo: "",
      certificate: ""
    }
  ],

  // image: certificate file; verify: optional link where the credential can be checked.
  certificates: [
    {
      title: "Information Technology Specialist: Databases",
      issuer: "Certiport (Pearson VUE)",
      date: "November 16, 2026",
      credentialId: "r6kA-uSrC",
      verify: "https://verify.certiport.com",
      image: "assets/Certificates/Narido_DBMS_CERTIFICATE.png"
    }
  ],

  linksIntro: "Grab my CV or say hi. I'd love to hear from you.",
  links: [
    { label: "Download CV", href: "assets/Christian Paul Narido — Resume.pdf", icon: "cv", download: true },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/christian-paul-narido-b536723b0", icon: "linkedin" },
    { label: "GitHub", href: "https://github.com/CPCNarido", icon: "github" },
    { label: "Email me", href: "mailto:Cnarido78@gmail.com", icon: "email" }
  ],

  signoff: "Thanks for visiting."
};
