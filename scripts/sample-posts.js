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

::: number 4
A big number, for when one figure is the point. This site's MCP server has four tools.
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
{title:'Start with the boring job',date:'2026-12-03',body:`When people first try AI at work, they often start with the hardest thing on their list. They ask for a strategy, the answer comes back generic, and they decide that AI isn't ready.

I would start at the other end. Pick a job that is **repetitive**, that you **understand well**, and that you can **check in a minute or two**. For example:

::: prompt
Compare these two lists and tell me what is missing from the second one.
:::

There are two reasons for this:

1. You already know what a right answer looks like, so you will catch the mistakes.
2. You learn how much explaining the AI needs before it does the job your way.

> A lot of what you know about the job was never written down.

::: try Try it today
What is the most boring thing you did this week? I'd start there.
:::`},
{title:'An answer is a draft',date:'2026-12-18',body:`When AI gets something wrong, it sounds exactly as confident as when it gets it right. ==The tone tells you nothing.==

So I think the best habit is to treat every answer as a draft from someone who is quick, well read and *new here*. You would read their work before sending it to a client. Do the same thing with this.`},
{title:'How this site gets its posts',date:'2026-12-22',body:`I don't log in to anything to write on this site. There is no admin page and no editor. I talk to Claude, we work out what the post should say, and ==Claude publishes it==.

It does that through an [MCP server](https://modelcontextprotocol.io), which is a standard way to give an AI tools that it can call. This site only has four:

::: tiles
- :plus: Create a post
- :pen: Change a post
- :list: List the posts
- :down: Take a post down
:::

I like how little there is to maintain. I already have a place to type, and that place also asks me *what I meant* when a paragraph doesn't make sense.

::: warning Be careful with access
Anything that can call these tools can post as me. The server needs a key, and the key can't be sitting in the code.
:::`},
];
