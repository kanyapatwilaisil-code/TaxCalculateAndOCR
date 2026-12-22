// ภาพประกอบหน้าแรก: เครื่องคิดเลข ใบเสร็จ และเหรียญ (วาดด้วย SVG ไม่ต้องโหลดไฟล์รูป)
export default function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 520 480" role="img" aria-label="ภาพเครื่องคิดเลข ใบเสร็จ และเหรียญ">
<circle cx="280" cy="230" r="210" fill="#d3f7f5"/>
<ellipse cx="270" cy="440" rx="190" ry="16" fill="#0b2e2d" opacity=".08"/>
<g transform="rotate(-9 170 250)">
      <path d="M80 90h170v330l-21-14-21 14-22-14-21 14-21-14-22 14-21-14-21 14z" fill="#fff" stroke="#c3f1ee"/>
      <rect x="108" y="124" width="90" height="12" rx="6" fill="#2BDCD4"/>
      <g fill="#c3f1ee">
      <rect x="108" y="164" width="114" height="9" rx="4"/>
      <rect x="108" y="194" width="84" height="9" rx="4"/>
      <rect x="108" y="224" width="114" height="9" rx="4"/>
      </g>
      <rect x="108" y="272" width="114" height="34" rx="8" fill="#e0f9f8"/>
      </g>
<g transform="rotate(7 330 250)">
      <rect x="240" y="120" width="190" height="290" rx="30" fill="#2BDCD4"/>
      <rect x="262" y="146" width="146" height="68" rx="14" fill="#fff"/>
      <text x="392" y="192" textAnchor="end" fontSize="30" fill="#0b2e2d">2,000</text>
<g fill="#fff" opacity=".92">
      <circle cx="285" cy="254" r="19"/>
      <circle cx="335" cy="254" r="19"/>
      <circle cx="385" cy="254" r="19"/>
      <circle cx="285" cy="305" r="19"/>
      <circle cx="335" cy="305" r="19"/>
      <circle cx="385" cy="305" r="19"/>
      <circle cx="285" cy="356" r="19"/>
      <circle cx="335" cy="356" r="19"/>
      </g>
      <circle cx="385" cy="356" r="19" fill="#fbbf24"/>
      </g>
<g>
      <circle cx="438" cy="96" r="44" fill="#fbbf24"/>
      <circle cx="438" cy="96" r="31" fill="none" stroke="#fff" strokeWidth="4"/>
      <text x="438" y="110" textAnchor="middle" fontSize="38" fill="#fff">฿</text>
      </g>
      </svg>
  );
}
