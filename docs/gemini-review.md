# An independent review of Human Atlas

Copy the first block into Gemini. For a coding session, give Gemini access to a checkout of [this fork](https://github.com/anaba5is/Human-Atlas) and include the optional paragraph below if you want it to make changes.

## Review prompt

```text
Give Human Atlas an independent, candid review. What would you change if you
were going to rely on it for your own anatomy education?

Live app: https://anaba5is.github.io/Human-Atlas/
Source: https://github.com/anaba5is/Human-Atlas

I have a science background and study independently on a laptop. I want a
coherent foundation in gross anatomy at the level expected early in U.S.
medical school. I want to build a mental map, trace pathways, explain how
structure affects function, and use that knowledge in an unfamiliar case.
I prefer concise written teaching, meaningful 3D exploration, and questions
that reward reasoning. I want to remember the anatomy weeks later.

If you can, try the site as a new learner before reading the documentation.
Pick a topic and follow it from first explanation through practice, a wrong
answer, feedback, and a second attempt from another angle. Explore beyond
that example wherever your judgment takes you. Challenge the premise,
scope, sequence, and design. What could I misunderstand even with a perfect
score? Where does moving anatomy in 3D help or get in the way? I prefer
to start with the male model. What do I gain or miss when I switch models?
What would you keep, simplify, remove, or build differently?

Compare the teaching with published U.S. medical school objectives. Check
specific anatomical claims, model limitations, and answer keys against
credible references. Cite what you actually consulted. Inspect the code
and tests for issues a learner might not notice, including anything that
could make future lessons unreliable. Distinguish what you observed from
what you inferred, and say what you could not test.

Lead with the most important finding. Rank changes by their likely effect
on learning and the effort involved. Give enough evidence to reproduce the
important issues. Show one concrete improvement using an existing part of
the atlas and propose a short task I could try a week later to see whether
it worked. Tell me what I may have failed to ask.

Unless I explicitly request implementation, deliver the review only.
```

## Optional implementation request

Append this to the prompt or send it after reading the review.

```text
Go ahead and implement the improvement you think will help me learn the
most. Read GEMINI.md, explain your choice briefly, and
work on a separate local branch. Add appropriate regression checks, run the
project checks and production build, and try the changed workflow on a
laptop-sized screen if available. Report what changed, how I can try it,
and what still needs review. Leave the work local unless I ask you to push
or publish it. If you lack write access, give me a patch or a file-level plan.
```

[Project handoff](../GEMINI.md) · [Course map](course-map.md) · [Anatomy sources and adaptations](../public/ATTRIBUTION.md)
