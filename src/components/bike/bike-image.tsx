import type { Bicycle, CategorySlug } from "@/lib/types";

/**
 * Generated bicycle imagery.
 *
 * The prototype has no photo library, and a marketplace without pictures is
 * not a marketplace. So listings are rendered as parametric side-profile
 * drawings on a studio backdrop: real geometry per category, the seller's
 * paint colour, and category-specific hardware (suspension, battery, cargo
 * box, chain guard).
 *
 * `view` re-crops the same drawing, which gives every listing a small gallery
 * of "shots" without a second asset.
 *
 * Replacing this with real photography means swapping this component for an
 * `<Image>` — the card and gallery APIs stay identical.
 */

export type BikeView = "side" | "cockpit" | "drivetrain" | "rear";

const VIEWBOX: Record<BikeView, string> = {
  side: "0 0 1000 700",
  cockpit: "540 196 380 266",
  drivetrain: "296 372 380 266",
  rear: "150 300 400 280",
};

/* ------------------------------------------------------------------- colour */

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value;
  return [
    Number.parseInt(full.slice(0, 2), 16),
    Number.parseInt(full.slice(2, 4), 16),
    Number.parseInt(full.slice(4, 6), 16),
  ];
}

function mix(hex: string, target: [number, number, number], amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const blend = (a: number, t: number) => Math.round(a + (t - a) * amount);
  return `rgb(${blend(r, target[0])} ${blend(g, target[1])} ${blend(b, target[2])})`;
}

const lighten = (hex: string, amount: number) => mix(hex, [255, 255, 255], amount);
const darken = (hex: string, amount: number) => mix(hex, [12, 14, 16], amount);

/** Soft studio backdrops, one per category. Deliberately near-neutral. */
const backdrops: Record<CategorySlug, [string, string]> = {
  racercykler: ["#F6F1EC", "#EADFD5"],
  gravelcykler: ["#F4F2EA", "#E4E0D0"],
  mountainbikes: ["#EFF3EE", "#DCE4DB"],
  elcykler: ["#EEF2F3", "#DBE3E5"],
  citybikes: ["#F5F2ED", "#E6DFD5"],
  ladcykler: ["#F2F0F4", "#DFDAE5"],
  bornecykler: ["#F6F1EE", "#E9DDD6"],
};

/* ----------------------------------------------------------------- geometry */

interface Geometry {
  wheelR: number;
  rearX: number;
  frontX: number;
  axleY: number;
  tyre: number;
  knobby: boolean;
  bb: [number, number];
  seatTop: [number, number];
  headTop: [number, number];
  headBottom: [number, number];
  saddle: [number, number];
  bar: [number, number];
  barType: "drop" | "flat" | "swept";
  stepThrough: boolean;
  suspension: boolean;
  fenders: boolean;
  rack: boolean;
  chainGuard: boolean;
  battery: boolean;
  motor: boolean;
  cargo: 0 | 2 | 3;
}

const ROAD: Geometry = {
  wheelR: 140,
  rearX: 285,
  frontX: 705,
  axleY: 470,
  tyre: 9,
  knobby: false,
  bb: [455, 500],
  seatTop: [395, 300],
  headTop: [620, 300],
  headBottom: [655, 385],
  saddle: [378, 238],
  bar: [668, 288],
  barType: "drop",
  stepThrough: false,
  suspension: false,
  fenders: false,
  rack: false,
  chainGuard: false,
  battery: false,
  motor: false,
  cargo: 0,
};

function geometryFor(bike: Bicycle): Geometry {
  const base = { ...ROAD };

  switch (bike.category) {
    case "racercykler":
      return { ...base, tyre: Math.max(7, (bike.specs.tyreWidth ?? 28) / 3.4) };

    case "gravelcykler":
      return {
        ...base,
        wheelR: 141,
        tyre: Math.max(10, (bike.specs.tyreWidth ?? 40) / 3.2),
        frontX: 712,
        bb: [455, 496],
        fenders: bike.specs.accessories?.includes("Skærme") ?? false,
      };

    case "mountainbikes":
      return {
        ...base,
        wheelR: 148,
        rearX: 278,
        frontX: 720,
        tyre: 17,
        knobby: true,
        bb: [452, 486],
        seatTop: [408, 330],
        saddle: [392, 232],
        headTop: [636, 288],
        headBottom: [668, 366],
        bar: [648, 268],
        barType: "flat",
        suspension: bike.specs.suspension !== "Ingen",
      };

    case "citybikes":
      return {
        ...base,
        wheelR: 145,
        rearX: 282,
        frontX: 712,
        tyre: 11,
        bb: [452, 498],
        seatTop: [398, 292],
        saddle: [382, 224],
        headTop: [628, 286],
        headBottom: [660, 380],
        bar: [636, 250],
        barType: "swept",
        stepThrough: (bike.frameSize.cm ?? 55) <= 55,
        fenders: bike.specs.accessories?.includes("Skærme") ?? true,
        rack: bike.specs.accessories?.includes("Bagagebærer") ?? false,
        chainGuard:
          bike.specs.gearSystem === "Navgear" || bike.specs.gearSystem === "Remtræk",
      };

    case "elcykler":
      return {
        ...base,
        wheelR: 145,
        rearX: 282,
        frontX: 714,
        tyre: 12,
        bb: [452, 498],
        seatTop: [398, 292],
        saddle: [382, 224],
        headTop: [628, 284],
        headBottom: [660, 380],
        bar: [638, 248],
        barType: "swept",
        stepThrough: (bike.frameSize.cm ?? 55) <= 55,
        fenders: true,
        rack: bike.specs.accessories?.includes("Bagagebærer") ?? true,
        chainGuard: bike.specs.gearSystem !== "Kædegear",
        battery: true,
        motor: bike.specs.motorPosition === "Midtermotor",
      };

    case "bornecykler": {
      const inches = bike.frameSize.wheelInches ?? 20;
      const r = 52 + (inches - 12) * 5.2;
      return {
        ...base,
        wheelR: r,
        rearX: 380,
        frontX: 640,
        axleY: 540,
        tyre: 9,
        bb: [488, 556],
        seatTop: [452, 408],
        saddle: [442, 366],
        headTop: [598, 402],
        headBottom: [614, 460],
        bar: [604, 372],
        barType: "swept",
        stepThrough: true,
        fenders: bike.specs.accessories?.includes("Skærme") ?? false,
        chainGuard: true,
      };
    }

    case "ladcykler":
      // Long-john layout: rider over the rear wheel, steerer just in front of
      // them, box low between the steerer and a small front wheel.
      return {
        ...base,
        wheelR: 120,
        rearX: 762,
        frontX: 208,
        axleY: 502,
        tyre: 13,
        bb: [700, 526],
        seatTop: [664, 306],
        saddle: [650, 244],
        headTop: [566, 266],
        headBottom: [584, 412],
        bar: [552, 250],
        barType: "swept",
        stepThrough: false,
        fenders: true,
        chainGuard: true,
        battery: Boolean(bike.specs.batteryWh),
        motor: bike.specs.motorPosition === "Midtermotor",
        cargo: bike.specs.wheelCount === 3 ? 3 : 2,
      };
  }
}

/** One decimal is plenty at this scale, and keeps the markup small. */
const round = (n: number) => Math.round(n * 10) / 10;

/** Point a fraction of the way along a line — used to seat components on tubes. */
function along(
  a: [number, number],
  b: [number, number],
  fraction: number,
): [number, number] {
  return [
    round(a[0] + (b[0] - a[0]) * fraction),
    round(a[1] + (b[1] - a[1]) * fraction),
  ];
}

/* -------------------------------------------------------------- sub-drawings */

/**
 * A wheel drawn around the origin so it can be defined once and referenced
 * with `<use>`. A bicycle has two identical wheels; emitting the spokes twice
 * would double the node count of every card in the grid for nothing.
 */
function WheelShape({
  r,
  tyre,
  knobby,
  spokes = 10,
  rim,
}: {
  r: number;
  tyre: number;
  knobby: boolean;
  spokes?: number;
  rim: string;
}) {
  const rimR = round(r - tyre - 3);
  const hubR = round(Math.max(5, r * 0.075));

  return (
    <>
      <circle r={round(r - tyre / 2)} fill="none" stroke="#22252A" strokeWidth={round(tyre)} />
      {knobby && (
        <circle
          r={round(r - tyre / 2)}
          fill="none"
          stroke="#3A3E45"
          strokeWidth={round(tyre)}
          strokeDasharray="5 9"
          strokeLinecap="round"
          opacity={0.85}
        />
      )}
      <circle r={rimR} fill="none" stroke={rim} strokeWidth={5} />
      <circle r={rimR - 4} fill="none" stroke="#00000018" strokeWidth={1.5} />
      <g stroke="#9AA0A6" strokeWidth={1.4} opacity={0.75}>
        {Array.from({ length: spokes }, (_, i) => {
          const angle = (Math.PI * i) / spokes;
          const dx = round(Math.cos(angle) * (rimR - 2));
          const dy = round(Math.sin(angle) * (rimR - 2));
          return <line key={i} x1={-dx} y1={-dy} x2={dx} y2={dy} />;
        })}
      </g>
      <circle r={hubR} fill="#5C6169" />
      <circle r={round(hubR * 0.45)} fill="#2C3036" />
    </>
  );
}

function Drivetrain({ bb, rearHub }: { bb: [number, number]; rearHub: [number, number] }) {
  const [bx, by] = bb;
  const [rx, ry] = rearHub;
  return (
    <g>
      {/* chain */}
      <path
        d={`M ${bx} ${by - 26} L ${rx} ${ry - 11} M ${bx} ${by + 26} L ${rx + 6} ${ry + 12}`}
        stroke="#6E747C"
        strokeWidth={3}
        fill="none"
      />
      {/* cassette */}
      <circle cx={rx} cy={ry} r={22} fill="none" stroke="#8B9198" strokeWidth={7} />
      {/* chainring */}
      <circle cx={bx} cy={by} r={26} fill="none" stroke="#8B9198" strokeWidth={6} />
      <circle cx={bx} cy={by} r={9} fill="#4A4F56" />
      {/* crank arm + pedal */}
      <path
        d={`M ${bx} ${by} L ${bx + 8} ${by + 44}`}
        stroke="#3C4046"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <rect x={bx - 4} y={by + 42} width={30} height={8} rx={3} fill="#2C3036" />
    </g>
  );
}

function Saddle({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      d={`M ${x - 34 * scale} ${y + 6 * scale}
          q ${16 * scale} ${-10 * scale} ${44 * scale} ${-2 * scale}
          q ${12 * scale} ${4 * scale} ${18 * scale} ${6 * scale}
          q ${-22 * scale} ${8 * scale} ${-62 * scale} ${2 * scale} z`}
      fill="#26292E"
    />
  );
}

/* -------------------------------------------------------------- main render */

export interface BikeImageProps {
  bike: Bicycle;
  view?: BikeView;
  className?: string;
  /** Rendered as the accessible name. Pass empty string for decorative use. */
  alt?: string;
  priority?: boolean;
}

export function BikeImage({ bike, view = "side", className, alt }: BikeImageProps) {
  const g = geometryFor(bike);
  const [top, bottom] = backdrops[bike.category];
  const paint = bike.paint;
  const sheen = lighten(paint, 0.32);
  const shade = darken(paint, 0.3);
  const rim = bike.category === "racercykler" ? darken(paint, 0.55) : "#B7BCC2";

  const ground = g.axleY + g.wheelR;
  const uid = `bike-${bike.id}-${view}`;
  const label = alt ?? `${bike.brand} ${bike.model}, ${bike.paint === "#EEEDE9" ? "hvid" : ""}`.trim();

  const tubes = (stroke: string, width: number, opacity = 1) => (
    <g
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      opacity={opacity}
    >
      {/* down tube */}
      <line x1={g.bb[0]} y1={g.bb[1]} x2={g.headBottom[0]} y2={g.headBottom[1]} />
      {/* seat tube */}
      <line x1={g.bb[0]} y1={g.bb[1]} x2={g.seatTop[0]} y2={g.seatTop[1]} />
      {/* top tube — dropped into a step-through curve where relevant */}
      {g.stepThrough ? (
        <path
          d={`M ${g.seatTop[0]} ${g.seatTop[1] + 6}
              Q ${(g.seatTop[0] + g.headTop[0]) / 2} ${g.seatTop[1] + 72}
                ${g.headBottom[0] - 6} ${g.headBottom[1] - 26}`}
        />
      ) : (
        <line x1={g.seatTop[0]} y1={g.seatTop[1]} x2={g.headTop[0]} y2={g.headTop[1]} />
      )}
      {/* chainstay + seatstay */}
      <line x1={g.bb[0]} y1={g.bb[1]} x2={g.rearX} y2={g.axleY} />
      <line x1={g.seatTop[0]} y1={g.seatTop[1]} x2={g.rearX} y2={g.axleY} />
      {/* head tube */}
      <line x1={g.headTop[0]} y1={g.headTop[1]} x2={g.headBottom[0]} y2={g.headBottom[1]} />
    </g>
  );

  return (
    <svg
      viewBox={VIEWBOX[view]}
      className={className}
      role={label ? "img" : "presentation"}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={`${uid}-sweep`} cx="50%" cy="38%" r="78%">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </radialGradient>
        <linearGradient id={`${uid}-shadow`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#20242A" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#20242A" stopOpacity="0" />
        </linearGradient>

        {/* Wheels are defined once and instanced below. */}
        <g id={`${uid}-w`}>
          <WheelShape r={g.wheelR} tyre={g.tyre} knobby={g.knobby} rim={rim} />
        </g>
        {g.cargo > 0 && (
          <g id={`${uid}-wf`}>
            <WheelShape
              r={round(g.wheelR * 0.66)}
              tyre={g.tyre}
              knobby={false}
              spokes={8}
              rim={rim}
            />
          </g>
        )}
      </defs>

      {/* studio backdrop */}
      <rect x="0" y="0" width="1000" height="700" fill={`url(#${uid}-sweep)`} />
      <ellipse
        cx={(g.rearX + g.frontX) / 2}
        cy={ground + 14}
        rx={Math.abs(g.frontX - g.rearX) / 2 + 90}
        ry={26}
        fill={`url(#${uid}-shadow)`}
      />

      {/* -------------------------------------------------- cargo: frame beams
          Drawn under the wheels so the box and beams read as one structure
          the wheels are attached to. */}
      {g.cargo > 0 && (
        <g strokeLinecap="round" fill="none">
          {/* main beam from the head tube forward to the front axle */}
          <line
            x1={g.headBottom[0]}
            y1={g.headBottom[1] + 8}
            x2={g.frontX + 30}
            y2={g.axleY - 56}
            stroke={shade}
            strokeWidth={20}
          />
          <line
            x1={g.headBottom[0]}
            y1={g.headBottom[1] + 8}
            x2={g.frontX + 30}
            y2={g.axleY - 56}
            stroke={paint}
            strokeWidth={14}
          />
          {/* steering rod running back to the head tube */}
          <line
            x1={g.frontX + 26}
            y1={g.axleY - 74}
            x2={g.headBottom[0] - 6}
            y2={g.headBottom[1] - 20}
            stroke="#6E747C"
            strokeWidth={5}
          />
        </g>
      )}

      {/* ------------------------------------------------------------- wheels */}
      <use href={`#${uid}-w`} transform={`translate(${g.rearX} ${g.axleY})`} />
      {g.cargo === 3 && (
        // Trikes have two front wheels side by side. In profile the second one
        // is barely visible behind the first — suggested, not drawn twice.
        <use
          href={`#${uid}-wf`}
          transform={`translate(${g.frontX + 104} ${g.axleY})`}
          opacity={0.45}
        />
      )}
      <use
        href={`#${uid}-${g.cargo ? "wf" : "w"}`}
        transform={`translate(${g.frontX} ${g.axleY})`}
      />

      {/* --------------------------------------------------------- cargo box */}
      {g.cargo > 0 && (
        <g>
          <path
            d={`M ${g.frontX + 38} ${g.axleY - 190}
                L ${g.headBottom[0] - 58} ${g.axleY - 196}
                L ${g.headBottom[0] - 58} ${g.axleY - 66}
                L ${g.frontX + 38} ${g.axleY - 60} Z`}
            fill={lighten(paint, 0.42)}
            stroke={shade}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          {/* top rail, and a bench line on the three-wheelers */}
          <path
            d={`M ${g.frontX + 46} ${g.axleY - 162} L ${g.headBottom[0] - 66} ${g.axleY - 168}`}
            stroke={shade}
            strokeWidth={4}
            opacity={0.28}
          />
          {g.cargo === 3 && (
            <path
              d={`M ${g.frontX + 46} ${g.axleY - 116} L ${g.headBottom[0] - 66} ${g.axleY - 122}`}
              stroke={shade}
              strokeWidth={5}
              opacity={0.26}
            />
          )}
        </g>
      )}

      {/* ------------------------------------------------------------ fenders */}
      {g.fenders && (
        <g stroke={lighten(paint, 0.55)} strokeWidth={7} fill="none" strokeLinecap="round">
          <path
            d={`M ${g.rearX - g.wheelR - 6} ${g.axleY + 10}
                A ${g.wheelR + 12} ${g.wheelR + 12} 0 0 1 ${g.rearX + g.wheelR + 4} ${g.axleY - 24}`}
          />
          {!g.cargo && (
            <path
              d={`M ${g.frontX - g.wheelR - 4} ${g.axleY - 20}
                  A ${g.wheelR + 12} ${g.wheelR + 12} 0 0 1 ${g.frontX + g.wheelR + 4} ${g.axleY + 8}`}
            />
          )}
        </g>
      )}

      {/* --------------------------------------------------------------- rack */}
      {g.rack && (
        <g stroke="#767C84" strokeWidth={5} strokeLinecap="round" fill="none">
          <line x1={g.rearX - 62} y1={g.axleY - g.wheelR - 26} x2={g.rearX + 62} y2={g.axleY - g.wheelR - 26} />
          <line x1={g.rearX + 58} y1={g.axleY - g.wheelR - 26} x2={g.rearX + 74} y2={g.axleY - 26} />
          <line x1={g.rearX - 52} y1={g.axleY - g.wheelR - 26} x2={g.seatTop[0] - 8} y2={g.seatTop[1] + 34} />
        </g>
      )}

      {/* ------------------------------------------------------------ fork/leg */}
      {g.cargo > 0 ? (
        // Short stub fork dropping from the front of the beam to the hub.
        <line
          x1={g.frontX + 26}
          y1={g.axleY - 52}
          x2={g.frontX}
          y2={g.axleY}
          stroke={darken(paint, 0.35)}
          strokeWidth={11}
          strokeLinecap="round"
        />
      ) : g.suspension ? (
        <g strokeLinecap="round" fill="none">
          {/* stanchion above, lowers below — the way a real fork reads */}
          <line
            x1={g.headBottom[0]}
            y1={g.headBottom[1]}
            x2={along(g.headBottom, [g.frontX, g.axleY], 0.52)[0]}
            y2={along(g.headBottom, [g.frontX, g.axleY], 0.52)[1]}
            stroke="#B9BEC4"
            strokeWidth={12}
          />
          <line
            x1={along(g.headBottom, [g.frontX, g.axleY], 0.44)[0]}
            y1={along(g.headBottom, [g.frontX, g.axleY], 0.44)[1]}
            x2={g.frontX}
            y2={g.axleY}
            stroke={darken(paint, 0.52)}
            strokeWidth={15}
          />
        </g>
      ) : (
        <path
          d={`M ${g.headBottom[0]} ${g.headBottom[1]}
              Q ${g.frontX - 26} ${g.axleY - 60} ${g.frontX} ${g.axleY}`}
          stroke={paint}
          strokeWidth={11}
          fill="none"
          strokeLinecap="round"
        />
      )}

      {/* -------------------------------------------------------------- frame */}
      {tubes(shade, 20)}
      {tubes(paint, 15)}
      {tubes(sheen, 3.5, 0.55)}

      {/* ------------------------------------------------------------ e-drive
          The battery sits *on* the down tube rather than beside it, so it
          reads as integrated hardware instead of a floating object. */}
      {g.battery &&
        (() => {
          const from = along(g.bb, g.headBottom, 0.16);
          const to = along(g.bb, g.headBottom, 0.84);
          return (
            <g strokeLinecap="round">
              <line
                x1={from[0]}
                y1={from[1]}
                x2={to[0]}
                y2={to[1]}
                stroke={darken(paint, 0.58)}
                strokeWidth={26}
              />
              <line
                x1={along(g.bb, g.headBottom, 0.24)[0]}
                y1={along(g.bb, g.headBottom, 0.24)[1]}
                x2={along(g.bb, g.headBottom, 0.76)[0]}
                y2={along(g.bb, g.headBottom, 0.76)[1]}
                stroke={lighten(paint, 0.25)}
                strokeWidth={4}
                opacity={0.35}
              />
            </g>
          );
        })()}
      {g.motor && (
        <g>
          <ellipse cx={g.bb[0] - 2} cy={g.bb[1] + 2} rx={31} ry={26} fill={darken(paint, 0.6)} />
          <ellipse cx={g.bb[0] - 6} cy={g.bb[1] - 2} rx={19} ry={15} fill="#454B52" opacity={0.55} />
        </g>
      )}

      {/* --------------------------------------------------------- chain guard */}
      {g.chainGuard ? (
        <g>
          {/* slim chain case rather than a full wedge — closer to how a
              Dutch-style guard actually looks in profile */}
          <path
            d={`M ${g.bb[0]} ${g.bb[1] - 14}
                L ${g.rearX + 26} ${g.axleY - 16}
                L ${g.rearX + 26} ${g.axleY + 12}
                L ${g.bb[0]} ${g.bb[1] + 14} Z`}
            fill={lighten(paint, 0.6)}
            stroke={shade}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <circle
            cx={g.bb[0]}
            cy={g.bb[1]}
            r={30}
            fill={lighten(paint, 0.6)}
            stroke={shade}
            strokeWidth={3}
          />
          <circle cx={g.bb[0]} cy={g.bb[1]} r={8} fill="#4A4F56" />
          <path
            d={`M ${g.bb[0]} ${g.bb[1]} L ${g.bb[0] + 8} ${g.bb[1] + 44}`}
            stroke="#3C4046"
            strokeWidth={7}
            strokeLinecap="round"
          />
          <rect x={g.bb[0] - 4} y={g.bb[1] + 42} width={30} height={8} rx={3} fill="#2C3036" />
        </g>
      ) : (
        <Drivetrain bb={g.bb} rearHub={[g.rearX, g.axleY]} />
      )}

      {/* ---------------------------------------------------- seatpost/saddle */}
      <line
        x1={g.seatTop[0]}
        y1={g.seatTop[1]}
        x2={g.saddle[0] + 6}
        y2={g.saddle[1] + 8}
        stroke="#3C4046"
        strokeWidth={11}
        strokeLinecap="round"
      />
      <Saddle x={g.saddle[0] + 6} y={g.saddle[1] + 4} scale={g.wheelR / 140} />

      {/* ------------------------------------------------------------- cockpit */}
      <line
        x1={g.headTop[0]}
        y1={g.headTop[1]}
        x2={g.bar[0]}
        y2={g.bar[1]}
        stroke="#3C4046"
        strokeWidth={12}
        strokeLinecap="round"
      />
      {g.barType === "drop" && (
        <path
          d={`M ${g.bar[0] - 14} ${g.bar[1] + 1}
              L ${g.bar[0] + 20} ${g.bar[1] - 3}
              q 20 1 19 20
              q -2 20 -24 22`}
          stroke="#2C3036"
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {g.barType === "flat" && (
        <line
          x1={g.bar[0] - 44}
          y1={g.bar[1] + 4}
          x2={g.bar[0] + 30}
          y2={g.bar[1] - 4}
          stroke="#2C3036"
          strokeWidth={11}
          strokeLinecap="round"
        />
      )}
      {g.barType === "swept" && (
        <path
          d={`M ${g.bar[0] + 26} ${g.bar[1] + 2}
              q -34 -14 -74 4
              q -18 8 -30 2`}
          stroke="#2C3036"
          strokeWidth={11}
          fill="none"
          strokeLinecap="round"
        />
      )}

      {/* e-bike display */}
      {g.battery && (
        <rect
          x={g.bar[0] - 34}
          y={g.bar[1] - 30}
          width={34}
          height={18}
          rx={4}
          fill="#2C3036"
          transform={`rotate(-8 ${g.bar[0] - 17} ${g.bar[1] - 21})`}
        />
      )}
    </svg>
  );
}

/**
 * Placeholder used by skeletons and empty states — same backdrop language,
 * no bicycle.
 */
export function BikeImagePlaceholder({ className }: { className?: string }) {
  return (
    <div
      className={className}
      style={{ background: "linear-gradient(160deg,#F4F2EE,#E6E1D8)" }}
      aria-hidden
    />
  );
}
