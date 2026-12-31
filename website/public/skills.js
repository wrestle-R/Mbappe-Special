// The exchanges are fictional examples. Keep slugs identical to the public install names.
const authors = {
  russel: "Russel Daniel Paul",
  pstack: "pstack",
  mattpocock: "Matt Pocock",
  anthropic: "Anthropic",
  leonxlnx: "Leonxlnx",
};

function installCommand(skill) {
  const source =
    skill.author === "mattpocock"
      ? "mattpocock/skills"
      : "wrestle-R/Mbappe-Special";
  return `npx skills add ${source} --skill ${skill.id}`;
}

const skills = [];
function add(
  id,
  title,
  category,
  symbol,
  summary,
  description,
  prompt,
  reply,
  author = "russel",
) {
  skills.push({
    id,
    title,
    category,
    symbol,
    summary,
    description,
    prompt,
    reply,
    author,
  });
}
add(
  "varte",
  "Varte",
  "Agent Tools",
  "folder-lock",
  "Search saved .env files",
  "Find where an environment variable is saved without exposing its value.",
  "Where is DATABASE_URL in the store repo? Check older versions too.",
  "It’s in the current API file and version 2 of the worker file.",
);
add(
  "limits",
  "Limits",
  "Agent Tools",
  "gauge",
  "Check usage and reset times",
  "Check remaining usage and reset times across your T3 Code accounts.",
  "Open Limits. Which accounts have 10% or less left?",
  "Studio has 7% left for this session. Its session window resets at 4:30 PM.",
);
add(
  "keyring",
  "Keyring",
  "Agent Tools",
  "key-round",
  "Verify who owns a token",
  "Find a saved access token and verify which GitHub or npm account owns it.",
  "Open Keyring. Which account owns the release token?",
  "GitHub verified the release token belongs to @example-build. Its saved label says @example-team.",
);
add(
  "half-send",
  "Half Send",
  "Workflow",
  "send",
  "Finish work while you’re away",
  "Set the boundaries before you leave. Let your agent finish the approved work.",
  "I’m heading out. Finish the approved CSV export, test it, and keep everything local.",
  "The export is ready locally. I tested commas, quoted names and empty rows, then reopened the CSV to check the totals. I left the changes uncommitted.",
);
add(
  "eyes-of-render",
  "Eyes of Render",
  "Design",
  "eye",
  "Check a UI across devices",
  "Check that a design holds up across screens, devices and themes.",
  "Check the new checkout on mobile and desktop in both themes.",
  "On a 360px screen, the coupon field pushed Apply off the edge. I moved the button below the field on narrow screens and checked both themes again.",
);
add(
  "widget",
  "Widget",
  "Design",
  "layout-grid",
  "Build resizable home screen widgets",
  "Fit the most useful information and actions into each widget size.",
  "My reading widget looks fine at 2×2. Can you fix the other sizes and let me log a page from the home screen?",
  "At 1×1 you get the page count and a tap to log. Wider layouts add the book title. Taller ones show your weekly progress. I checked that logging updates both copies with the app closed.",
);
add(
  "russelore",
  "Russelore",
  "Writing",
  "pen-tool",
  "Write in your own voice",
  "Write posts, captions and website copy in the voice of your own samples.",
  "Use my last two posts as a guide. Write an opener about spending Sunday fixing a tiny icon.",
  "I had one plan for Sunday. Move the icon two pixels to the left. Anyway, it’s Monday.",
);
add(
  "thread-monitor",
  "Thread Monitor",
  "Workflow",
  "radio",
  "Follow up with a worker",
  "Schedule progress checks between a T3 coordinator and a worker.",
  "Preview a check every 20 minutes for the export worker. Stop when the file is ready.",
  "I’ll leave the worker alone while it’s busy. If it finishes a step early, I’ll ask the coordinator what comes next. The schedule is still off. Should I activate it?",
);
add(
  "review-cycle",
  "Review Cycle",
  "Workflow",
  "git-pull-request",
  "Run a code and design review",
  "Coordinate an implementer and independent code and visual reviewers.",
  "Run one review cycle on the settings page. Fix anything blocking keyboard use.",
  "The visual reviewer found an invisible focus ring. The code reviewer found a tab stop behind the dialog. Both fixes passed a keyboard walkthrough. One round complete.",
);
add(
  "proof-of-polish",
  "Proof of Polish",
  "Design",
  "scan-eye",
  "Compare before and after",
  "Compare before and after screenshots at the same size and state.",
  "Show me what changed in the filter panel at 390px.",
  "Before, the last filter sat under the sticky footer. After, the panel scrolls far enough to show every option. I captured both views with the same filters selected.",
);
add(
  "rdp-commit",
  "RDP Commit",
  "Writing",
  "git-commit-horizontal",
  "Name a commit",
  "Turn a staged diff into a short commit message that fits the repo.",
  "Name this commit. Retrying checkout used to send a second receipt.",
  "send one receipt per order",
);
add(
  "readme-rdp",
  "README RDP",
  "Writing",
  "book-open",
  "Write a concise README",
  "Write a short README with the backstory and a working first command.",
  "Give my image sorter a two-line README. It groups screenshots by month and runs with npm start.",
  "Sort your screenshots into monthly folders.\nRun npm start, then choose your screenshots folder.",
);
add(
  "tagged-release",
  "Tagged Release",
  "Workflow",
  "tag",
  "Prepare a release",
  "Prepare a tagged release and verify its artifacts before publishing.",
  "Check whether v1.4.0 is ready. Don’t publish anything yet.",
  "The version matches the tag and the build passes. The Linux archive is missing its license. I’d add it and rebuild before publishing.",
);
add(
  "mobile-development-rdp",
  "Mobile Development RDP",
  "Development",
  "smartphone",
  "Build and test Android apps",
  "Build Android APKs and check the result on an emulator or device.",
  "Build the debug APK and test the settings link on the emulator.",
  "The APK installed. The link opened Settings on a cold start, but a second tap launched a duplicate screen. I reproduced it twice.",
);
add(
  "skeuomorphism-ui",
  "Skeuomorphism UI",
  "Design",
  "sliders-horizontal",
  "Create tactile React controls",
  "Build tactile React controls with Gavin’s Skeuomorphism UI components.",
  "Make the mixer controls feel like the knobs on a desk amplifier.",
  "I used a recessed dial with a raised edge and a position marker. Arrow keys change the volume one step at a time, and the value stays visible.",
);
add(
  "gemini-call",
  "Gemini Call",
  "Design",
  "sparkles",
  "Get a second opinion on a UI",
  "Get a visual review from Gemini, apply the fixes and check the result.",
  "Run one Gemini review of the pricing screen using the configured model.",
  "Gemini flagged the annual price as hard to compare. I put the monthly equivalent beside it and checked the revised layout on both screen sizes.",
);
add(
  "clean-up",
  "Clean Up",
  "Workflow",
  "brush",
  "Reclaim disk space",
  "Find removable caches and build files while protecting active projects.",
  "What can I safely clear? Only show me a preview.",
  "I found 2.4 GB in regenerable build caches. I excluded the running project and left every file in place.",
);
add(
  "unslop",
  "Unslop",
  "Writing",
  "scissors",
  "Cut filler from a draft",
  "Cut filler and formulaic wording from an agent’s replies.",
  "Simplify this. “Leverage our powerful search capabilities to effortlessly locate your files.”",
  "Search for your files.",
  "pstack",
);
add(
  "sharpen",
  "Sharpen",
  "Writing",
  "pencil",
  "Make a task precise",
  "Turn a vague task into a precise request with a clear finish line.",
  "Sharpen this task. Make the activity page faster.",
  "Measure the time until the first ten events appear. Improve that time on the same dataset and report both timings. Keep the layout unchanged.",
  "pstack",
);
add(
  "in-your-own-words",
  "In Your Own Words",
  "Workflow",
  "message-square",
  "Check for misunderstandings",
  "Check that your agent understood the request before it starts.",
  "I want a preview before a bulk rename. Tell me what you think I mean.",
  "You want to see each old name next to its proposed replacement. No file changes until you confirm the list.",
  "pstack",
);
add(
  "why",
  "Why",
  "Development",
  "history",
  "Trace a decision",
  "Trace a project decision back to its commit or discussion.",
  "Why do we still wait 300ms before saving a draft?",
  "The original change grouped rapid edits to avoid sending a request on every keystroke. I found no record explaining the exact 300ms delay.",
  "pstack",
);
add(
  "correct",
  "Correct",
  "Development",
  "wrench",
  "Stop a recurring mistake",
  "Turn a recurring agent mistake into a rule the repo can enforce.",
  "We keep committing generated files. Prevent that mistake.",
  "I added an ignore rule for new output and a check that fails if generated files enter the index. A staged fixture triggered the check.",
  "pstack",
);
add(
  "tdd",
  "TDD",
  "Testing",
  "flask-conical",
  "Start with a failing test",
  "Reproduce a bug with a failing test before changing the code.",
  "A cart with no items still charges shipping. Fix it with TDD.",
  "The new test expected zero and got $5. I updated the shipping rule, then ran the empty cart and regular order tests. Both pass.",
  "pstack",
);
add(
  "principle-fix-root-causes",
  "Fix Root Causes",
  "Testing",
  "bug",
  "Find where a bug starts",
  "Track the bug to the first place the data goes wrong.",
  "The invoice total is a cent off. Where does the error start?",
  "The PDF matches the API. The API rounds each discount before adding them. That’s the first point the total differs from the billing rule.",
  "pstack",
);
add(
  "principle-prove-it-works",
  "Prove It Works",
  "Testing",
  "shield-check",
  "Verify the actual result",
  "Verify the user-visible outcome before marking a task done.",
  "Did the export actually work? Check the downloaded file.",
  "I opened the download and compared it with the selected rows. All 24 IDs match, including the two rows with commas in their names.",
  "pstack",
);
add(
  "principle-test-behavior-not-implementation",
  "Test Behavior",
  "Testing",
  "check-check",
  "Test the user experience",
  "Test what a user can observe without tying the test to internal code.",
  "This test breaks every time I rename the save helper. Can we fix that?",
  "The test now edits a profile, saves, reloads and checks the displayed name. The test passes after renaming the helper. Removing the save makes it fail.",
  "pstack",
);
add(
  "principle-make-operations-idempotent",
  "Idempotent Operations",
  "Development",
  "git-pull-request",
  "Make retries safe",
  "Make retries safe when the same operation runs more than once.",
  "What happens if the same payment event arrives twice?",
  "Both requests return success. The first records the payment and the second finds the existing event ID. I checked that the ledger contains one entry.",
  "pstack",
);
add(
  "grilling",
  "Grilling",
  "Workflow",
  "flame",
  "Plan through questions",
  "Work through the important decisions in short rounds of questions.",
  "I want to add shared playlists. Grill me before we build.",
  "Should everyone with the link be able to edit? I’d start with read-only links and invite editors individually so a forwarded link can’t change the playlist.",
  "mattpocock",
);
add(
  "to-spec",
  "To Spec",
  "Workflow",
  "book-open",
  "Write a spec from a conversation",
  "Turn the decisions in a conversation into a buildable spec.",
  "Write up the playlist sharing rules we just agreed on.",
  "Anyone with a link can listen. Only invited editors can add tracks. Revoking a link ends access immediately. Offline sharing stays out of this release.",
  "mattpocock",
);
add(
  "to-tickets",
  "To Tickets",
  "Workflow",
  "tickets",
  "Break a spec into tickets",
  "Split an approved spec into pieces of work with explicit dependencies.",
  "Break playlist sharing into tickets. What can we start today?",
  "Start with read-only sharing and link revocation. The editor invite flow depends on the access checks in the first ticket.",
  "mattpocock",
);
add(
  "diagnosing-bugs",
  "Diagnosing Bugs",
  "Testing",
  "bug",
  "Reproduce a bug",
  "Reproduce a failure, isolate its cause and verify the fix.",
  "Search sometimes shows the previous query. Can you reproduce it?",
  "Yes. When the first response arrives last, it replaces the newer results. I reversed the response order in a test and confirmed the fix keeps the latest query.",
  "mattpocock",
);
add(
  "design-taste-frontend",
  "Design Taste Frontend",
  "Design",
  "palette",
  "Choose a visual direction",
  "Give a website a visual direction and check how it renders at real sizes.",
  "Design a homepage for a small ceramics studio with weekend workshops.",
  "I put the pottery photographs first, with the next workshop date beside the booking button. On mobile, visitors can see the date before scrolling.",
  "leonxlnx",
);
add(
  "frontend-design",
  "Frontend Design",
  "Design",
  "panels-top-left",
  "Design a focused interface",
  "Design distinctive interfaces around the task people need to do.",
  "Design an inbox for a support team that triages with the keyboard.",
  "I kept the queue visible beside the selected message. J and K move through tickets, and the next conversation opens when you resolve one.",
  "anthropic",
);
