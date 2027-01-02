/* Made-up posts for working on the site without the backend. Only used by `npm run dev`, and only with
   VITE_DUMMY_POSTS=true in .env.development.local; feed.js leaves all of this out of a build. */
import reel from "./reel.mp4";
import reelStill from "./reel.png";
import video from "./video.mp4";
import blonde from "../../assets/frames/blonde.png";
import kendrick from "../../assets/frames/kendrick.png";
import starboy from "../../assets/frames/starboy.png";

const PAGE = 8;
const image = (src) => ({ type: "image", src, still: src });
const clip = (src, still) => ({ type: "video", src, still });

const BODY = `This is a dummy blog, here to show what the reading page looks like.

## A heading

Some **bold** text, some *italic* text, some \`inline code\` and [a link](https://example.com).

- First thing
- Second thing
- Third thing

> A quote, to see how it stands apart from the rest.

\`\`\`js
const dinner = ["rice", "dal"].join(" + ");
console.log(dinner);
\`\`\`

![](/projects/looplearn.png)

| Dish | Time |
| --- | --- |
| Pasta | 20 min |
| Curry | 45 min |

And a last paragraph to finish on.`;

// Newest first; `hours` is how long ago it was posted.
const POSTS = [
  { hours: 1, kind: "note", caption: "Dummy note: building the posts page for this site. Loaf is supervising." },
  { hours: 5, kind: "reel", caption: "Dummy reel: Loaf, hard at work.", media: [clip(reel, reelStill)] },
  { hours: 20, kind: "blog", title: "A dummy blog about nothing in particular", caption: "A short summary goes here, to see how it sits under the title.", media: [image("/projects/looplearn.png")], body: BODY, minutes: 3 },
  { hours: 30, kind: "carousel", caption: "Dummy carousel: three covers on the wall.", media: [blonde, kendrick, starboy].map(image) },
  { hours: 52, kind: "video", caption: "Dummy video: a quick walk through the projects.", media: [clip(video, "/projects/vibexx.png")] },
  { hours: 75, kind: "photo", caption: "Dummy photo with a link in it: https://example.com", media: [image("/projects/finlyt/today.png")] },
  { hours: 100, kind: "note", caption: "Dummy note: learning to cook something other than noodles." },
  { hours: 150, kind: "blog", title: "Dummy blog without a cover", caption: "Not every blog has a picture.", body: BODY, minutes: 2 },
  { hours: 240, kind: "note", done: true, caption: "Dummy note that is done, so it says COOKED and is off the stove." },
  { hours: 400, kind: "photo", caption: "An older dummy photo.", media: [image(starboy)] },
  { hours: 700, kind: "carousel", caption: "An older dummy carousel.", media: ["reachr", "passkey", "stratix"].map((name) => image(`/projects/${name}.png`)) },
  { hours: 1100, kind: "photo", caption: "The oldest dummy post.", media: [image("/projects/gamelobby.png")] },
].map(({ hours, ...post }, i, all) => ({
  // starts with 0 so that real posts always count as newer than these
  id: `0-dummy-${String(all.length - i).padStart(2, "0")}`,
  created_at: new Date(Date.now() - hours * 3600000).toISOString(),
  media: [],
  ...post,
}));

const withoutBody = (post) => ({ ...post, body: undefined });

/* Answers like the backend does: "" or "?kind=…&before=…" for a page of posts, "/<id>" for one post. */
export function dummyPosts(path) {
  if (path.startsWith("/")) {
    const post = POSTS.find((p) => p.id === decodeURIComponent(path.slice(1)));
    if (!post) throw Object.assign(new Error("Posts: 404"), { missing: true });
    return post;
  }
  const query = new URLSearchParams(path);
  const kinds = (query.get("kind") ?? "").split(",").filter(Boolean);
  const before = query.get("before");
  const found = POSTS.filter((p) => (!kinds.length || kinds.includes(p.kind)) && (!before || p.id < before));
  const posts = found.slice(0, PAGE).map(withoutBody);
  return {
    posts,
    next: found.length > PAGE ? posts.at(-1).id : null,
    stove: POSTS.filter((p) => p.kind === "note" && !p.done),
    kinds: [...new Set(POSTS.map((p) => p.kind))],
  };
}
