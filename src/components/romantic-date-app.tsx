"use client";

import { useMemo, useState } from "react";

type Screen = "question" | "location" | "final";

type LocationOption = "المعادي" | "وسط البلد" | "الكربة";

const DATE_DAY = "Thursday";

// Sequential playful lines for NO clicks.
// We rotate through all messages before repeating.
const NO_MESSAGES = [
  "Are you sure? 🥺",
  "Are you really, really sure?",
  "Like... 100% sure sure?",
  "What if this is our movie-moment date? 🎬",
  "You might regret saying no to free snacks 👀",
  "This NO feels suspiciously reversible.",
  "Tiny reminder: I can be very charming.",
  "One small YES for you, one giant smile for me.",
  "Plot twist: you click YES and love it.",
  "This is your final answer... for now?",
  "Romantic Thursday is calling your name.",
  "Would it help if I promised good vibes only?",
  "My confidence says you secretly want to say yes.",
  "You, me, and a cute memory loading...",
  "Rejecting happiness is a bold strategy.",
  "What if it ends with dessert? 🍰",
  "Can I interest you in a legendary date story?",
  "Your future self might high-five you for YES.",
  "I already picked my best smile for this.",
  "Please consult your heart one more time. ❤️",
  "This NO button is working too hard.",
  "Be honest... you smiled a little, right?",
  "I can bring premium conversation topics.",
  "Chance of fun: dangerously high.",
  "Warning: saying YES may cause butterflies.",
  "If this was a rom-com, this is the YES scene.",
  "My playlist is date-ready, just saying.",
  "You’re one click away from a cute Thursday.",
  "Could this be the start of a sweet tradition?",
  "I asked nicely... can I ask adorably now?",
  "The YES button misses you.",
  "Are we really choosing chaos over cuteness?",
  "I solemnly swear to be delightful.",
  "I can also pretend this NO never happened 😌",
  "Let’s not break my romantic heart algorithm.",
  "This is a polite invitation to reconsider.",
  "Breaking news: YES remains the best option.",
  "If I add puppy eyes, does that help? 🐶",
  "One tiny YES, one giant romantic win.",
  "Your destiny seems very Thursday-coded.",
  "This refusal has too much main-character tension.",
  "I believe in second thoughts and soft hearts.",
  "Could we schedule happiness, perhaps?",
  "I promise at least one laugh.",
  "Recalculating... answer should be YES.",
  "Even the stars voted YES tonight. ✨",
  "Not to be dramatic, but this could be iconic.",
  "Imagine the story: ‘So I clicked YES...’",
  "If cute persistence was a sport, I’d win.",
  "Final final final chance to click YES?",
  "Okay but... what if we make beautiful memories?",
];

const LOCATIONS: LocationOption[] = ["المعادي", "وسط البلد", "الكربة"];

export default function RomanticDateApp() {
  const [screen, setScreen] = useState<Screen>("question");
  const [noClicks, setNoClicks] = useState(0);
  const [bubbleText, setBubbleText] = useState<string>("");
  const [bubbleKey, setBubbleKey] = useState(0);
  const [selectedLocation, setSelectedLocation] = useState<LocationOption | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const yesScale = useMemo(() => {
    if (noClicks < NO_MESSAGES.length) return 1;
    const extra = noClicks - NO_MESSAGES.length + 1;
    return Math.min(1 + extra * 0.04, 1.8);
  }, [noClicks]);

  // NO button stays fixed; each click only updates bubble text/animation.
  const handleNoClick = () => {
    const msgIndex = noClicks % NO_MESSAGES.length;
    setBubbleText(NO_MESSAGES[msgIndex]);
    setBubbleKey((prev) => prev + 1);
    setNoClicks((prev) => prev + 1);
  };

  const handleYesClick = () => {
    setScreen("location");
  };

  // Save selection + trigger backend email, then transition to final screen.
  const handleLocationSelect = async (location: LocationOption) => {
    setSelectedLocation(location);
    setIsSubmitting(true);

    try {
      await fetch("/api/date-response", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          accepted: true,
          location,
        }),
      });
    } catch (error) {
      console.error("Failed to submit date response", error);
    } finally {
      setIsSubmitting(false);
      setScreen("final");
    }
  };

  return (
    <main className="romantic-page">
      <div className="floating-hearts" aria-hidden>
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="heart"
            style={{
              left: `${(i * 100) / 14}%`,
              animationDelay: `${(i % 7) * 0.6}s`,
              animationDuration: `${8 + (i % 5)}s`,
            }}
          >
            ❤
          </span>
        ))}
      </div>

      <section className="romantic-card">
        {screen === "question" && (
          <div className="fade-in">
            <p className="eyebrow">A tiny serious question...</p>
            <h1>Could you go on a date with me?</h1>
            <p className="subtext">Think carefully... 😉</p>

            <div className="btn-row">
              <button
                className="btn btn-yes"
                style={{ transform: `scale(${yesScale})` }}
                onClick={handleYesClick}
                type="button"
              >
                ✅ YES
              </button>

              <div className="no-wrap">
                {bubbleText ? (
                  <div key={bubbleKey} className="thought-bubble" role="status" aria-live="polite">
                    {bubbleText}
                  </div>
                ) : null}
                <button className="btn btn-no" onClick={handleNoClick} type="button">
                  ❌ NO
                </button>
              </div>
            </div>
          </div>
        )}

        {screen === "location" && (
          <div className="fade-in">
            <p className="eyebrow">Yay! One more thing ✨</p>
            <h2>Where would you like to go?</h2>
            <div className="location-grid">
              {LOCATIONS.map((location) => (
                <button
                  key={location}
                  type="button"
                  className="btn location-btn"
                  onClick={() => handleLocationSelect(location)}
                  disabled={isSubmitting}
                >
                  {location}
                </button>
              ))}
            </div>
            {isSubmitting && <p className="subtext">Saving our cute plan...</p>}
          </div>
        )}

        {screen === "final" && (
          <div className="fade-in final-screen">
            <h2>It&apos;s a date! ❤️</h2>
            <p>
              {DATE_DAY} at <strong>{selectedLocation}</strong>
            </p>
            <p className="subtext">I&apos;ll bring the best smile. You bring yours ✨</p>
          </div>
        )}
      </section>
    </main>
  );
}
