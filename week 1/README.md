# Week 1 · AI Engineering Assignments

Six JavaScript backend exercises share one local Express server. Each has its own entry file in [src/assignments](src/assignments/).

## Setup

Use Node.js 22 or later. From the repository root, run the following in PowerShell.

```powershell
Set-Location 'week 1'
npm ci
Copy-Item .env.example .env
```

If a local `.env` already exists, skip the copy. Set `GEMINI_API_KEY`, `GEMINI_MODEL` (an enabled Gemini model that supports function calling), and `TAVILY_API_KEY` in `.env` or in your shell environment. The career and shopping agents use Tavily for web research. The default local port is 3000.

```powershell
npm start
```

## Endpoints

Send JSON with `Content-Type: application/json`. A successful request returns HTTP 200 with a single non-empty `response` string. Invalid fields or malformed JSON return 400. Upstream errors or empty model answers return 502.

| Assignment | POST path | Request fields |
| --- | --- | --- |
| Customer support | `/support/reply` | `customerName`, `complaint`, `tone` (professional, friendly, or apologetic) |
| Interview feedback | `/interview/evaluate` | `topic`, `difficulty`, `question`, `candidateAnswer` |
| Career research | `/career/analyze` | `targetRole`, `currentSkills` (array of strings, possibly empty), `experienceLevel`, `location` |
| University helpdesk | `/helpdesk/chat` | `prompt` |
| Expense assistant | `/expenses/chat` | `prompt` |
| Shopping advisor | `/shopping/chat` | `prompt` |

All fields besides `currentSkills` require non-blank strings. The university, expense and store data are fictional. The support endpoint uses the native Gemini SDK. Interview feedback uses a direct LangChain model call. The other endpoints use LangChain agents with Tavily, custom tools, or both.

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:3000/helpdesk/chat -ContentType 'application/json' -Body '{"prompt":"When do exams begin and when are fees due?"}'
```

## Verification and submission evidence

```powershell
npm test
npm run test:live 2>&1 | Tee-Object -FilePath week1-tools.local.log
```

The offline suite uses an injected AI test double to verify the HTTP contract and tests the custom calculations directly. The live suite sends 38 requests across the six endpoints using the configured providers. It prints request outcomes and tool messages in the terminal and writes `evidence/response-report.html`. Run one endpoint with `npm run test:live -- /shopping/chat`. Each run replaces the HTML report.

Open the report and review the responses against the assignment acceptance criteria. The script checks status, text and selected phrases. Review context, scoring, cited sources and recommendations manually. Capture screenshots showing at least five requests and responses per assignment and save the relevant terminal tool log. Review submission evidence for secrets and personal data before committing it.

The credentials are excluded from Git. The HTML report and local terminal log are also ignored. The repo can include reviewed screenshots and a reviewed extract of the tool log when the live run is complete.

[Week 1 assignment brief](https://github.com/mrinal1224/L-D_AI-Batch-2028-B/tree/master/assignments/week-1)
