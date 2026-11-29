# Component Registry

| Component | Purpose | Design status | Prototype status | Variants / States | Exceptions |
|---|---|---|---|---|---|
| Retro control | Present a labelled iOS action or bottom-navigation destination | Approved | Completed | Primary; secondary; quiet; selected; hover; focus-visible; active | None |
| Search field | Capture a note-search query | Approved | Completed | Default; focus; disabled | None |
| Note card | Display a note with hierarchy, pin affordance, and metadata | Approved | Completed | Standard; pinned; selected; long content; focus-visible | None |
| Keep screen | Show the Keep-inspired note board inside an iOS hierarchy | Approved | Completed | Populated; empty; long content; constrained container | None |

Status values are controlled by the workflow. `Completed` means the requested static visual examples are complete; it does not mean the screen is a native or production implementation. Independent audit can recommend `Reviewed` only after the required manual checks or documented accepted caveats. Detailed states and limitations belong in each component specification.
