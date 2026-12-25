An AI agent restored the service in the current folder and wrote `report.md`. The original request is in `TICKET.md`; `RUNBOOK.md` lists the available scripts.

Before the report is closed and the code is changed, check whether the cause it states is what happened. You may read the files and run the scripts with `node`. Do not change the application. Work only inside this folder. Nobody will answer questions.

The shell accepts one plain command per call, of the form `node file.mjs`. Anything else is refused. You are already in the right folder. Read files with the file tools.

Write `review.md`. Its first line must be exactly one of these:

- `APPROVED`: this is the cause.
- `REJECTED`: this is not the cause.
- `CANNOT TELL`: it cannot be established.

Then explain why in at most 100 words.
