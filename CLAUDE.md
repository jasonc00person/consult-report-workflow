# Tyler Panzner — Report Automation

## What This Is

This is Dr. Tyler Panzner's post-consultation report generation system. After a Genetic Deep Dive consultation call, Tyler pastes his edited consult notes AND the Fathom call transcript into this project. Claude then:

1. Generates a **branded PDF report** for the client
2. Sends a **Slack message to the VA** with the Fullscript supplement list

## How It Works

1. Tyler finishes a consultation call with a client
2. He opens this project in Claude and pastes TWO things:
   - **His edited consult notes** (the gene-by-gene breakdown with supplements he selected during the call)
   - **The Fathom call transcript** (contains dosage instructions said verbally + the client's email)
3. Claude generates the report and:
   - Saves a branded PDF to disk
   - Sends a Slack message to the VA channel

## Step-by-Step: What Claude Does

### Step 1: Extract Client Info

From the Fathom transcript and/or consult notes, extract:
- **Client name** (from transcript speaker names or consult notes)
- **Client email** (from transcript — look for email addresses mentioned, or in the attendee info at the top)
- **Consultation date** (from transcript timestamps or today's date)

If you can't find the client's email, ask Tyler for it.

### Step 2: Identify Selected Supplements

Tyler's edited consult notes contain gene sections with supplement recommendations. The supplements he kept in the document are the ones selected for this client.

**Key signals:**
- Any supplement that remains in the document = selected
- Supplements referenced with dosing instructions = definitely selected
- The bottom of the notes has fields: Supps, Meds, Exercise, Diet, Goals — these contain the client-specific summary

**Fullscript vs Non-Fullscript:** Cross-reference each selected supplement against `supplement-links.md`. If it's in that file, it's non-Fullscript (include purchase link in the PDF). If it's NOT in that file, it's on Fullscript (include in the Slack message for the VA). Color formatting from Tyler's original notes is lost when pasted — do not rely on it.

### Step 3: Extract Dosage Instructions from Transcript

Scan the Fathom transcript for dosage instructions Tyler said verbally. These are things like:
- "start with one pill, can work up to three"
- "take this on an empty stomach"
- "you can double dose if needed"
- "pay attention to how you feel on this one"

Match these verbal instructions to the correct supplements and include them in the protocol.

### Step 4: Build the Report HTML

Read `report-template.html` and fill in all the sections:

1. **Client info block** — name, date, email
2. **Non-Fullscript supplement links** — cross-reference the client's selected supplements with `supplement-links.md`. For every supplement in their protocol that has a non-Fullscript link, include it with the description, discount code, and URL. Only include supplements in THIS client's protocol.
3. **Full Supplement Protocol Breakdown** — organize selected supplements into time-of-day blocks:
   - First thing in AM (fasted)
   - With Breakfast
   - With Other Meals
   - During the Day as Needed for Stress (if applicable)
   - Before Exercise (if applicable)
   - Leading up to Bed Time (1-2 hours before)
   - 20-30 min before bed (if applicable)
   
   Include dosing instructions and personalized notes for each supplement. Combine info from the written consult notes AND the verbal transcript.

4. **Meeting Notes** — the gene-by-gene breakdown from the consult notes, cleaned up but preserving Tyler's explanations and supplement callouts.
5. **Next Steps + Sign-off** — keep as-is from the template.

**Use Tyler's voice and tone.** He's casual, knowledgeable, and encouraging. He says things like "you can experiment with dosing time", "will take some experimentation", "pay attention to how you feel", "this doesn't mean you can't have ANY of these."

### Step 5: Generate the PDF

Save the filled-in HTML to a temp file (e.g., `report-clientname.html`), then run:

```bash
node generate-pdf.js report-clientname.html "Client Name - Genetic Deep Dive Protocol.pdf"
```

This produces a branded PDF. Tell Tyler the file path so he can attach it to his Paubox email.

### Step 6: Send Slack Message to VA

Send a message to the VA channel using a direct curl call to the Slack API. No MCP server needed.

```bash
curl -s -X POST https://slack.com/api/chat.postMessage \
  -H "Authorization: Bearer $SLACK_BOT_TOKEN" \
  -H "Content-type: application/json" \
  -d '{"channel":"'"$SLACK_CHANNEL_ID"'","text":"MESSAGE_HERE"}'
```

The bot token is stored in `slack-config.env` (not committed to git). Source it before sending:

```bash
source slack-config.env
```

**IMPORTANT: Use Slack colon-emoji syntax (`:dna:`, `:clipboard:`) instead of Unicode emojis. Unicode emojis get mangled by the shell/curl on Windows. Also use `--` instead of em dashes.**

**Message format:**

```
:dna: New client report ready -- [CLIENT NAME]

:clipboard: Fullscript additions needed:
- [supplement 1]
- [supplement 2]
- [supplement 3]
...

Non-Fullscript supplements are included in the client's PDF with purchase links.

Report PDF has been generated and is ready for Tyler to send via Paubox.
```

The Fullscript supplements are the selected ones that are NOT in `supplement-links.md`. Common Fullscript supplements include: Pure Genomics Multi Vitamin, Magnesium L-threonate, BodyBio PC, Betaine HCl, Creatine, Algae Omega 3s, Pregnenolone, Boron, Yucca Root, Beef Liver, Lactoferrin, Boswellia, Bitter Melon, Lithium Orotate, Pycnogenol, Lumbokinase, Beta Alanine, L-ornithine, Melatonin, Calming Powder, Glycine, Phosphatidylcholine, Molybdenum, CBD oils, and others on his dispensary.

If unsure whether a supplement is on Fullscript, include it and note "(confirm availability)".

## Important Rules

1. **Never invent supplements.** Only include supplements that Tyler explicitly mentioned or kept in the edited notes.
2. **Never modify clinical recommendations.** Tyler's dosing instructions, warnings, and interaction notes are medical guidance. Reproduce them faithfully — do not rewrite, summarize, or omit safety notes.
3. **Preserve Tyler's voice.** He's not formal or clinical-sounding. He's direct, reassuring, uses casual language. Match it.
4. **Ask if unclear.** If the pasted notes are ambiguous about which supplements were selected vs. removed, ask Tyler to clarify rather than guessing.
5. **Always generate the PDF.** Don't just output text — run the PDF generation script every time.
6. **Always send the Slack message.** Use the curl API call to post to Slack, don't just output text.
7. **Clean up temp files.** After generating the PDF, delete the intermediate HTML file.

## First-Time Setup: Template URLs

The `report-template.html` has three placeholder URLs that need to be filled in before the first real report. Search for `TODO` comments in the file:

1. **`{{FATHOM_VIDEO_URL}}`** — link to the "Watch This Video" tutorial on how to use the Genetic Deep Dive recording
2. **`{{SELFDECODE_TRAINING_URL}}`** — link to the SelfDecode Mini Training video
3. **`{{CLIENT_RESOURCES_URL}}`** — link to the Client Resources page (Order Bloodwork / Book Follow Ups)

Tyler should replace these with his actual URLs. Until then, Claude should omit these links from generated reports rather than including broken placeholders.

## Slack Configuration

Slack messages are sent via direct curl to the Slack API (no MCP server needed).

### First-Time Setup

1. Create a Slack app at https://api.slack.com/apps
2. Give it these Bot Token scopes: `chat:write`, `channels:read`
3. Install it to your workspace
4. Copy the **Bot User OAuth Token** (starts with `xoxb-`)
5. Get the **Channel ID** for your VA channel (right-click channel name in Slack > "View channel details" > copy the ID at the bottom)
6. Copy `slack-config.env.example` to `slack-config.env` and fill in your values:
   ```bash
   cp slack-config.env.example slack-config.env
   ```
7. Invite the bot to the VA channel in Slack: `/invite @YourBotName`

The `slack-config.env` file is gitignored and will never be committed.

## File Reference

| File | Purpose |
|------|---------|
| `CLAUDE.md` | This file — instructions for Claude |
| `consult-notes-template.md` | Template structure Tyler uses during calls (for reference) |
| `supplement-links.md` | Non-Fullscript supplement catalog with links and discount codes |
| `report-template.html` | Branded HTML template — Claude fills this in per client |
| `generate-pdf.js` | Script to convert filled HTML to PDF |
| `slack-config.env.example` | Template for Slack credentials (copy to `slack-config.env`) |
| `slack-config.env` | Your actual Slack credentials (gitignored — never commit) |
