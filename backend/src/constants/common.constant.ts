import type { Note } from "../generated/prisma/client.js";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const DEFAULT_NOTES: Partial<Note>[] = [
  // ─── PINNED (2) ─────────────────────────────────────────

  {
    title: "Welcome to Noted 👋",
    content: `# Welcome to Noted 👋

Your space for ideas, lists, and everything you don't want to forget.

## Here's what you can do

1. **Write freely** with plain text notes
2. Build **checklists** and tick things off
3. Format with *italic*, **bold**, headings, and quotes
4. Add **colors** to keep things organized
5. **Pin** the notes you need most

> Capture it now, sort it out later.`,
    image:
      "https://images.pexels.com/photos/210661/pexels-photo-210661.jpeg?auto=compress&cs=tinysrgb&w=800",
    color: "BLUE",
    type: "RICHTEXT",
    isPinned: true,
    isArchived: false,
    isTrashed: false,
  },

  {
    title: "Getting Started",
    content: `- [x] Sign in to Noted
- [ ] Create your first note
- [ ] Pin an important note to the top
- [ ] Change a note's color
- [ ] Archive a note you don't need right now
- [ ] Move a note to trash and restore it`,
    color: "YELLOW",
    type: "CHECKLIST",
    isPinned: true,
    isArchived: false,
    isTrashed: false,
  },

  // ─── ACTIVE (3) ─────────────────────────────────────────

  {
    title: "Random Thoughts",
    content: `Some days the best idea shows up while making tea or walking to the store. That's exactly what notes are for.

Write it down before it disappears. Even a half-finished sentence is easier to build on later than a forgotten thought.

Reminder to self: done is better than perfect, and small steps still count.`,
    color: "PURPLE",
    type: "TEXT",
    isPinned: false,
    isArchived: false,
    isTrashed: false,
  },

  {
    title: "Grocery List 🛒",
    content: `- [ ] Milk
- [ ] Whole wheat bread
- [ ] Eggs
- [ ] Fresh coriander
- [ ] Tomatoes & onions
- [ ] Chicken
- [ ] Bananas
- [ ] Coffee beans`,
    image:
      "https://images.unsplash.com/photo-1418669112725-fb499fb61127?w=800&q=80&auto=format&fit=crop",
    color: "GREEN",
    type: "CHECKLIST",
    isPinned: false,
    isArchived: false,
    isTrashed: false,
  },

  {
    title: "Weekend Getaway Plan 🏔️",
    content: `## Weekend Getaway Plan

A short escape from the routine, with room to breathe.

**Check the weather** before leaving and *pack light*.

### To sort out

1. Pick the destination
2. Check the route and travel time
3. Book a place to stay
4. Plan two or three activities
5. Leave some time unplanned

> The best trips always leave a little room for surprises.

Find the route on [Google Maps](https://maps.google.com/).`,
    image:
      "https://images.pexels.com/photos/1844332/pexels-photo-1844332.jpeg?auto=compress&cs=tinysrgb&w=800",
    color: "WHITE",
    type: "RICHTEXT",
    isPinned: false,
    isArchived: false,
    isTrashed: false,
  },

  // ─── ARCHIVED (3) ───────────────────────────────────────

  {
    title: "Project Kickoff Notes",
    content: `Kickoff meeting recap.

The team agreed on the main goals, a rough timeline, and who owns which part. Design starts first, followed by development, with a review at the end of each week.

Open questions were parked for the next meeting. Archived for reference now that the project is underway.`,
    color: "PURPLE",
    type: "TEXT",
    isPinned: false,
    isArchived: true,
    isTrashed: false,
  },

  {
    title: "Reading List 📚",
    content: `## Reading List

Books I want to get to when time allows.

1. *Atomic Habits* by James Clear
2. *Deep Work* by Cal Newport
3. *The Pragmatic Programmer*
4. *Sapiens* by Yuval Noah Harari

> A reader lives a thousand lives before he dies.

Track progress and find more on [Goodreads](https://www.goodreads.com/).`,
    image:
      "https://images.pexels.com/photos/2553427/pexels-photo-2553427.jpeg?auto=compress&cs=tinysrgb&w=800",
    color: "BLUE",
    type: "RICHTEXT",
    isPinned: false,
    isArchived: true,
    isTrashed: false,
  },

  {
    title: "Packing List (Last Trip)",
    content: `- [x] Phone charger
- [x] Power bank
- [x] Comfortable shoes
- [x] Light jacket
- [x] Toiletries
- [ ] Portable speaker`,
    image:
      "https://images.pexels.com/photos/164679/pexels-photo-164679.jpeg?auto=compress&cs=tinysrgb&w=800",
    color: "YELLOW",
    type: "CHECKLIST",
    isPinned: false,
    isArchived: true,
    isTrashed: false,
  },

  // ─── TRASH (3) ──────────────────────────────────────────

  {
    title: "Draft Message",
    content: `Hey, just checking in about the plan for Saturday. Let me know what time works and I'll sort out the rest.

(Sent already. Safe to delete.)`,
    color: "WHITE",
    type: "TEXT",
    isPinned: false,
    isArchived: false,
    isTrashed: true,
  },

  {
    title: "Old Errands",
    content: `- [x] Pay electricity bill
- [x] Pick up parcel
- [x] Renew library card
- [x] Call the plumber`,
    color: "GREEN",
    type: "CHECKLIST",
    isPinned: false,
    isArchived: false,
    isTrashed: true,
  },

  {
    title: "Pasta Recipe Attempt 🍝",
    content: `## Creamy Garlic Pasta

Quick weeknight dinner idea. **Keep it simple** and *don't overcook the pasta*.

### Steps

1. Boil the pasta until al dente
2. Sauté garlic in butter
3. Add cream and a pinch of black pepper
4. Toss everything together and top with cheese

> Good food doesn't need to be complicated.

Inspiration from [Serious Eats](https://www.seriouseats.com/).`,
    image:
      "https://images.unsplash.com/photo-1748012199657-3f34292cdf70?w=800&q=80&auto=format&fit=crop",
    color: "PURPLE",
    type: "RICHTEXT",
    isPinned: false,
    isArchived: false,
    isTrashed: true,
  },
];
