"use client";

import { useState } from "react";
import { ClassArt, type ClassKind } from "./GymArt";

const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
const CLASSES: { kind: ClassKind; name: string; about: string; need: string; levels: [string, string, string] }[] = [
  { kind: "core", name: "Pilates and core", about: "Slow, controlled work for your middle and your posture.", need: "A mat", levels: ["Short sets, knees down.", "Longer holds, fewer breaks.", "Full range with a ball or ring."] },
  { kind: "strength", name: "Strength", about: "Push, pull, squat, hinge, carry.", need: "Dumbbells or bands", levels: ["Learn the moves with light weight.", "More weight and more sets.", "Heavy sets and slower lowering."] },
  { kind: "cardio", name: "Low-impact cardio", about: "Get your heart rate up without the jumping.", need: "Nothing", levels: ["Steady pace, plenty of rest.", "Intervals, short rest.", "Long intervals, hardly any rest."] },
  { kind: "mobility", name: "Mobility", about: "Hips, shoulders, back and ankles that move the way they should.", need: "A mat, a roller if you have one", levels: ["Gentle range, lots of support.", "Deeper range and longer holds.", "Strength at the end of your range."] },
  { kind: "chair", name: "Gentle and chair", about: "A full session, seated or holding on to something solid.", need: "A sturdy chair", levels: ["Seated the whole time.", "Half seated, half standing.", "Standing, chair for balance."] },
  { kind: "full", name: "Full body", about: "A bit of everything when you only have one slot this week.", need: "Dumbbells or bands", levels: ["Six basic moves, twice through.", "Eight moves, three rounds.", "Supersets, start to finish."] },
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function ClassPeek() {
  const [level, setLevel] = useState(0);
  const [picked, setPicked] = useState<number>(1);
  const [week, setWeek] = useState<(number | null)[]>([1, null, 3, null, 5, null, null]);
  const count = week.filter((d) => d !== null).length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-4xl font-bold sm:text-5xl">Six kinds of class, three levels</h2>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Level</legend>
          {LEVELS.map((l, i) => (
            <label key={l} className={`option !py-2 ${level === i ? "option-on" : ""}`}><input type="radio" name="level" className="sr-only" checked={level === i} onChange={() => setLevel(i)} /><span className="font-bold">{l}</span></label>
          ))}
        </fieldset>
      </div>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CLASSES.map((c) => (
          <li key={c.name} className="card flex flex-col p-6">
            <ClassArt kind={c.kind} className="h-28 w-auto self-start" />
            <h3 className="mt-4 font-display text-2xl font-bold">{c.name}</h3>
            <p className="mt-1">{c.about}</p>
            <p className="mt-3 text-steel"><b className="text-lime">{LEVELS[level]}:</b> {c.levels[level]}</p>
            <p className="text-steel">You need: {c.need.toLowerCase()}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-24 font-display text-4xl font-bold sm:text-5xl">Try planning a week</h2>
      <p className="mt-3 max-w-2xl text-lg text-steel">Preview only. Pick a class, then tap a day to add it. Tap again to clear it. Nothing is saved.</p>
      <fieldset className="mt-6 flex flex-wrap gap-2">
        <legend className="sr-only">Class to add</legend>
        {CLASSES.map((c, i) => (
          <label key={c.name} className={`option !px-4 !py-2 ${picked === i ? "option-on" : ""}`}><input type="radio" name="class" className="sr-only" checked={picked === i} onChange={() => setPicked(i)} /><span className="font-semibold">{c.name}</span></label>
        ))}
      </fieldset>
      <ol className="mt-5 grid gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {DAYS.map((d, i) => {
          const c = week[i] === null ? null : CLASSES[week[i]!];
          return (
            <li key={d}>
              <button type="button" onClick={() => setWeek((w) => w.map((x, n) => (n !== i ? x : x === picked ? null : picked)))}
                aria-label={`${d}: ${c?.name ?? "rest"}`} className={`option w-full !flex-row items-center gap-3 text-left lg:min-h-[150px] lg:!flex-col lg:!items-start lg:justify-between ${c ? "option-on" : ""}`}>
                <span className="w-10 font-display text-xl font-bold text-white">{d}</span>
                {c && <ClassArt kind={c.kind} className="h-10 w-auto lg:h-12" />}
                <span className={c ? "font-semibold leading-tight" : "text-steel"}>{c?.name ?? "Rest"}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-lg" role="status">{count === 0 ? "A whole week off. Add one class to start." : count === 7 ? "Seven classes, no rest day. Rest counts too, so clear at least one." : `${count} ${count === 1 ? "class" : "classes"}, ${7 - count} rest ${7 - count === 1 ? "day" : "days"}.`}</p>
    </>
  );
}
