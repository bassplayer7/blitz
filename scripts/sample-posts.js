// Stand-in posts for local work and tests. They are never published.
export default[
{title:'Everything a post can use',date:'2026-09-15',body:`This sample is here to show the whole toolbox in one place. Text can be **bold**, *italic*, ==highlighted==, \`code\` or [a link](https://example.com), and an icon :idea: can sit in a sentence.

## A subheading

- A plain list
- For things in no special order

- [x] A checklist
- [x] For things to confirm

1. Numbered steps
2. For things that happen in order

> A quote gets room to breathe.
> -- With a name under it, if it needs one

::: number 8
A big number, for when one figure is the point. This site's MCP server has eight tools.
:::

::: tip A tip
Something useful to take away.
:::

::: warning A warning
Something that could go wrong.
:::

::: prompt
Words you can copy and give to an AI.
:::

\`\`\`
create_post(title, body)
\`\`\`

---

![The site's icon](/icons/icon-300.png "A picture with a caption.")

::: more Something to open
Extra detail for people who want it, without making the post longer for everyone else.
:::`},
{title:'Tell it why',date:'2026-10-20',body:`Most instructions we give an AI are a list of what to do. The reason gets left out, and I think ==the reason is the most useful part==.

::: compare
Without the reason
Summarize this in under 100 words.
---
With the reason
Summarize this for someone reading on their phone between meetings. They need to decide whether to join the next call.
:::

The first one gets you 100 words, and they may be the wrong ones. The second one will usually lead with the decision, and the length takes care of itself.

This works for people, too. If I tell someone the rule *and* the reason, they can handle the situation that the rule didn't cover.

::: tip Add this to the end
"Before you start, tell me what you're assuming."
:::`},
{title:'Who signs it?',date:'2026-12-10',body:`When a person makes a bad call, you know whose office to walk into. When AI makes one, most companies start looking for a vendor to blame.

I think that problem was there before AI. ==If you can't name who owns a decision, you were never managing it.==`},
{title:'Faster is a small ambition',date:'2026-12-18',body:`Most leaders I hear from want AI to make the work faster. I want to know why we do the work.

If a report takes ten seconds to write and still nobody reads it, what did we improve?`},
{title:'The memo test',date:'2026-12-22',body:`A strategy memo that sounds like yours now takes AI about a minute. That should worry you, and AI isn't the reason.

==If a machine can guess your strategy from the outside, so can your competitors.== I think the parts worth protecting are the ones you would find hard to write down. When did you last try?`},
];
