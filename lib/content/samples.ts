import type { Edition, Price, Source, Story, Tool, Topic } from "./types";

// Sample content for design work. Every company, product, number and source
// here is made up. Samples are always marked and never indexable.

function src(outlet: string, title: string, path: string): Source {
  return { outlet, title, url: `https://example.com/${path}` };
}

type Draft = Omit<Story, "isSample" | "noindex" | "reviewedBy" | "updatedAt" | "corrections"> & {
  updatedAt?: string;
  corrections?: Story["corrections"];
};

function sample(d: Draft): Story {
  return {
    ...d,
    isSample: true,
    noindex: true,
    reviewedBy: null,
    updatedAt: d.updatedAt ?? d.publishedAt,
    corrections: d.corrections ?? [],
  };
}

export const sampleStories: Story[] = [
  sample({
    slug: "example-labs-atlas-4-reads-spreadsheets-s01",
    image: { src: "/photos/s01.jpg", alt: "A hand writes in a notebook beside printed charts and a laptop", credit: "Pexels" },
    category: "models-tools",
    headline: "Example Labs ships Atlas 4, which reads whole spreadsheets",
    shortVersion: "Atlas 4 can open a full workbook and answer questions about it, on every paid plan.",
    whatChanged:
      "Example Labs released Atlas 4 on December 21. The model now accepts spreadsheet files up to 50 MB and can work across every tab at once. The older model read one tab and often lost track of totals.\n\nThe company says Atlas 4 made 40 percent fewer arithmetic mistakes in its own tests. Those tests have not been repeated by anyone outside the company. Paid plans get the new model today at the same price. The free plan stays on Atlas 3.",
    doesItMatter:
      "Yes, if you keep your numbers in spreadsheets and already pay for Atlas. You can ask plain questions such as which customers paid late last quarter and get an answer with the rows it used.\n\nYou can skip this if your reporting lives inside accounting software. That software already answers these questions.",
    whatToDo:
      "Upload one real workbook and ask three questions you already know the answers to. If it gets all three right, try it on next month's report.",
    sources: [
      src("Example Labs blog", "Introducing Atlas 4", "example-labs/atlas-4"),
      src("The Sample Ledger", "Atlas 4 handles big workbooks, with caveats", "sample-ledger/atlas-4-review"),
    ],
    publishedAt: "2026-12-22T14:10:00Z",
    topics: ["example-labs", "spreadsheets"],
  }),
  sample({
    slug: "harbor-assistant-adds-voice-notes-s02",
    image: { src: "/photos/s02.jpg", alt: "A person works on a laptop at a white desk, seen from above", credit: "Pexels" },
    category: "models-tools",
    headline: "Harbor adds voice notes that turn into task lists",
    shortVersion: "Northgate's Harbor app now turns a spoken note into a dated to-do list.",
    whatChanged:
      "Northgate AI updated its Harbor assistant on December 19. You can record up to ten minutes of speech and Harbor returns a written summary and a list of tasks with due dates. It works on phones and in the browser.\n\nRecordings are deleted after 30 days unless you save them. Northgate says the audio is not used to train its models on business plans. Personal plans have that setting on by default, and it can be switched off.",
    doesItMatter:
      "It helps people who think out loud after a client call or a site visit. The task list saves the step most people skip, which is writing things down.\n\nIf you already use a meeting recorder that makes action items, this adds little.",
    whatToDo:
      "After your next client call, record a two minute recap and check the tasks it produces against your own notes.",
    sources: [
      src("Northgate AI", "Voice notes arrive in Harbor", "northgate/voice-notes"),
      src("Northgate AI help center", "How Harbor stores recordings", "northgate/help/recordings"),
    ],
    publishedAt: "2026-12-20T16:30:00Z",
    topics: ["northgate-ai"],
  }),
  sample({
    slug: "samplesoft-adds-draft-button-to-mail-s03",
    image: { src: "/photos/s03.jpg", alt: "A person at a round table uses a phone and a laptop", credit: "Pexels" },
    category: "models-tools",
    headline: "Samplesoft puts a draft button in its mail app for all plans",
    shortVersion: "Every Samplesoft Mail plan now has a button that drafts a reply from the thread.",
    whatChanged:
      "Samplesoft switched on reply drafting for all Mail customers on December 18. It was limited to the top plan before. The button reads the thread and writes a reply you can edit before sending. Nothing is sent without a click.\n\nAdmins can turn the feature off for a whole company in settings. Samplesoft says drafts are written by a model from Example Labs, under a contract that bars training on customer mail.",
    doesItMatter:
      "If your team uses Samplesoft Mail, you now have this at no extra cost. Drafts are good for routine replies such as scheduling and order status. They are weak on anything that needs judgment or a firm no.\n\nTeams on other mail services are not affected.",
    whatToDo:
      "Tell staff the rule you want: drafts are fine for routine replies, and a person reads every word before sending.",
    sources: [
      src("Samplesoft", "Reply drafting is now on every plan", "samplesoft/mail-drafting"),
      src("The Sample Ledger", "What Samplesoft's draft button gets wrong", "sample-ledger/samplesoft-drafts"),
    ],
    publishedAt: "2026-12-18T15:00:00Z",
    topics: ["example-labs"],
  }),
  sample({
    slug: "dental-group-agent-books-appointments-s04",
    image: { src: "/photos/s04.jpg", alt: "Colleagues shake hands across a meeting table", credit: "Pexels" },
    category: "agents",
    headline: "A dental group let an AI agent book visits. No-shows fell",
    shortVersion: "A twelve-office dental group reports fewer missed visits after an agent took over booking texts.",
    whatChanged:
      "Mapleton Dental, a made-up group with twelve offices, shared six months of results on December 22. An AI agent now answers booking texts, offers open times and sends reminders. Staff handle anything about pain, billing disputes or children under twelve.\n\nThe group says missed visits fell from 11 percent to 7 percent, and front desk staff spend about nine fewer hours a week on the phone. The numbers come from the group and its vendor. No outside party checked them.",
    doesItMatter:
      "This is a useful pattern for any business that books appointments. The gain came from fast replies and reminders. It did not come from the agent being clever.\n\nThe handoff rules matter more than the tool. The group wrote down what the agent must never handle before it went live.",
    whatToDo:
      "List the five questions your front desk answers most. Mark which ones a person must always handle. That list is your starting point with any vendor.",
    sources: [
      src("Mapleton Dental", "Six months with an AI front desk", "mapleton/ai-front-desk"),
      src("Practice Sample Weekly", "Do booking agents cut no-shows?", "practice-weekly/booking-agents"),
    ],
    publishedAt: "2026-12-22T12:40:00Z",
    topics: ["booking-agents"],
  }),
  sample({
    slug: "atlas-agents-can-now-use-your-browser-s05",
    image: { src: "/photos/s05.jpg", alt: "Hands type on a laptop in front of two monitors", credit: "Pexels" },
    category: "agents",
    headline: "Atlas agents can now click through websites for you",
    shortVersion: "Example Labs added a mode that lets Atlas fill in web forms while you watch.",
    whatChanged:
      "Example Labs released browser control for Atlas on December 20, for business plans only. You give it a task, such as renewing a permit, and it opens the site, fills in the fields and stops before any payment or final submit.\n\nIt asks for approval at each stop. The company warns that pages can contain hidden text written to trick the agent, and it recommends using the mode only on sites you trust.",
    doesItMatter:
      "It can save real time on repetitive forms, such as supplier portals and renewals. It is slow, and it still gets stuck on unusual pages.\n\nDo not use it on banking or payroll sites yet. The warning about hidden text is a serious one.",
    whatToDo:
      "Pick one low-risk weekly form and try it there. Keep approvals switched on.",
    sources: [
      src("Example Labs blog", "Atlas can now use a browser", "example-labs/browser-control"),
      src("Example Labs safety notes", "Risks of browser agents", "example-labs/safety/browser"),
    ],
    publishedAt: "2026-12-21T13:20:00Z",
    topics: ["example-labs", "booking-agents"],
  }),
  sample({
    slug: "follow-up-agent-doubles-quote-replies-s06",
    image: { src: "/photos/s06.jpg", alt: "A team works on laptops and tablets around a wooden table, seen from above", credit: "Pexels" },
    category: "agents",
    headline: "A follow-up agent doubled replies to stale quotes, one firm says",
    shortVersion: "A roofing firm says an agent that nudges old quotes got twice as many answers as staff did.",
    whatChanged:
      "Ridgeline Roofing, a fictional firm with 30 staff, described its setup on December 17. An agent reads the quote, waits five days, then sends a short text that mentions the job by name. If the customer answers, a person takes over.\n\nThe firm says reply rates on quotes older than a week went from 9 percent to 19 percent over three months. It sent about 400 messages in that time. The firm built the agent with Northgate's Harbor tools.",
    doesItMatter:
      "Most small firms lose work because nobody follows up. This is a simple, cheap use of an agent with a clear handoff.\n\nIt only works if your quotes are stored somewhere the agent can read. If they live in email attachments, fix that first.",
    whatToDo:
      "Count how many quotes you sent last month that got no answer. If it is more than ten, a follow-up routine is worth setting up, with or without AI.",
    sources: [
      src("Ridgeline Roofing", "How we follow up on every quote", "ridgeline/follow-up"),
      src("Northgate AI", "Customer story: Ridgeline", "northgate/customers/ridgeline"),
    ],
    publishedAt: "2026-12-18T18:05:00Z",
    topics: ["northgate-ai", "booking-agents"],
  }),
  sample({
    slug: "example-labs-cuts-atlas-api-price-s07",
    image: { src: "/photos/s07.jpg", alt: "A person counts dollar bills", credit: "Pexels" },
    category: "costs",
    headline: "Example Labs cuts Atlas usage prices by a third",
    shortVersion: "Atlas 4 costs $2 per million input tokens from January 1, down from $3.",
    whatChanged:
      "Example Labs announced new usage prices on December 22. From January 1, Atlas 4 costs $2 per million input tokens and $10 per million output tokens. The old prices were $3 and $15. Monthly app plans do not change.\n\nThe smaller Atlas Mini model stays at $0.25 and $1.25. Example Labs says the cut comes from cheaper computing and applies to every customer without a new contract.",
    doesItMatter:
      "It matters if you pay by usage, which usually means you built something on the API or a vendor did it for you. Your bill for the same work drops by about a third.\n\nIf you only pay a flat monthly fee for the app, nothing changes for you.",
    whatToDo:
      "If a vendor bills you for AI usage, ask whether your rate drops in January.",
    sources: [
      src("Example Labs pricing", "Usage pricing from January 1", "example-labs/pricing"),
      src("The Sample Ledger", "Atlas price cut puts pressure on rivals", "sample-ledger/atlas-price-cut"),
    ],
    publishedAt: "2026-12-22T15:45:00Z",
    topics: ["example-labs", "pricing"],
  }),
  sample({
    slug: "harbor-team-plan-rises-to-30-dollars-s08",
    image: { src: "/photos/s08.jpg", alt: "A person checks a phone next to a laptop and printed charts", credit: "Pexels" },
    category: "costs",
    headline: "Harbor's team plan rises to $30 a seat in February",
    shortVersion: "Northgate is raising its team plan from $25 to $30 per person each month.",
    whatChanged:
      "Northgate AI emailed customers on December 19. The Harbor team plan goes from $25 to $30 per seat per month on February 1. Annual customers keep their current price until renewal. The plan gains shared projects and a larger file limit.\n\nThe personal plan stays at $20. Northgate last raised prices 14 months ago.",
    doesItMatter:
      "For a team of ten, that is $600 more a year. It is worth checking who still uses their seat. Most teams have a few that sit idle.\n\nSolo users on the personal plan are not affected.",
    whatToDo:
      "Open your Harbor admin page and remove seats that have not been used in 30 days before February 1.",
    sources: [
      src("Northgate AI", "Changes to Harbor team pricing", "northgate/pricing-update"),
    ],
    publishedAt: "2026-12-19T17:15:00Z",
    topics: ["northgate-ai", "pricing"],
  }),
  sample({
    slug: "when-usage-billing-beats-a-flat-plan-s09",
    image: { src: "/photos/s09.jpg", alt: "A hand points a pen at printed bar charts", credit: "Pexels" },
    category: "costs",
    headline: "When paying by usage beats a flat AI plan",
    shortVersion: "Light users often overpay on flat plans. A quick count shows which side you are on.",
    whatChanged:
      "With prices moving at both Example Labs and Northgate this month, the gap between flat plans and usage billing has shifted. A flat seat costs $20 to $30 a month. At the new Atlas rates, that money buys about four million words of reading and one million words of writing through the API.\n\nFew office workers come close to that. Usage billing needs a separate app to talk to the model, and several good ones cost under $10 a month.",
    doesItMatter:
      "If your team uses AI a few times a week, usage billing can cut the cost by half or more. Heavy daily users are better off on a flat plan, which also includes features such as voice and file tools.\n\nThe saving is small for one person and real for twenty.",
    whatToDo:
      "Ask each person how many times they used the assistant last week. Under ten each means a usage setup is worth pricing.",
    sources: [
      src("Example Labs pricing", "Usage pricing from January 1", "example-labs/pricing"),
      src("Northgate AI", "Changes to Harbor team pricing", "northgate/pricing-update"),
    ],
    publishedAt: "2026-12-20T14:00:00Z",
    topics: ["pricing"],
  }),
  sample({
    slug: "samplesoft-changes-default-data-setting-s10",
    image: { src: "/photos/s10.jpg", alt: "Lines of code projected across a woman's face", credit: "Pexels" },
    category: "privacy-risk",
    headline: "Samplesoft will use personal files for training unless you opt out",
    shortVersion: "Personal Samplesoft accounts are opted in to model training from January 15.",
    whatChanged:
      "Samplesoft updated its privacy terms on December 21. From January 15, documents and mail in personal accounts may be used to train its AI features unless the owner switches the setting off. Business accounts are excluded and stay opted out.\n\nThe switch is under Settings, Privacy, AI improvement. Samplesoft says it removes names and contact details before use. It has not said how that is checked.",
    doesItMatter:
      "It matters if you or your staff keep work files in a personal Samplesoft account, which is common in very small firms. Client documents could be included.\n\nIf everything sits in a business account, you are covered by the existing terms.",
    whatToDo:
      "Check which account type holds your client files. If it is personal, turn the setting off today.",
    sources: [
      src("Samplesoft", "Updates to our privacy terms", "samplesoft/privacy-update"),
      src("The Sample Ledger", "Samplesoft's new default draws criticism", "sample-ledger/samplesoft-default"),
    ],
    publishedAt: "2026-12-22T11:30:00Z",
    updatedAt: "2026-12-22T19:00:00Z",
    corrections: [
      {
        note: "An earlier version gave the start date as January 1. It is January 15.",
        reason: "Date misread from the source.",
        correctedAt: "2026-12-22T19:00:00Z",
      },
    ],
    topics: ["data-settings"],
  }),
  sample({
    slug: "fake-invoice-emails-copy-real-vendors-s11",
    image: { src: "/photos/s11.jpg", alt: "A dark monitor filled with rows of system text", credit: "Pexels" },
    category: "privacy-risk",
    headline: "Fake invoice emails now copy your real vendors' wording",
    shortVersion: "Scammers are using AI to match the tone and layout of invoices from suppliers you know.",
    whatChanged:
      "A security firm in this sample, Lantern Watch, reported on December 20 that invoice fraud emails rose 60 percent since summer among its 2,000 customers. The messages copy a real supplier's layout and writing style, then ask for payment to a new bank account.\n\nLantern Watch says the giveaway is no longer bad spelling. It is the changed bank details and a push to pay quickly.",
    doesItMatter:
      "Any business that pays invoices by transfer is a target. Small firms are hit hardest because one person often approves and pays.\n\nThe fix costs nothing. It is a phone call.",
    whatToDo:
      "Set one rule this week: any change to a supplier's bank details is confirmed by phone, using a number you already had.",
    sources: [
      src("Lantern Watch", "Invoice fraud report, winter edition", "lantern-watch/invoice-fraud"),
    ],
    publishedAt: "2026-12-21T10:15:00Z",
    topics: ["scams"],
  }),
  sample({
    slug: "state-bill-would-require-ai-labels-s12",
    image: { src: "/photos/s12.jpg", alt: "A man studies a chess board across from a robot arm", credit: "Pexels" },
    category: "privacy-risk",
    headline: "A state bill would require labels on AI customer service",
    shortVersion: "A proposed law would make businesses tell customers when they are talking to an AI.",
    whatChanged:
      "Lawmakers in the made-up state of Franklin introduced a bill on December 17. It would require a clear notice at the start of any chat or call handled by AI, and a way to reach a person. Fines would start at $500 per complaint.\n\nThe bill has had one hearing. If passed, it would take effect twelve months later. Similar bills failed in two earlier sessions.",
    doesItMatter:
      "Not yet for most readers. It is a bill, and it has failed before. It does show where rules are heading, and telling customers they are talking to an AI is good practice already.\n\nIf you run a chatbot on your site, the change would be one line of text.",
    whatToDo: "Nothing yet. If you already use a chatbot, add a first line that says it is an AI assistant.",
    sources: [
      src("Franklin Legislature", "Bill 214: automated customer contact", "franklin/bill-214"),
      src("The Sample Ledger", "Third try for an AI label law", "sample-ledger/franklin-bill"),
    ],
    publishedAt: "2026-12-18T13:00:00Z",
    topics: ["data-settings"],
  }),
  sample({
    slug: "demo-search-shows-ai-answers-for-local-s13",
    image: { src: "/photos/s13.jpg", alt: "Two women look at a laptop screen together", credit: "Pexels" },
    category: "search-marketing",
    headline: "Demo Search now shows AI answers above local results",
    shortVersion: "Searches such as plumber near me now start with an AI summary that names three businesses.",
    whatChanged:
      "Demo Search began showing an AI summary on local searches on December 20. The summary names up to three businesses and gives a reason for each, drawn from reviews and the business's own website. The usual map and list sit below it.\n\nDemo Search says the picks are based on review detail, recent activity and how clearly the site states services and hours. It says payment does not affect them.",
    doesItMatter:
      "If customers find you through local search, being one of the three names matters. Early checks in this sample suggest that businesses with detailed recent reviews and plain service pages are picked more often.\n\nThis does not affect businesses that get their work by referral.",
    whatToDo:
      "Search for your main service and your town. If you are not named, read what the three named businesses say on their service pages.",
    sources: [
      src("Demo Search", "AI summaries come to local results", "demo-search/local-summaries"),
      src("Local Sample Report", "Who gets named in AI local answers", "local-report/ai-answers"),
    ],
    publishedAt: "2026-12-21T15:00:00Z",
    topics: ["ai-search"],
  }),
  sample({
    slug: "assistants-send-more-visitors-than-social-s14",
    image: { src: "/photos/s14.jpg", alt: "A team reviews printed charts around a table, seen from above", credit: "Pexels" },
    category: "search-marketing",
    headline: "AI assistants now send more visitors than social for some sites",
    shortVersion: "One study of 500 small business sites found assistants passed social media as a traffic source.",
    whatChanged:
      "A report dated December 16 from the fictional firm Tally Analytics looked at 500 small business websites. Visits arriving from AI assistants made up 6 percent of traffic in November, up from 2 percent a year earlier. Social media sent 5 percent.\n\nSearch engines still sent 48 percent. The firm notes that assistant visitors viewed fewer pages but filled in contact forms at nearly twice the rate.",
    doesItMatter:
      "It is one study from one vendor, so treat the exact numbers with care. The direction matches what other sample reports show.\n\nIt matters most to service businesses whose customers ask detailed questions before they call.",
    whatToDo:
      "Check your analytics for visits from assistant apps. Write one page that answers the question customers most often ask before they call.",
    sources: [
      src("Tally Analytics", "Where small business traffic comes from", "tally/traffic-sources"),
    ],
    publishedAt: "2026-12-17T16:45:00Z",
    topics: ["ai-search"],
  }),
  sample({
    slug: "benchmark-record-changes-nothing-s15",
    image: { src: "/photos/s15.jpg", alt: "A robot hand and a human hand reach toward each other", credit: "Pexels" },
    category: "worth-ignoring",
    headline: "A new benchmark record that changes nothing for your business",
    shortVersion: "Example Labs topped a coding test by two points. Your work will not feel the difference.",
    whatChanged:
      "Example Labs said on December 21 that Atlas 4 scored 81 percent on the SampleBench coding test, two points above the previous leader. The post was widely shared, and several outlets called it a leap.\n\nBenchmark gaps this small often vanish in real use. The test measures tidy programming puzzles. It does not measure reading a messy contract or a customer email.",
    doesItMatter:
      "No. If your current assistant handles your work, a two point gain on a test you will never run changes nothing.\n\nIt matters only to teams that choose models for software projects, and they will run their own tests.",
    whatToDo: "Nothing yet.",
    sources: [
      src("Example Labs blog", "Atlas 4 sets a SampleBench record", "example-labs/samplebench"),
      src("The Sample Ledger", "Why small benchmark gains rarely matter", "sample-ledger/benchmarks"),
    ],
    publishedAt: "2026-12-22T09:30:00Z",
    topics: ["example-labs"],
  }),
  sample({
    slug: "ai-pin-gadget-is-not-for-you-yet-s16",
    image: { src: "/photos/s16.jpg", alt: "A small white robot with large round eyes", credit: "Pexels" },
    category: "worth-ignoring",
    headline: "The $499 AI badge everyone is posting about is not for you yet",
    shortVersion: "A wearable assistant launched to loud praise. It does less than the phone in your pocket.",
    whatChanged:
      "Placeholder Devices launched the Echo Badge on December 18 at $499 plus $15 a month. It clips to a shirt, listens for questions and answers out loud. Early reviews in this sample report four hours of battery life and slow replies in noisy rooms.\n\nIt cannot yet send messages, read a screen or work without a phone nearby.",
    doesItMatter:
      "No. Everything it does, a phone assistant already does faster. The launch got attention because the idea is new. The usefulness is not there.\n\nFirst versions of new device types are for hobbyists.",
    whatToDo: "Nothing yet.",
    sources: [
      src("Placeholder Devices", "Meet the Echo Badge", "placeholder-devices/echo-badge"),
      src("Gadget Sample", "Echo Badge review: early days", "gadget-sample/echo-badge-review"),
    ],
    publishedAt: "2026-12-19T12:00:00Z",
    topics: ["devices"],
  }),
  sample({
    slug: "placeholder-phone-runs-ai-offline-s17",
    image: { src: "/photos/s17.jpg", alt: "A close view of a computer motherboard and its processor socket", credit: "Pexels" },
    category: "tech",
    headline: "Placeholder's new phone runs its assistant with no signal",
    shortVersion: "The P9 phone handles summaries and translation on the device, without sending data out.",
    whatChanged:
      "Placeholder Devices announced the P9 on December 20, priced from $799. Its assistant can summarize notes, translate speech and sort photos with no internet connection. Longer requests still go to the cloud, and the phone shows an icon when that happens.\n\nThe company says on-device requests never leave the phone. The P9 ships January 9.",
    doesItMatter:
      "It is useful if you work where signal is poor, or if you handle client details and want fewer of them leaving your phone.\n\nIf your phone is under two years old and works, this is not a reason to replace it.",
    whatToDo:
      "If you are due an upgrade anyway, put on-device AI on your list of things to compare.",
    sources: [
      src("Placeholder Devices", "Introducing the P9", "placeholder-devices/p9"),
    ],
    publishedAt: "2026-12-20T18:30:00Z",
    topics: ["devices"],
  }),
  sample({
    slug: "samplesoft-ends-support-for-office-2019-s18",
    image: { src: "/photos/s18.jpg", alt: "A desk with two monitors lit in blue light", credit: "Pexels" },
    category: "tech",
    headline: "Samplesoft ends security fixes for Office 2019 in March",
    shortVersion: "Office 2019 stops getting security updates on March 31. It will keep running.",
    whatChanged:
      "Samplesoft confirmed on December 16 that Office 2019 reaches the end of support on March 31. The apps will still open, but they will get no more security fixes. Files will still work with newer versions.\n\nThe company is offering 20 percent off the first year of its subscription for customers who move before the deadline.",
    doesItMatter:
      "Yes, if any computer in your business still runs Office 2019. Unpatched office software is a common way in for attackers, usually through a booby-trapped attachment.\n\nYou are not affected if you already subscribe.",
    whatToDo:
      "Open any Office app, choose Account, and note the version on each computer. Plan the move before March.",
    sources: [
      src("Samplesoft", "Office 2019 end of support", "samplesoft/office-2019-support"),
    ],
    publishedAt: "2026-12-17T11:00:00Z",
    topics: ["devices"],
  }),
  sample({
    slug: "voice-clone-calls-pretend-to-be-family-s19",
    image: { src: "/photos/s19.jpg", alt: "A woman stands in front of projected code", credit: "Pexels" },
    category: "everyday",
    headline: "Scam calls now copy a family member's voice. Set a code word",
    shortVersion: "A few seconds of audio from social media is enough to fake a voice on the phone.",
    whatChanged:
      "Lantern Watch, the security firm in this sample, said on December 21 that reports of voice clone calls tripled this year. The caller sounds like a relative and says they need money at once, often after an accident or an arrest.\n\nThe copied voice comes from public videos. The calls are short and rushed so that you do not have time to think.",
    doesItMatter:
      "Yes, for everyone, and most of all for older relatives. The voice can be convincing. The story is always urgent, and it always involves sending money quickly.\n\nA shared code word defeats it.",
    whatToDo:
      "Agree a family code word tonight. If a caller in trouble cannot say it, hang up and call the person back on their usual number.",
    sources: [
      src("Lantern Watch", "Voice clone scams: what we are seeing", "lantern-watch/voice-clones"),
    ],
    publishedAt: "2026-12-22T10:20:00Z",
    topics: ["scams"],
  }),
  sample({
    slug: "three-phone-settings-worth-changing-s20",
    image: { src: "/photos/s20.jpg", alt: "A man repairs a small device at a lit workbench", credit: "Pexels" },
    category: "everyday",
    headline: "Three phone settings worth changing before the holidays",
    shortVersion: "Ten minutes in settings makes your phone harder to break into and quieter.",
    whatChanged:
      "Both major phone systems in this sample shipped updates in December that moved some privacy settings. Three are worth a look. First, switch on two-factor authentication for your main account. Second, set messages from unknown senders to a separate list. Third, review which apps can use your microphone.\n\nEach takes a few minutes and can be undone.",
    doesItMatter:
      "Yes, for almost everyone. Most account takeovers start with a reused password and no second check. Fewer stray notifications also means fewer chances to tap a scam link.\n\nSkip it if you did all three recently.",
    whatToDo:
      "Do the first one today. Open settings, search for two-factor, and follow the steps.",
    sources: [
      src("Placeholder Devices help", "Privacy settings in the December update", "placeholder-devices/help/privacy"),
      src("Gadget Sample", "Settings to change on a new phone", "gadget-sample/phone-settings"),
    ],
    publishedAt: "2026-12-19T14:30:00Z",
    topics: ["scams", "devices"],
  }),
];

export const sampleTopics: Topic[] = [
  { slug: "example-labs", name: "Example Labs", summary: "A made-up AI company and the maker of the Atlas models. Used here to show how a company page collects every story about it.", noindex: true, isSample: true },
  { slug: "northgate-ai", name: "Northgate AI", summary: "A made-up company behind the Harbor assistant. Stories cover its features and its plan prices.", noindex: true, isSample: true },
  { slug: "pricing", name: "AI pricing", summary: "Plan changes and usage prices across vendors, and how to tell which way of paying suits you.", noindex: true, isSample: true },
  { slug: "booking-agents", name: "Agents for bookings and follow-up", summary: "How businesses use AI agents for appointments, reminders and quote follow-up, and where a person still steps in.", noindex: true, isSample: true },
  { slug: "scams", name: "Scams and fraud", summary: "The tricks in use right now and the simple habits that stop them.", noindex: true, isSample: true },
  { slug: "ai-search", name: "AI in search", summary: "How AI answers change the way customers find a local business.", noindex: true, isSample: true },
  { slug: "data-settings", name: "Data settings and rules", summary: "Default settings, privacy terms and proposed laws that affect what happens to your data.", noindex: true, isSample: true },
  { slug: "devices", name: "Phones and devices", summary: "New hardware, software deadlines and what is worth buying or skipping.", noindex: true, isSample: true },
  { slug: "spreadsheets", name: "Spreadsheets", summary: "AI features for people who run their business from a workbook.", noindex: true, isSample: true },
];

export const sampleEditions: Edition[] = [
  {
    date: "2026-12-22",
    title: "Prices drop, a privacy default flips, and a scam to warn family about",
    intro: "Five stories for Tuesday. One saves money, one needs a setting changed today, and one you can skip.",
    storySlugs: [
      "example-labs-cuts-atlas-api-price-s07",
      "samplesoft-changes-default-data-setting-s10",
      "example-labs-atlas-4-reads-spreadsheets-s01",
      "voice-clone-calls-pretend-to-be-family-s19",
      "benchmark-record-changes-nothing-s15",
    ],
    isSample: true,
  },
  {
    date: "2026-12-21",
    title: "Agents that click for you, AI in local search, and fake invoices",
    intro: "Five stories for Monday, with one rule worth setting before you pay another invoice.",
    storySlugs: [
      "atlas-agents-can-now-use-your-browser-s05",
      "demo-search-shows-ai-answers-for-local-s13",
      "fake-invoice-emails-copy-real-vendors-s11",
      "placeholder-phone-runs-ai-offline-s17",
      "when-usage-billing-beats-a-flat-plan-s09",
    ],
    isSample: true,
  },
];

export const sampleTools: Tool[] = [
  { slug: "atlas", name: "Atlas", whatItDoes: "General AI assistant for writing, analysis and spreadsheets.", whoItSuits: "Teams that work in documents and numbers all day.", priceNote: "Free plan. Paid from $20 a month.", url: "https://example.com/example-labs/atlas", lastCheckedAt: "2026-12-22", isSample: true },
  { slug: "harbor", name: "Harbor", whatItDoes: "Assistant with voice notes, shared projects and simple agents.", whoItSuits: "Small teams that want follow-up and reminders handled.", priceNote: "Personal $20. Team $25 a seat, rising to $30 in February.", url: "https://example.com/northgate/harbor", lastCheckedAt: "2026-12-22", isSample: true },
  { slug: "samplesoft-mail", name: "Samplesoft Mail", whatItDoes: "Business email with built-in reply drafting.", whoItSuits: "Offices already on the Samplesoft suite.", priceNote: "Included in every suite plan.", url: "https://example.com/samplesoft/mail", lastCheckedAt: "2026-12-20", isSample: true },
  { slug: "lantern-watch", name: "Lantern Watch", whatItDoes: "Flags suspicious invoices and sign-in attempts.", whoItSuits: "Firms that pay suppliers by bank transfer.", priceNote: "From $6 a user each month.", url: "https://example.com/lantern-watch", lastCheckedAt: "2026-12-19", isSample: true },
  { slug: "tally-analytics", name: "Tally Analytics", whatItDoes: "Shows where website visitors come from, including AI assistants.", whoItSuits: "Service businesses that track leads from their site.", priceNote: "Free up to 10,000 visits a month.", url: "https://example.com/tally", lastCheckedAt: "2026-12-18", isSample: true },
  { slug: "demo-search-profile", name: "Demo Search business profile", whatItDoes: "The listing that feeds local results and AI summaries.", whoItSuits: "Any business with a physical location or service area.", priceNote: "Free.", url: "https://example.com/demo-search/business", lastCheckedAt: "2026-12-21", isSample: true },
];

const pricing = "https://example.com/example-labs/pricing";
const harborPricing = "https://example.com/northgate/pricing-update";

export const samplePrices: Price[] = [
  { vendor: "Example Labs", plan: "Atlas 4 input", unit: "per million tokens", amountUsd: 2, sourceUrl: pricing, effectiveFrom: "2027-01-01", effectiveTo: null, lastCheckedAt: "2026-12-22", isSample: true },
  { vendor: "Example Labs", plan: "Atlas 4 input", unit: "per million tokens", amountUsd: 3, sourceUrl: pricing, effectiveFrom: "2026-06-01", effectiveTo: "2026-12-31", lastCheckedAt: "2026-12-22", isSample: true },
  { vendor: "Example Labs", plan: "Atlas 4 output", unit: "per million tokens", amountUsd: 10, sourceUrl: pricing, effectiveFrom: "2027-01-01", effectiveTo: null, lastCheckedAt: "2026-12-22", isSample: true },
  { vendor: "Example Labs", plan: "Atlas 4 output", unit: "per million tokens", amountUsd: 15, sourceUrl: pricing, effectiveFrom: "2026-06-01", effectiveTo: "2026-12-31", lastCheckedAt: "2026-12-22", isSample: true },
  { vendor: "Example Labs", plan: "Atlas Mini input", unit: "per million tokens", amountUsd: 0.25, sourceUrl: pricing, effectiveFrom: "2026-06-01", effectiveTo: null, lastCheckedAt: "2026-12-22", isSample: true },
  { vendor: "Example Labs", plan: "Atlas app, paid plan", unit: "per month", amountUsd: 20, sourceUrl: pricing, effectiveFrom: "2025-09-01", effectiveTo: null, lastCheckedAt: "2026-12-22", isSample: true },
  { vendor: "Northgate AI", plan: "Harbor team", unit: "per seat per month", amountUsd: 30, sourceUrl: harborPricing, effectiveFrom: "2027-02-01", effectiveTo: null, lastCheckedAt: "2026-12-19", isSample: true },
  { vendor: "Northgate AI", plan: "Harbor team", unit: "per seat per month", amountUsd: 25, sourceUrl: harborPricing, effectiveFrom: "2025-10-01", effectiveTo: "2027-01-31", lastCheckedAt: "2026-12-19", isSample: true },
  { vendor: "Northgate AI", plan: "Harbor personal", unit: "per month", amountUsd: 20, sourceUrl: harborPricing, effectiveFrom: "2025-10-01", effectiveTo: null, lastCheckedAt: "2026-12-19", isSample: true },
];
