// Everything on the page that is a fact or a number lives here. Edit this file to update it.

// Net revenue per day in case 1 of AI Detective (simulated store)
const REVENUE = [["2026-03-19", 37814], ["2026-03-20", 54393], ["2026-03-21", 49702], ["2026-03-22", 65906], ["2026-03-23", 53810], ["2026-03-24", 44212], ["2026-03-25", 61071], ["2026-03-26", 41625], ["2026-03-27", 46725], ["2026-03-28", 35838], ["2026-03-29", 67872], ["2026-03-30", 57469], ["2026-03-31", 45071], ["2026-04-01", 62091], ["2026-04-02", 29621], ["2026-04-03", 81537], ["2026-04-04", 50496], ["2026-04-05", 84942], ["2026-04-06", 29189], ["2026-04-07", 35484], ["2026-04-08", 43258], ["2026-04-09", 55312], ["2026-04-10", 33946], ["2026-04-11", 41932], ["2026-04-12", 91420], ["2026-04-13", 71424], ["2026-04-14", 73910], ["2026-04-15", 43792], ["2026-04-16", 35452], ["2026-04-17", 30128], ["2026-04-18", 46618], ["2026-04-19", 36439], ["2026-04-20", 46459], ["2026-04-21", 22057], ["2026-04-22", 18592], ["2026-04-23", 34177], ["2026-04-24", 24657], ["2026-04-25", 39072], ["2026-04-26", 29137], ["2026-04-27", 28666], ["2026-04-28", 27441], ["2026-04-29", 36243], ["2026-04-30", 39773], ["2026-05-01", 27047], ["2026-05-02", 46173], ["2026-05-03", 51298], ["2026-05-04", 21116], ["2026-05-05", 18398], ["2026-05-06", 24719], ["2026-05-07", 29945], ["2026-05-08", 47407], ["2026-05-09", 30891], ["2026-05-10", 30150], ["2026-05-11", 29962], ["2026-05-12", 18821], ["2026-05-13", 29967]];
const CHANGE_DAY = "2026-04-16";

// The four causes my agents tested, with the numbers their queries returned
const SUSPECTS = [
  {
    name: "A rival cut its prices",
    looked: "The average gap between our price and the price at BazaarNow, a competitor.",
    columns: ["", "Before", "After"],
    rows: [["Electronics", "₹15.63", "₹21.51"], ["Grocery", "₹3.46", "₹4.03"]],
    wrong: "The gap grew by only about ₹6. That can’t take a whole category to zero sales.",
  },
  {
    name: "An app update broke checkout",
    looked: "Android releases around the middle of April.",
    columns: ["Released", "Version", "Notes"],
    rows: [["15 Apr 2026", "Android 6.2.0", "New home screen and performance improvements"]],
    wrong: "The update is real and the timing fits, which makes it tempting. But nothing showed Android customers in Odisha doing worse than others.",
  },
  {
    name: "Electronics ran out of stock",
    looked: "How often each category had zero stock in the Bhubaneswar warehouse, which serves Odisha.",
    columns: ["", "Before", "After"],
    rows: [["Electronics", "0%", "100%"], ["Grocery", "0%", "0%"], ["Fashion", "0%", "0%"]],
    right: "Electronics sales in Odisha went from ₹6,17,900 to zero while Grocery stayed flat. My agents gave the same answer, using nine model calls.",
  },
  {
    name: "A sale or holiday ended",
    looked: "Sales and holidays that finished around 15 April.",
    columns: ["Event", "Ended"],
    rows: [["None found", ""]],
    wrong: "No sale or holiday ended then, so there was nothing to lose.",
  },
];

// Right answers before and after fine-tuning
const TUNING = [
  { name: "Questions written by hand", before: 7, after: 16, total: 18 },
  { name: "Question types it trained on", before: 12, after: 50, total: 50 },
  { name: "Question types it had never seen", before: 8, after: 24, total: 64 },
];

const REPO = "https://github.com/bineet12345/ai-detective";
const PROOF = {
  college: { title: "B.Tech in Information Technology", text: "IIIT Bhubaneswar, 2024 to 2028. CGPA 8.0 out of 10.", link: ["See my LinkedIn", "https://www.linkedin.com/in/bineet-lenka-1b5267382"] },
  hana: { title: "Research Intern, Hana AI", text: "Since September 2026. I evaluate hallucination in medical voice agents and compare ways to reduce it at the speech recognition stage.", link: ["See my LinkedIn", "https://www.linkedin.com/in/bineet-lenka-1b5267382"] },
  agents: { title: "The agent team, in code", text: "A planner, parallel investigators, a skeptic and a reporter, connected with LangGraph. The skeptic can send work back for more proof.", link: ["Read team.py", REPO + "/blob/main/backend/app/agent/team.py"] },
  tuned: { title: "7 right answers became 16, out of 18", text: "That is on questions written by hand, not generated. Training took 51 minutes on a free GPU and changed 1.2% of the weights. Results on harder questions are further down this page.", link: ["See the training code", REPO + "/tree/main/backend/finetune"] },
  cited: { title: "No evidence, no claim", text: "The reporter must list the queries behind each claim. Code deletes claims that cite nothing and flags numbers that don’t appear in the cited results.", link: ["Read evidence.py", REPO + "/blob/main/backend/app/agent/evidence.py"] },
  tests: { title: "Tested on every push", text: "GitHub Actions runs the backend tests against a real PostgreSQL, builds the web page and builds the Docker images.", link: ["See the runs", REPO + "/actions"] },
  leetcode: { title: "LeetCode rating above 1700", text: "The current rating and solved problems are on my profile.", link: ["Open my profile", "https://leetcode.com/u/Bineetlenka"] },
};

// The cards you can throw. "tone" picks a colour in style.css
const CARDS = [
  { t: "Hana AI", s: "Research intern, since September 2026", tone: "warm", p: "Evaluating hallucination in medical voice agents and comparing mitigation strategies at the speech recognition stage." },
  { t: "AI Detective", s: "Agents that must prove their answers", tone: "ice", p: "A LangGraph team that finds out why sales dropped, with a SQL query behind every claim.", a: ["Read the code", "https://github.com/bineet12345/ai-detective"] },
  { t: "TripMate AI", s: "Four agents, one travel plan", tone: "blue", p: "A LangGraph workflow for flights, hotels, itinerary and the final plan, behind a FastAPI backend with PostgreSQL.", a: ["Read the code", "https://github.com/bineet12345/Tripmate-AI1"] },
  { t: "VideoAgent", s: "Ask a recording anything", tone: "white", p: "Summaries, decisions, action items and questions answered from the transcript, in English or Hinglish. Built with LangChain, Mistral, Whisper, Sarvam AI, Chroma and Streamlit.", a: ["Read the code", "https://github.com/bineet12345/video-summarizer"] },
  { t: "Agents Course", s: "Hugging Face certificate", tone: "blue", p: "Fundamentals of Agents certificate from the Hugging Face Agents Course, October 2026." },
  { t: "Deloitte job simulation", s: "Forage certificate", tone: "ice", p: "Deloitte Australia Technology Job Simulation, completed October 2026. Converted telemetry data in Python and wrote a software development proposal." },
  { t: "LeetCode 1700+", s: "Data structures and algorithms", tone: "warm", p: "Practising data structures and algorithms, with a rating above 1700.", a: ["See the profile", "https://leetcode.com/u/Bineetlenka"] },
];
