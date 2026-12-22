"use client";

import qrcode from "qrcode-generator";
import { useState } from "react";
import { type Check, Checks, CopyButton, Field, Note, Output, Row, Stats, ToolBox, download, num, useExample } from "./ui";

const FINDER = "https://developers.google.com/maps/documentation/places/web-service/place-id";

export function ReviewLink() {
  const { f, bind, clear } = useExample({ place: "ChIJN1t_tDeuEmsRUsoyG83frY4", business: "Green Valley Plumbing", customer: "Sam" });
  const id = f.place.trim();
  const valid = /^[\w-]{20,}$/.test(id);
  const link = valid ? `https://search.google.com/local/writereview?placeid=${id}` : "";
  const hi = f.customer.trim() ? `Hi ${f.customer.trim()}` : "Hi";
  const business = f.business.trim() || "us";
  return (
    <ToolBox
      onClear={clear}
      result={
        <>
          <Output label="Review link" text={link} empty="Paste your Place ID to get your link." />
          {link && (
            <a className="btn btn-ghost btn-sm tl-self" href={link} target="_blank" rel="noopener">
              Test the link ↗
            </a>
          )}
          <Output
            label="Text message"
            text={link && `${hi}, thank you for choosing ${business}. Would you share a short review of how it went? It helps other local people find us: ${link}`}
          />
          <Output
            label="Email"
            text={
              link &&
              `Subject: How did we do?\n\n${hi},\n\nThank you for choosing ${business}. If you have a minute, please tell others how the job went. What we did and where you live are helpful details to mention.\n\n${link}\n\nIf something was not right, reply to this email and we will put it right.\n\nThank you,\n${f.business.trim() || "Your name"}`
            }
          />
        </>
      }
    >
      <Field
        label="Google Place ID"
        {...bind("place")}
        error={id !== "" && !valid && "This does not look like a full Place ID. It is a long code, often starting with ChIJ."}
        hint={
          <>
            Search for your business in{" "}
            <a href={FINDER} target="_blank" rel="noopener">
              Google&apos;s Place ID Finder ↗
            </a>{" "}
            and copy the code.
          </>
        }
      />
      <Field label="Business name" {...bind("business")} />
      <Field label="Customer first name (optional)" {...bind("customer")} />
      <Note>The Place ID shown is Google&apos;s own example, not your business. Replace it with yours before you send the link.</Note>
    </ToolBox>
  );
}

export function QrCode() {
  const { f, bind, clear } = useExample({ text: "https://ramjanaliakash.com/free-tools", size: "1000" }, { size: "1000" });
  const text = f.text.trim();
  let qr: ReturnType<typeof qrcode> | null = null;
  try {
    if (text) {
      // The library reads one byte per character, so other alphabets are turned into UTF-8 bytes first.
      const bytes = String.fromCharCode(...new TextEncoder().encode(text));
      qr = qrcode(0, "M");
      qr.addData(bytes, "Byte");
      qr.make();
    }
  } catch {
    qr = null;
  }
  const quiet = 4;
  const n = qr ? qr.getModuleCount() : 0;
  let path = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr!.isDark(y, x)) path += `M${x + quiet} ${y + quiet}h1v1h-1z`;
  const box = n + quiet * 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${box}v${box}H0z"/><path d="${path}"/></svg>`;

  const png = () => {
    // Whole pixels per square keep the edges sharp, so the size is rounded to the nearest fit.
    const cell = Math.max(1, Math.round(Number(f.size) / box));
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = cell * box;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#fff";
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = "#000";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr!.isDark(y, x)) c.fillRect((x + quiet) * cell, (y + quiet) * cell, cell, cell);
    canvas.toBlob((blob) => blob && download("qr-code.png", blob, "image/png"));
  };
  return (
    <ToolBox
      onClear={clear}
      resultTitle="Your QR code"
      result={
        qr ? (
          <>
            <div className="tl-qr">
              <svg viewBox={`0 0 ${box} ${box}`} shapeRendering="crispEdges" role="img" aria-label="Your QR code">
                <path fill="#fff" d={`M0 0h${box}v${box}H0z`} />
                <path d={path} />
              </svg>
            </div>
            <div className="tl-actions">
              <button type="button" className="btn btn-dark btn-sm" onClick={png}>
                Download PNG
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => download("qr-code.svg", svg, "image/svg+xml")}>
                Download SVG for print
              </button>
            </div>
            <Note>Scan it with your own phone before you print it.</Note>
          </>
        ) : (
          <p className="tl-empty">{text ? "This text is too long for a QR code. Use a shorter link." : "Type a link to see your code."}</p>
        )
      }
    >
      <Field label="Link or text" rows={3} {...bind("text")} hint="A review link, your website, a menu, a booking page or plain text." />
      <Field
        label="PNG size"
        {...bind("size")}
        options={[
          ["500", "Small, about 500 px (screens)"],
          ["1000", "Medium, about 1000 px (cards and flyers)"],
          ["2000", "Large, about 2000 px (posters)"],
        ]}
      />
      <Note>The code holds your link itself. It does not pass through my website, so it never expires and nobody tracks the scans.</Note>
    </ToolBox>
  );
}

const TONES = ["Friendly", "Professional", "Short"] as const;

function replies(stars: number, name: string, job: string, problem: string, contact: string, sign: string) {
  const who = name || "there";
  const work = job ? ` with ${job}` : "";
  const end = sign ? `\n\n${sign}` : "";
  const reach = contact ? `Please contact me at ${contact}` : "Please contact us directly";
  if (stars >= 4)
    return {
      Friendly: `Hi ${who}, thank you so much for the kind words! We're really glad we could help${work}. It means a lot that you took the time to write this. We're here whenever you need us again.${end}`,
      Professional: `Dear ${who}, thank you for your review. We are pleased that you were happy${job ? ` with our work on ${job}` : " with our work"}. We appreciate your trust and look forward to helping you again.${end}`,
      Short: `Thank you, ${name || "we appreciate it"}! Glad we could help${work}.${end}`,
    };
  if (stars === 3)
    return {
      Friendly: `Hi ${who}, thank you for the honest feedback${job ? ` about ${job}` : ""}. We want every visit to be a great one${problem ? `, and I'm sorry about ${problem}` : ""}. ${reach} and tell me what we could have done better.${end}`,
      Professional: `Dear ${who}, thank you for your feedback${job ? ` on ${job}` : ""}. ${problem ? `We are sorry about ${problem} and are looking into it. ` : ""}${reach} so we can improve.${end}`,
      Short: `Thank you for the feedback, ${who}. ${problem ? `Sorry about ${problem}. ` : ""}${reach} so we can do better.${end}`,
    };
  return {
    Friendly: `Hi ${who}, I'm sorry this was not the experience you expected${job ? ` with ${job}` : ""}. ${problem ? `You are right to raise ${problem}. ` : ""}I'd like to understand what happened and see how we can help. ${reach} and I'll look into it personally.${end}`,
    Professional: `Dear ${who}, thank you for telling us about this. We are sorry to hear you were not satisfied${job ? ` with ${job}` : ""}. ${problem ? `We take concerns about ${problem} seriously. ` : ""}${reach} so we can review the details and discuss next steps.${end}`,
    Short: `I'm sorry to hear this, ${who}. ${problem ? `We are looking into ${problem}. ` : ""}${reach} so we can help.${end}`,
  };
}

export function ReviewReply() {
  const { f, bind, clear } = useExample(
    { stars: "5", name: "Maria", job: "your water heater repair", problem: "", contact: "", sign: "Tom, Green Valley Plumbing" },
    { stars: "5" },
  );
  const stars = Number(f.stars);
  const t = (k: keyof typeof f) => f[k].trim();
  const all = replies(stars, t("name"), t("job"), t("problem"), t("contact"), t("sign"));
  return (
    <ToolBox
      onClear={clear}
      resultTitle="Three replies to choose from"
      result={
        <>
          {TONES.map((tone) => (
            <Output label={tone} text={all[tone]} key={tone} />
          ))}
          <Note>Change a few words so every reply sounds like you. Do not share private details about the customer or the job.</Note>
        </>
      }
    >
      <Row>
        <Field
          label="Star rating"
          {...bind("stars")}
          options={[
            ["5", "5 stars"],
            ["4", "4 stars"],
            ["3", "3 stars"],
            ["2", "2 stars"],
            ["1", "1 star"],
          ]}
        />
        <Field label="Customer first name" {...bind("name")} />
      </Row>
      <Field label="What was the job?" {...bind("job")} placeholder="your water heater repair" hint="It should read well after “help with”." />
      {stars < 4 && (
        <>
          <Field label="What went wrong?" {...bind("problem")} placeholder="the late arrival" />
          <Field label="Phone or email for the customer" {...bind("contact")} placeholder="555 0100" />
        </>
      )}
      <Field label="Sign off" {...bind("sign")} placeholder="Your name, business name" />
    </ToolBox>
  );
}

/** Google shows ratings rounded to one decimal, so a target of 4.7 is reached at an average of 4.65. */
export function reviewsNeeded(rating: number, count: number, target: number) {
  const goal = target - 0.05;
  return rating >= goal ? 0 : Math.ceil((count * (goal - rating)) / (5 - goal) - 1e-9);
}

export function ReviewCalculator() {
  const { f, bind, clear } = useExample({ rating: "4.3", count: "42", target: "4.7", pace: "6" }, { target: "4.7" });
  const rating = num(f.rating);
  const count = num(f.count);
  const pace = num(f.pace);
  const badRating = rating !== null && (rating < 1 || rating > 5);
  const badCount = count !== null && (count < 1 || !Number.isInteger(count));
  const ready = rating !== null && count !== null && !badRating && !badCount;
  const need = ready ? reviewsNeeded(rating, count, Number(f.target)) : 0;
  const drop = ready ? (rating * count + 1) / (count + 1) : 0;
  const months = pace ? Math.ceil(need / pace) : 0;
  return (
    <ToolBox
      onClear={clear}
      result={
        ready ? (
          <>
            <Stats
              items={[
                { label: `New 5-star reviews to show ${f.target}`, value: need.toLocaleString("en"), main: true },
                { label: "Total reviews by then", value: (count + need).toLocaleString("en") },
                {
                  label: "Time at your pace",
                  value: need === 0 ? "Already there" : months ? `About ${months} ${months === 1 ? "month" : "months"}` : "Add your pace",
                },
              ]}
            />
            <Note>
              One new 1-star review today would move your average from {rating.toFixed(1)} to {drop.toFixed(2)}.
            </Note>
            <Note>
              This assumes every new review has 5 stars and that Google shows the average rounded to one decimal. Real results
              vary a little.
            </Note>
          </>
        ) : (
          <p className="tl-empty">Add your rating and number of reviews.</p>
        )
      }
    >
      <Row>
        <Field label="Rating now" type="number" min={1} max={5} step={0.1} {...bind("rating")} error={badRating && "Use a number from 1 to 5."} />
        <Field label="Number of reviews" type="number" min={1} step={1} {...bind("count")} error={badCount && "Use a whole number, 1 or more."} />
      </Row>
      <Row>
        <Field label="Rating you want" {...bind("target")} options={["4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "4.9", "5.0"]} />
        <Field label="New reviews a month" type="number" min={0} {...bind("pace")} />
      </Row>
    </ToolBox>
  );
}

const PROFILE: { group: string; items: { text: string; points: number; fix: string }[] }[] = [
  {
    group: "Basics",
    items: [
      { text: "The profile is verified", points: 10, fix: "Verify the profile. Without it, customers may not see your business on Maps." },
      { text: "The name is exactly your real business name", points: 8, fix: "Use your real name only. Extra keywords or towns can get a profile suspended." },
      { text: "The main category is the most exact one", points: 10, fix: "Choose the main category that describes most of your work. It has a strong effect on which searches you show for." },
      { text: "Other categories match services you really offer", points: 5, fix: "Add a few more categories, only for services you really offer." },
      { text: "Address or service area is correct", points: 6, fix: "Correct the address, or hide it and set your service area if customers do not visit you." },
      { text: "Opening hours are right, holidays included", points: 6, fix: "Update your hours and add holiday hours." },
      { text: "Phone number and website link work", points: 6, fix: "Call your number and open your link to test them." },
    ],
  },
  {
    group: "Content",
    items: [
      { text: "Every service is listed with a short description", points: 6, fix: "List each service with a short, plain description." },
      { text: "The business description is filled in", points: 4, fix: "Write a description of up to 750 characters: what you do, where, and for whom." },
      { text: "There are at least 10 real photos", points: 6, fix: "Add at least 10 real photos of your team, vehicles, place and finished work." },
      { text: "A new photo was added in the last month", points: 4, fix: "Add a few job photos every month." },
      { text: "A post was published in the last month", points: 3, fix: "Publish a short post about a job, an offer or a tip." },
    ],
  },
  {
    group: "Reviews",
    items: [
      { text: "You ask every customer for a review", points: 8, fix: "Send your review link after every job, to every customer." },
      { text: "You got a new review in the last month", points: 7, fix: "Recent reviews matter to customers. Start asking this week." },
      { text: "You reply to all reviews", points: 6, fix: "Reply to every review, good and bad, within a few days." },
    ],
  },
  {
    group: "Trust",
    items: [
      { text: "Name, address and phone match your website", points: 3, fix: "Make your website and listings show the same name, address and phone." },
      { text: "The link goes to the most useful page", points: 2, fix: "Send visitors to the page that matches the profile, such as the right branch." },
    ],
  },
];

export function ProfileChecker() {
  const [done, setDone] = useState<string[]>([]);
  const all = PROFILE.flatMap((g) => g.items);
  const total = all.reduce((sum, i) => sum + i.points, 0);
  const score = Math.round((all.reduce((sum, i) => sum + (done.includes(i.text) ? i.points : 0), 0) / total) * 100);
  const todo = all.filter((i) => !done.includes(i.text)).sort((a, b) => b.points - a.points);
  const items: Check[] = todo.slice(0, 5).map((i) => ({ state: "warn", text: i.fix }));
  return (
    <ToolBox
      title="Tick what is already done"
      resultTitle="Your profile score"
      result={
        <>
          <div className="tl-score" style={{ "--score": `${score}%` } as React.CSSProperties}>
            <p aria-live="polite">
              <b>{score}</b> out of 100
            </p>
            <span aria-hidden="true">
              <i />
            </span>
            <small>
              {done.length === 0
                ? "Tick what is already true for your profile."
                : score < 50
                  ? "Start with the list below. The first points matter most."
                  : score < 85
                    ? "A good base, with clear things to improve."
                    : "Strong profile. Keep reviews and photos coming."}
            </small>
          </div>
          {todo.length > 0 ? (
            <>
              <h3>Do these first</h3>
              <Checks items={items} />
              <CopyButton label={`Copy all ${todo.length} fixes`} text={todo.map((i) => `- ${i.fix}`).join("\n")} />
            </>
          ) : (
            <Checks items={[{ state: "good", text: "Everything on the list is done." }]} />
          )}
          <Note>This is my own checklist score. It is not a Google score and does not predict a ranking.</Note>
        </>
      }
    >
      {PROFILE.map((g) => (
        <fieldset className="tl-ticks" key={g.group}>
          <legend>{g.group}</legend>
          {g.items.map((i) => (
            <label key={i.text}>
              <input
                type="checkbox"
                checked={done.includes(i.text)}
                onChange={() => setDone((d) => (d.includes(i.text) ? d.filter((x) => x !== i.text) : [...d, i.text]))}
              />
              <span>{i.text}</span>
            </label>
          ))}
        </fieldset>
      ))}
    </ToolBox>
  );
}
