/** Decorative market rhythm. It never represents feed freshness or realtime status. */
const path =
  'M0,22 L40,22 L50,22 L55,14 L60,30 L65,8 L70,36 L75,22 L100,22 L140,22 L150,16 L158,22 L200,22 L240,22 L250,22 L255,14 L260,30 L265,8 L270,36 L275,22 L300,22 L340,22 L350,16 L358,22 L400,22 L440,22 L450,22 L455,14 L460,30 L465,8 L470,36 L475,22 L500,22 L540,22 L550,16 L558,22 L600,22 L640,22 L650,22 L655,14 L660,30 L665,8 L670,36 L675,22 L700,22 L740,22 L750,16 L758,22 L800,22 L840,22 L850,22 L855,14 L860,30 L865,8 L870,36 L875,22 L900,22 L940,22 L950,16 L958,22 L1000,22 L1040,22 L1050,22 L1055,14 L1060,30 L1065,8 L1070,36 L1075,22 L1100,22 L1140,22 L1150,16 L1158,22 L1200,22';
export function HeaderPulse() {
  return (
    <div className="header-pulse" aria-hidden="true">
      <svg viewBox="0 0 1200 44" preserveAspectRatio="xMidYMid slice" focusable="false">
        <path className="header-pulse-base" d={path} />
        <path className="header-pulse-trace" pathLength="1200" d={path} />
      </svg>
    </div>
  );
}
