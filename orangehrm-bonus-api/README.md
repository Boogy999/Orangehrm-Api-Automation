# OrangeHRM API – Bonus Task (Rest Assured style + TypeScript)

Bonus task: **Add** and **Delete** a recruitment candidate via the OrangeHRM web API (axios + chai).

- **Site:** https://opensource-demo.orangehrmlive.com/
- **Step 1:** Add candidate via REST API (recruitment/candidates).
- **Step 2:** Delete the added record via REST API.

Logs: `[API] [tag] message` (edit `src/utils/logger.ts` to change).

---

## Setup

- **Node.js** 18+
- **Credentials:** Admin / admin123 (in `src/config/env.ts`)

```bash
cd C:\Users\ahmed\orangehrm-bonus-api
npm install
npm test
```

---

## Manual cookie (skip automated login)

1. Open https://opensource-demo.orangehrmlive.com/ and log in (Admin / admin123).
2. DevTools (F12) → **Application** → **Cookies** (or **Network** → any request → copy the `Cookie` header).
3. Run tests with that cookie:

**PowerShell:**
```powershell
$env:ORANGEHRM_COOKIE="PHPSESSID=...; orangehrm=..."
npm test
```

**Cmd:**
```cmd
set ORANGEHRM_COOKIE=PHPSESSID=...; orangehrm=...
npm test
```

---

## Project layout

| Path | Purpose |
|------|--------|
| `src/config/env.ts` | Base URL and credentials |
| `src/api/client.ts` | REST client: login, add, get list, delete |
| `src/data/candidates.json` | Add-candidate payload |
| `src/tests/recruitment.spec.ts` | Mocha specs |
| `src/utils/logger.ts` | Logging |

---

## Tech stack

TypeScript, axios, Mocha, Chai.
