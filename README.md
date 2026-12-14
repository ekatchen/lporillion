# One in an LPOrillion

A deep-sea study game for Ivey HBA's **Leading People and Organizations (LPO)** course, inspired by the daily trivia game [Krillion](https://krillion.io). Players name answers about LPO models and concepts against the clock. Right answers count, and rare right answers take you deeper.

**Play it:** https://ekatchen.github.io/lporillion/

## Modes

- **Rarity dive:** 7 timed prompts. The rarer your valid answer, the more points it scores, on Krillion's scale from Plankton (10) to **One in a Karen** (100). Every point is 10 m of depth, and the ocean darkens as you dive.
- **Which model?** prompts: a workplace situation where you name the best-fit LPO model and the element that applies (for example, `Star: rewards`). The best-fit model scores 60, a defensible second lens 30, and a sharp element adds up to 40.
- **Rapid fire:** 60 seconds per prompt to name as many valid answers as you can. Core answers score more, naming every core answer earns a coverage bonus, and misses cost escalating points (-5, -10, -15).
- **Party:** make a 4-letter room code and dive the same prompts live with your section, then compare answers.

## How scoring learns

Each answer starts with a rarity estimate from the course materials. As more people play, its score blends toward how often players actually give it, so the rarity ratings come from real play over time.

## Feedback loop

Players can rate each prompt, flag an answer they think should count, and suggest new questions. Everything collected shows at `#feedback` on the live page and is used to improve the prompt pack.

## Built with

- Plain HTML, CSS and JavaScript, hosted on GitHub Pages
- [Supabase](https://supabase.com) (Postgres with row-level security and realtime) for the leaderboard, rarity counts, party rooms and feedback
- Fuzzy answer matching (edit distance and aliases) with a “Did you mean…?” check for near-misses

## Files

- `index.html`: page layout and styles
- `game.js`: game logic, scoring, party mode and database calls
- `prompts.js`: the prompt pack (model-part prompts and Which-model scenarios)

Prompts use the wording from the LPO class slides, with extra weight on the Star Alignment Model. They're a study aid, not an official answer key.

Built by Estela Katchen.
