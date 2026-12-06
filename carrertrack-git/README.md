# CareerTrack

A student-focused internship and placement application tracker. CareerTrack is being built as a practical full-stack portfolio project, with an emphasis on clear product decisions, maintainable code, accessibility, and real functionality.

> **Current release: 0.1.0 — Frontend MVP**
>
> This version is a working React prototype. Application records are stored in the browser using `localStorage`. Authentication, a server API, and MongoDB persistence are planned for later phases and are not implemented yet.

## 1. Why this project exists

Students often track opportunities across spreadsheets, emails, bookmarks, and messaging apps. CareerTrack brings the application process into one workspace so a student can keep track of:

- Internship and full-time applications
- Application stages and important dates
- Interview preparation
- Technical skills and learning goals
- Follow-ups and reminders
- Progress across the placement season

The first release focuses on the core workflow: adding, finding, filtering, and reviewing applications.

## 2. Current features

- Dashboard summary cards calculated from application records
- Application table with company, role, opportunity type, date, and status
- Add-application dialog with basic form validation
- Search by company or role
- Filter applications by status
- Export application records to CSV
- Browser persistence through `localStorage`
- Responsive layout for desktop, tablet, and mobile
- Keyboard-friendly native form controls and labelled interactive elements
- Reduced-motion preference support

### Application statuses

`Saved` · `Applied` · `Assessment` · `Interview` · `Selected` · `Rejected`

## 3. Technology choices

| Technology | Purpose |
| --- | --- |
| React 18 | Component-based user interface |
| Vite 6 | Local development server and production build |
| JavaScript (ES modules) | Application logic |
| CSS | Layout, responsive behaviour, and visual system |
| Lucide React | Consistent interface icons |
| localStorage | Temporary browser-side persistence |

The frontend is intentionally kept small at this stage. A backend will be introduced once the core user flow is stable.

## 4. Requirements

Install these tools before running the project:

- Node.js 20 or newer (LTS recommended)
- npm (included with Node.js)
- Git
- A code editor such as Visual Studio Code

Check your installation:

```bash
node -v
npm -v
git --version
```

On Windows PowerShell, if script execution policy blocks `npm`, use `npm.cmd` in place of `npm`.

## 5. Run CareerTrack locally

### Step 1 — Extract the project

Extract the CareerTrack ZIP file to a development folder, for example:

```text
C:\Projects\CareerTrack
```

### Step 2 — Open the project

Open that folder in Visual Studio Code, then open its integrated terminal.

### Step 3 — Install dependencies

```bash
npm install
```

### Step 4 — Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite in your browser. It is commonly:

```text
http://localhost:5173
```

Keep the terminal running while developing. Vite refreshes the page when source files change.

### Step 5 — Create a production build

```bash
npm run build
```

Vite writes the optimized production files to the `dist/` directory.

### Step 6 — Preview the production build

```bash
npm run preview
```

## 6. Project structure

```text
CareerTrack/
├── index.html
├── package.json
├── .gitignore
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    └── styles.css
```

### What each file does

- `index.html` — Browser document, page title, metadata, and React mount point.
- `src/main.jsx` — Starts React and imports the global stylesheet.
- `src/App.jsx` — Dashboard, navigation, application list, form dialog, filtering, CSV export, and browser persistence.
- `src/styles.css` — Design tokens, layout, components, responsive breakpoints, and reduced-motion handling.
- `package.json` — Dependencies and development/build scripts.
- `.gitignore` — Excludes generated and local-only files from Git.

## 7. How the application is organized

The UI is split into small React components:

- `MetricCard` displays a dashboard statistic.
- `ApplicationModal` owns the add-application form and its validation.
- `App` owns the application collection, navigation state, search, filter, summary calculations, and CSV export.

Application data currently follows this shape:

```js
{
  id: 1,
  company: "Northstar Labs",
  role: "Frontend Developer Intern",
  type: "Internship",
  location: "Pune · Hybrid",
  date: "2026-12-02",
  status: "Interview",
  source: "Company website"
}
```

When a user saves an application, the UI updates React state and writes the collection to `localStorage` under:

```text
careertrack-applications
```

This is suitable for a local prototype, but it is not secure multi-user storage. Do not store passwords, tokens, or sensitive personal data in this collection.

## 8. Product and UI decisions

The visual direction is intentionally restrained:

- Charcoal navigation rail and warm off-white workspace
- Neutral surfaces, subtle borders, and limited accent colours
- Clear hierarchy for page titles, metrics, tables, and secondary actions
- Compact but readable data density
- Responsive navigation and content layout
- No decorative gradients, glowing effects, or unnecessary motion

The design should support the task first. New visual elements should be added only when they make the workflow easier to understand.

## 9. Current limitations

This is an early frontend release, not the completed full-stack product.

- The sample applications are demonstration data.
- Records are stored only in the current browser on the current device.
- There is no user registration or login yet.
- Navigation items for future modules are visual entry points; those modules are not implemented yet.
- Notifications and the help-centre action are placeholders.
- The dashboard date is currently a fixed prototype label and should be made dynamic in a follow-up task.
- Editing and deleting existing applications are not implemented yet.

## 10. Planned development roadmap

### Phase 1 — Frontend foundation
- [x] Set up React with Vite
- [x] Establish the visual design system
- [x] Build dashboard layout and navigation
- [x] Add application form and validation
- [x] Add search and status filtering
- [x] Add CSV export
- [x] Add responsive layout

### Phase 2 — Complete application management
- [ ] Edit application details
- [ ] Delete an application with confirmation
- [ ] Add application detail view and notes
- [ ] Add sorting and date filters
- [ ] Improve empty, loading, and error states
- [ ] Add automated tests for important flows

### Phase 3 — Backend and database
- [ ] Create an Express API
- [ ] Design MongoDB collections and indexes
- [ ] Add server-side validation
- [ ] Add authentication and authorization
- [ ] Associate each application with its owner
- [ ] Add safe error handling and API tests

### Phase 4 — Career tools
- [ ] Interview schedule and preparation notes
- [ ] Technical skill tracker
- [ ] Follow-up reminders
- [ ] Analytics and application conversion metrics

### Phase 5 — Release
- [ ] Environment configuration and security review
- [ ] Deploy frontend and API
- [ ] Configure production database
- [ ] Add demo account or seeded demo data
- [ ] Document screenshots, architecture, and setup
- [ ] Test on mobile and desktop

## 11. Suggested future backend structure

When the API phase begins, the repository can be expanded to:

```text
CareerTrack/
├── client/
│   └── src/
└── server/
    ├── src/
    │   ├── config/
    │   ├── controllers/
    │   ├── middleware/
    │   ├── models/
    │   ├── routes/
    │   └── app.js
    └── package.json
```

Possible initial API endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/applications` | List the signed-in user's applications |
| POST | `/api/applications` | Create an application |
| GET | `/api/applications/:id` | Get one application |
| PATCH | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

All application endpoints must enforce authentication and verify record ownership on the server.

## 12. Git workflow

Create a repository on GitHub, then run these commands from the project directory:

```bash
git init
git add .
git commit -m "chore: create CareerTrack frontend MVP"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Use small, descriptive commits as features are added. Do not commit `.env` files, credentials, database connection strings, or generated `node_modules` files.

## 13. Development principles

1. Understand the user problem before adding a feature.
2. Keep components focused and avoid unnecessary abstraction.
3. Validate user input at the UI and API boundaries.
4. Handle loading, empty, and error states deliberately.
5. Keep secrets on the server, never in frontend source code.
6. Test real user flows, not just whether the page renders.
7. Document decisions and keep this README updated as the implementation changes.

## 14. Project status

CareerTrack is an evolving learning and portfolio project. The current release demonstrates the frontend application-tracking workflow. The next milestone is to complete edit/delete flows and tests before introducing the API and database.

---

**CareerTrack — Your career journey, organized in one place.**
