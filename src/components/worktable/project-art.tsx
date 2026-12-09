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
        <g transform="translate(254 88) rotate(-20)">
          <path d="M0 0L-30-56Q-6-68 18-52L10 7" fill="#f6f1dc" stroke="#292b26" strokeWidth="1.4" />
          <path d="M0 0L-17-60M4 3L-5-61M8 5L7-57M-24-46L16-42M-17-30L13-26M-9-15L12-12" stroke="#b9b6a2" strokeWidth="1.1" />
          <path d="M0 0Q-7 11 1 18Q10 23 16 13L10 7Z" fill="#292b26" />
          <path d="M0 2L11 8" stroke="#f6f1dc" strokeWidth="1.8" />
        </g>
      </g>
      <path className="badminton-trail" data-court-line="" pathLength="1" strokeDasharray="1" d="M188 122Q218 106 244 96" stroke="#f3dfbd" strokeWidth="1.4" opacity="0.7" />
    </svg>
  );
}
