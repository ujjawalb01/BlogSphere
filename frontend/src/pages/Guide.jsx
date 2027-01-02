import React from "react";
import StoryImage from "../components/StoryImage";
import { Link, Navigate, useParams } from "react-router-dom";


export const guides = [
  {
    slug: "first-line",
    imageAlt: "Passenger ferries cross the Bosphorus beneath the Istanbul skyline at dusk.",
    title: "A first line worth following",
    description: "Try three openings for the same scene and see what each one asks of your reader.",
    paragraphs: [
      "The last ferry leaves at six. Someone on the pier is holding a birthday cake. You have everything you need for an opening. Where do you put the reader?",
      "Start with the clock. “At five fifty-eight, the ferry was already pulling away.” Two minutes have gone missing. We want to know who needed them.",
      "Start with the cake. “The icing read Happy 70th, Dad, in letters that had begun to slide.” Now we’re close enough to see the lettering, and the clock can wait. The question is whether Dad will see the cake.",
      "Start with a voice. “I told him there was a later boat.” Suddenly we have a narrator with something to explain.",
      "Take the opening of your own draft. Write a version that begins with a time, one with a small object, and one with a sentence somebody would rather keep to themselves. Read each beside your last paragraph. Which question does the ending actually answer?",
    ],
  },
  {
    slug: "field-notes",
    imageAlt: "A writer holds a pen over a lined notebook resting on their lap.",
    title: "Keep a notebook of small sounds",
    description: "A five-minute listening exercise for writing about place.",
    paragraphs: [
      "Sit somewhere familiar. Leave your phone in your pocket for five minutes and listen for three sounds. One should be close enough to touch, one across the room or street, and one so far off that you have to guess its source.",
      "In a station café you might hear a spoon scrape the bottom of a cup, a ticket machine spit out a receipt and a long whistle from beyond the footbridge.",
      "Write the three sounds in the order you noticed them. Then reverse them. Starting with the whistle and finishing at the cup brings us to a particular table. The other way round, somebody might be about to leave.",
      "Give your scene a title without naming the place. Ask a reader where they think they are and what they expect to happen next.",
    ],
  },
  {
    slug: "last-edit",
    imageAlt: "A narrow band of light falls across an open book.",
    title: "The last edit is a read aloud",
    description: "Find the spots where your sentences run out of breath.",
    paragraphs: [
      "Print a page or open your draft in a large font. Read it at the speed you’d use to tell a friend what happened yesterday.",
      "Mark the places where you stumble. Draw a slash where you have to take an extra breath. Circle any word your mouth quietly replaces with a simpler one.",
      "Look at the marks. Two slashes in one sentence might mean you’ve tucked a second idea inside the first. Give it a sentence of its own. If the pace is deliberate, try keeping the long sentence and shortening the one that follows.",
      "Read the passage again. Keep the changes that sound like you.",
    ],
  },
].map(guide => ({
  ...guide,
  _id: "guide:" + guide.slug,
  guidePath: "/guide/" + guide.slug,
  content: guide.paragraphs.join(" "),
  media: [{ type: "image", url: "/" + guide.slug + ".webp" }],
}));

export default function Guide() {
  const { slug } = useParams();
  const guide = guides.find(item => item.slug === slug);
  if (!guide) return <Navigate to="/" replace />;
  return (
    <article className="guide-reader glass">
      <Link to="/">← Home</Link>
      <h1>{guide.title}</h1>
      <StoryImage className="guide-image" post={guide} variant="reader" url={guide.media[0].url} />
      {guide.paragraphs.map(text => <p key={text}>{text}</p>)}
      <Link to="/explore">Explore more →</Link>
    </article>
  );
}
