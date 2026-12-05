import { useEffect, useRef, useState } from "react";

const start = "translate(30px, 65px) rotate(-11deg)";
const destination = "translate(390px, 14px) rotate(-12deg)";

export function MetroToy() {
  const trainRef = useRef<SVGGElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const [arrived, setArrived] = useState(false);

  function arrive() {
    animationRef.current?.cancel();
    animationRef.current = null;
    if (trainRef.current) trainRef.current.style.transform = destination;
    setArrived(true);
  }

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function handlePreferenceChange() {
      if (preference.matches && animationRef.current) arrive();
    }
    preference.addEventListener("change", handlePreferenceChange);
    return () => {
      preference.removeEventListener("change", handlePreferenceChange);
      animationRef.current?.cancel();
    };
  }, []);

  function sendTrain() {
    const train = trainRef.current;
    if (!train) return;
    animationRef.current?.cancel();
    animationRef.current = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      arrive();
      return;
    }

    setArrived(false);
    train.style.transform = start;
    const animation = train.animate([
      { transform: start, offset: 0 },
      { transform: "translate(150px, 42px) rotate(0deg)", offset: .34 },
      { transform: "translate(264px, 42px) rotate(0deg)", offset: .65 },
      { transform: destination, offset: 1 },
    ], { duration: 1400, easing: "ease-in-out" });
    animationRef.current = animation;
    animation.onfinish = () => {
      if (animationRef.current === animation) arrive();
    };
  }

  return (
    <>
      <div className="metro-map" aria-hidden="true">
        <svg className="metro-route" viewBox="0 0 420 90" fill="none">
          <path d="M-30 110L165 70Q180 67 180 51V-15" stroke="#9caf90" strokeWidth="3" />
          <path d="M-20 75L150 42H264L445 2" stroke="#8da5b2" strokeWidth="3" />
          <path d="M220 115L273 68Q284 58 299 61L440 87" stroke="#b49c78" strokeWidth="3" />
          <g stroke="#617982" strokeWidth="2" fill="#dce6ed"><circle cx="30" cy="65" r="4" /><circle cx="150" cy="42" r="4" /><circle cx="264" cy="42" r="4" /><circle cx="390" cy="14" r="4" /></g>
          <g ref={trainRef} className="metro-train" data-testid="train" data-arrived={arrived} style={{ transform: start }}>
            <rect x="-12" y="-7" width="24" height="14" rx="4" fill="#385767" stroke="#f3f0e7" strokeWidth="1.5" />
            <path d="M-7-2H-2M3-2H8" stroke="#e7eef0" strokeWidth="3" />
          </g>
        </svg>
        <span className="station-name">next stop: a small idea</span>
      </div>
      <button type="button" className="train-trigger" onClick={sendTrain}>Send a train <span aria-hidden="true">→</span></button>
    </>
  );
}
