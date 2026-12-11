export function BadmintonArt() {
  return (
    <svg className="badminton-art" viewBox="0 0 680 340" fill="none" aria-hidden="true">
      <g className="badminton-court">
        <g transform="translate(230 -18) rotate(14)" opacity="0.44">
          <path d="M0 0H260V360H0z" fill="#df7650" />
          <g stroke="#fae7c6" strokeWidth="1.6" opacity=".85">
            <path data-court-line="" pathLength="1" strokeDasharray="1" d="M16 16H244V344H16z" />
            <path data-court-line="" pathLength="1" strokeDasharray="1" d="M16 180H244M0 140H260M0 220H260" />
            <path data-court-line="" pathLength="1" strokeDasharray="1" d="M130 16V140M130 220V344M0 44H260M0 316H260" />
          </g>
          <path d="M-12 180H272" stroke="#292b26" strokeWidth="3" />
          <path d="M-12 180H272" stroke="#f9edd8" strokeDasharray="2 4" />
        </g>
      </g>
      <g className="badminton-shuttle">
        <g transform="translate(282 72) rotate(62)">
          <path d="M-9.5 0L-22.5 48Q0 54.5 22.5 48L9.5 0Z" fill="#f6f1dc" />
          <path
            d="M-7.3 0.5L-17.55 49.3M-3.9 0.5L-9.45 50.7M0 0.5V51.25M3.9 0.5L9.45 50.7M7.3 0.5L17.55 49.3M-12.75 12Q0 15.6 12.75 12M-16 24Q0 28.6 16 24"
            stroke="#b9b6a2"
            strokeWidth="1.05"
          />
          <path d="M-9.5 0L-22.5 48Q0 54.5 22.5 48L9.5 0Z" stroke="#292b26" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M-9.5 0V-3.5A9.5 9.5 0 0 1 9.5 -3.5V0Q0 2.6 -9.5 0Z" fill="#292b26" stroke="#292b26" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M-8.6 -2.2Q0 0.2 8.6 -2.2" stroke="#f6f1dc" strokeWidth="1.8" />
        </g>
      </g>
      <path className="badminton-trail" data-court-line="" pathLength="1" strokeDasharray="1" d="M164 140Q198 116 228 100" stroke="#f3dfbd" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}
