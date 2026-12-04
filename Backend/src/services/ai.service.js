const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const { zodToJsonSchema } = require("zod-to-json-schema")
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_GENAI_API_KEY
})


const interviewReportSchema = z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions: z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention and how to answer them"),
    behavioralQuestions: z.array(z.object({
        question: z.string().describe("The behavioral question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer this question, what points to cover, what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention and how to answer them"),
    skillGaps: z.array(z.object({
        skill: z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum([ "low", "medium", "high" ]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),
    preparationPlan: z.array(z.object({
        day: z.number().describe("The day number in the preparation plan, starting from 1"),
        focus: z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks: z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),
    title: z.string().describe("The title of the job for which the interview report is generated"),
})


const MODELS = ["gemini-3-flash-preview", "gemini-2.5-flash"]

async function callGemini(params) {
    let lastError

    for (let attempt = 0; attempt < 3; attempt++) {
        // last attempt uses the backup model
        const model = attempt < 2 ? MODELS[0] : MODELS[1]

        try {
            return await ai.models.generateContent({ ...params, model })
        } catch (err) {
            lastError = err
            const status = Number(err.status || err.code)
            const retryable = [429, 500, 503, 504].includes(status)
            if (!retryable) throw err
            await new Promise(r => setTimeout(r, 2000 * (attempt + 1)))
        }
    }

    throw lastError
}


async function generateInterviewReport({ resume, selfDescription, jobDescription }) {

const prompt = `Generate an interview report for a candidate with the following details:
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}

Keep it short and focused:
- 5 technical questions and 3 behavioral questions
- Each "answer" in 2-3 sentences
- Each "intention" in 1 sentence
- A 7-day preparation plan with at most 3 short tasks per day
- At most 5 skill gaps`


    const response = await callGemini({
    contents: prompt,
    config: {
        responseMimeType: "application/json",
        responseSchema: zodToJsonSchema(interviewReportSchema),
        thinkingConfig: { thinkingLevel: "LOW" },
    }
})

return JSON.parse(response.text)
}

// Makes AI text safe to place inside HTML
function esc(text = "") {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
}

function buildResumeHtml(d) {
    const list = (items = []) =>
        `<ul>${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`

    const skills = (d.skills || []).map(s =>
        `<p class="skill"><b>${esc(s.label)}:</b> ${esc(s.items)}</p>`).join("")

    const experience = (d.experience || []).map(e => `
        <div class="item">
            <div class="row"><b>${esc(e.role)}</b><span>${esc(e.dates)}</span></div>
            <div class="sub">${esc(e.org)}</div>
            ${list(e.bullets)}
        </div>`).join("")

    const projects = (d.projects || []).map(p => `
        <div class="item">
            <div class="row"><b>${esc(p.name)}</b><span>${esc(p.dates)}</span></div>
            <div class="sub">${esc(p.tech)}</div>
            ${list(p.bullets)}
        </div>`).join("")

    const education = (d.education || []).map(e => `
        <div class="item">
            <div class="row"><b>${esc(e.school)}</b><span>${esc(e.location)}</span></div>
            <div class="row"><span>${esc(e.degree)}</span><span>${esc(e.dates)}</span></div>
        </div>`).join("")

    return `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111; }
  #resume { font-size: 10.5pt; line-height: 1.3; }
  h1 { font-size: 2em; text-align: center; letter-spacing: 1px; }
  .contact { text-align: center; font-size: 0.9em; margin: 3px 0 8px; }
  h2 { font-size: 1.05em; text-transform: none; border-bottom: 1px solid #111; margin: 9px 0 4px; padding-bottom: 1px; }
  .row { display: flex; justify-content: space-between; }
  .sub { font-style: italic; font-size: 0.92em; }
  .item { margin-bottom: 4px; }
  ul { margin-left: 16px; }
  li { margin-bottom: 1px; }
  .skill { margin-bottom: 1px; }
</style></head>
<body><div id="resume">
  <h1>${esc(d.name)}</h1>
  <div class="contact">${(d.contact || []).map(esc).join(" | ")}</div>

  <h2>Professional Summary</h2>
  <p>${esc(d.summary)}</p>

  <h2>Technical Skills</h2>
  ${skills}

  ${experience ? `<h2>Internships</h2>${experience}` : ""}

  <h2>Projects</h2>
  ${projects}

  ${(d.certifications || []).length ? `<h2>Certifications &amp; Achievements</h2>${list(d.certifications)}` : ""}

  <h2>Education</h2>
  ${education}
</div></body></html>`
}

async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch({
        headless: true,
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--disable-gpu",
        ],
    })

    try {
        const page = await browser.newPage()

        // Same width as the PDF content area (A4 minus side margins)
        await page.setViewport({ width: 688, height: 1000 })
        await page.emulateMediaType("print")
        await page.setContent(htmlContent, { waitUntil: "domcontentloaded" })

        // Shrink the font first, then compute a scale if it still doesn't fit
        const scale = await page.evaluate(() => {
            const root = document.getElementById("resume")
            const maxHeight = 1000 // safe usable height in px
            let size = 10.5
            while (root.scrollHeight > maxHeight && size > 8) {
                size -= 0.25
                root.style.fontSize = size + "pt"
            }
            return Math.min(1, maxHeight / root.scrollHeight)
        })

        return await page.pdf({
            format: "A4",
            printBackground: true,
            pageRanges: "1",
            scale: Math.max(scale, 0.6),
            margin: { top: "12mm", bottom: "12mm", left: "14mm", right: "14mm" }
        })
    } finally {
        await browser.close()
    }
}
async function generateResumePdf({ resume, selfDescription, jobDescription }) {

    const resumeSchema = z.object({
        name: z.string(),
        contact: z.array(z.string()).describe("Phone, email, portfolio, LinkedIn, GitHub"),
        summary: z.string().describe("2-3 lines, tailored to the job"),
        skills: z.array(z.object({
            label: z.string().describe("e.g. Frontend, Backend, Databases"),
            items: z.string().describe("Comma separated skills")
        })),
        experience: z.array(z.object({
            role: z.string(),
            org: z.string(),
            dates: z.string(),
            bullets: z.array(z.string())
        })).describe("Internships or jobs"),
        projects: z.array(z.object({
            name: z.string(),
            tech: z.string().describe("Tech stack used"),
            dates: z.string(),
            bullets: z.array(z.string())
        })),
        certifications: z.array(z.string()),
        education: z.array(z.object({
            school: z.string(),
            location: z.string(),
            degree: z.string().describe("Degree name with CGPA"),
            dates: z.string()
        }))
    })

    const prompt = `Create a one-page ATS-friendly resume for this candidate, tailored to the job description.

Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}

Rules:
- Use only facts from the resume and self description. Never invent skills, companies, numbers or dates.
- Put the skills and projects most relevant to the job first.
- Summary: maximum 3 lines.
- Maximum 2 experience entries with 2 bullets each.
- Maximum 3 projects with 3 bullets each. Each bullet should fit in 1-2 lines and start with a strong action verb.
- Skills: group into 6-8 labelled lines.
- Write like a real person, not like AI. No buzzword stuffing.
- Copy the name, phone, email and links exactly as written in the resume. Never change them.`
    const response = await callGemini({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
    responseMimeType: "application/json",
    responseSchema: zodToJsonSchema(resumeSchema),
    thinkingConfig: { thinkingLevel: "LOW" },
    temperature: 0.2,
}
    })

    const data = JSON.parse(response.text)
    // Use the name exactly as written at the top of the uploaded resume
const firstLine = String(resume).split("\n").map(l => l.trim()).find(Boolean)
if (firstLine && firstLine.length <= 40) data.name = firstLine

    return await generatePdfFromHtml(buildResumeHtml(data))
}

module.exports = { generateInterviewReport, generateResumePdf }