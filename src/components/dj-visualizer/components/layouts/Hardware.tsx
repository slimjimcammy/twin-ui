import Dial from "./Dial";
import { type Props, at, key, label, unit } from "./hardwareControls";
export default function Hardware({ state, update, active, recent }: Props) {
  const m = state.mixer;
  const mix = (patch: Partial<typeof m>) =>
    update((s) => ({ ...s, mixer: { ...s.mixer, ...patch } }));
  function side(n: 1 | 2) {
    const id = `deck${n}` as const,
      ch = `channel${n}` as const,
      d = state[id],
      c = m[ch];
    const deck = (patch: Partial<typeof d>) =>
      update((s) => ({ ...s, [id]: { ...s[id], ...patch } }));
    const channel = (patch: Partial<typeof c>) =>
      update((s) => ({
        ...s,
        mixer: { ...s.mixer, [ch]: { ...s.mixer[ch], ...patch } },
      }));
    const dx = n === 1 ? 0 : 1338,
      cx = n === 1 ? 940 : 1110;
    const hit = (a: string) => recent.has(id + "_" + a);
    const name = "Deck " + n + " ";
    return (
      <div key={n}>
        <div className="wing" style={{ left: unit(dx) }}>
          {["IN", "OUT", "4 BEAT/EXIT", "CUE / LOOP", "− MASTER"].map((t, i) =>
            label([98, 207, 316, 468, 614][i], 85, t),
          )}
          {["IN ADJ", "OUT ADJ", "ACTIVE", "DEL", "MEMORY", "TEMPO RANGE"].map(
            (t, i) =>
              label([98, 207, 316, 424, 514, 614][i], 179, t, 12, "boxed"),
          )}
          {label(468, 113, "CALL", 14)}
          {label(468, 157, "½×    LOOP    2×", 12)}
          {key(
            98,
            132,
            62,
            62,
            name + "Loop in",
            "",
            "round amber",
            d.loopIn || hit("loop_in"),
            () => deck({ loopIn: !d.loopIn }),
          )}
          {key(
            207,
            132,
            62,
            62,
            name + "Loop out",
            "",
            "round amber",
            d.loopOut || hit("loop_out"),
            () => deck({ loopOut: !d.loopOut }),
          )}
          {key(
            316,
            132,
            44,
            44,
            name + "4 beat / exit",
            "",
            "round",
            d.loopExit || hit("reloop"),
            () => deck({ loopExit: !d.loopExit }),
          )}
          {key(
            422,
            132,
            40,
            40,
            name + "Half loop",
            "◀",
            "round",
            hit("loop_half"),
          )}
          {key(
            513,
            132,
            40,
            40,
            name + "Double loop",
            "▶",
            "round",
            hit("loop_double"),
          )}
          {key(
            614,
            132,
            52,
            52,
            name + "Sync",
            <>
              BEAT
              <br />
              SYNC
            </>,
            "round ring",
            d.sync || hit("sync"),
            () => deck({ sync: !d.sync }),
          )}
          {label(135, 268, "− SEARCH +", 13, "boxed search")}
          <Dial
            x={351}
            y={492}
            name={name + "Jog wheel"}
            kind="platter"
            value={d.jogRotation}
            change={(jogRotation) => deck({ jogRotation })}
            lit={d.touched || active.has(`${id}.jog`)}
          />
          {label(97, 752, "SHIFT", 14, "boxed")}
          {key(
            97,
            789,
            40,
            42,
            name + "Shift",
            "",
            "",
            d.shift ||
              hit("shift") ||
              [...recent].some((a) => a.startsWith(id + "_shift_")),
            () => deck({ shift: !d.shift }),
          )}
          {key(
            97,
            904,
            110,
            110,
            name + "Cue",
            "CUE",
            "round transport",
            d.cue || hit("cue"),
            () => deck({ cue: !d.cue }),
          )}
          {key(
            97,
            1023,
            110,
            110,
            name + "Play / pause",
            "▶ / Ⅱ",
            "round transport play",
            d.playing || hit("shift_play"),
            () => deck({ playing: !d.playing }),
          )}
          {label(97, 1093, "PLAY/PAUSE")}
          {["HOT CUE", "PAD FX1", "BEAT JUMP", "SAMPLER"].map((mode, i) => {
            const x = 214 + i * 94;
            return (
              <div key={mode}>
                {key(
                  x,
                  853,
                  78,
                  30,
                  name + mode,
                  mode,
                  "outline-key",
                  d.mode === i ||
                    hit(
                      "pad_" +
                        ["hot_cue", "fx_fade", "beat_jump", "sampler"][i] +
                        "_mode",
                    ),
                  () => deck({ mode: i + (d.shift ? 4 : 0) }),
                )}
                {label(
                  x,
                  882,
                  ["KEYBOARD", "PAD FX2", "BEAT LOOP", "KEY SHIFT"][i],
                  12,
                  d.mode === i + 4 ? "boxed selected-mode" : "boxed",
                )}
              </div>
            );
          })}
          {d.pads.map((on, i) =>
            key(
              214 + (i % 4) * 94,
              951 + Math.floor(i / 4) * 94,
              85,
              85,
              name + "Pad " + (i + 1),
              "",
              "pad-key",
              on || hit("pad_" + (i + 1)),
              () => deck({ pads: d.pads.map((p, j) => (i === j ? !p : p)) }),
            ),
          )}
          <Dial
            name={name + "Tempo"}
            kind="pitch"
            x={614}
            y={917}
            value={d.tempo}
            change={(tempo) => deck({ tempo })}
            lit={active.has(`${id}.tempo`)}
          />
          {label(614, 1093, "TEMPO")}
          {["−", "0", "+"].map((s, i) => label(558, 790 + i * 127, s, 18))}
        </div>
        {key(
          n === 1 ? 887 : 1163,
          89,
          68,
          34,
          name + "Load",
          "",
          "",
          hit("load"),
        )}
        {label(n === 1 ? 887 : 1163, 63, "LOAD")}
        {label(
          n === 1 ? 887 : 1163,
          120,
          n === 1 ? "● / ●" : "VIEW",
          12,
          "boxed",
        )}
        {(["trim", "high", "mid", "low", "filter"] as const).map((k, i) => {
          const y = 178 + i * 104;
          return (
            <div key={k}>
              {label(cx, y - 42, ["TRIM", "HI", "MID", "LOW", "CFX"][i])}
              {label(cx - 39, y + 40, i === 4 ? "LOW" : i ? "−26" : "−∞", 13)}
              {label(cx + 39, y + 40, i === 4 ? "HI" : i ? "+6" : "+9", 13)}
              <Dial
                x={cx}
                y={y}
                name={name + k}
                value={c[k]}
                change={(v) => channel({ [k]: v })}
                lit={active.has(`${ch}.${k}`)}
              />
            </div>
          );
        })}
        {key(
          cx,
          700,
          68,
          33,
          name + "Headphone cue",
          "CUE",
          "outline-key",
          c.cue || hit("headphones_cue"),
          () => channel({ cue: !c.cue }),
        )}
        {label(cx, 744, String(n), 28)}
        <Dial
          x={cx}
          y={874}
          name={name + "Volume"}
          kind="volume"
          value={c.volume}
          change={(volume) => channel({ volume })}
          lit={
            active.has(`${ch}.volume`) ||
            hit("fader_start") ||
            hit("fader_return")
          }
        />
      </div>
    );
  }
  return (
    <div className="hardware" role="group" aria-label="DDJ-FLX4">
      {[697, 860, 1188, 1351].map((x) => (
        <i
          key={x}
          className="seam"
          style={at(x, 580, 3, x === 697 || x === 1351 ? 1120 : 856)}
        />
      ))}
      {side(1)}
      {side(2)}
      {label(780, 157, "PERFORMANCE", 13)}
      {label(780, 173, "DJ CONTROLLER", 13)}
      {label(780, 196, "DDJ-FLX4", 23)}
      {label(780, 238, "◈ rekordbox", 21)}
      {label(780, 273, "serato", 22)}
      {key(
        1024,
        74,
        76,
        76,
        "Browse",
        <i
          className="browse-mark"
          style={{ transform: "rotate(" + m.browse * 15 + "deg)" }}
        />,
        "round transport",
        Array.from(recent).some((a) => a.includes("browse")),
      )}
      {label(1024, 126, "BACK", 12, "boxed")}
      {label(1024, 231, "MIDI", 13)}
      <i
        className={"midi-light" + (recent.size ? " receiving" : "")}
        style={at(1024, 246, 22, 7)}
      />
      {recent.has("android_stereo") &&
        label(1024, 272, m.stereo ? "STEREO" : "MONO", 12)}
      {[1006, 1044].map((x) => (
        <div key={x}>
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className="meter" style={at(x, 314 + i * 36, 10, 28)} />
          ))}
        </div>
      ))}
      {label(1025, 998, "Pioneer DJ", 29, "brand")}
      <Dial
        x={1025}
        y={1074}
        name="Crossfader"
        kind="cross"
        value={m.crossfader}
        change={(crossfader) => mix({ crossfader })}
        lit={active.has("mixer.crossfader")}
      />
      {label(781, 333, "MIC LEVEL")}
      {label(781, 669, "Ω MIX")}
      {label(781, 790, "Ω LEVEL")}
      <Dial
        x={781}
        y={385}
        name="Mic level"
        lit={recent.has("mic_level")}
        value={m.mic}
        change={(v) => mix({ mic: v })}
      />
      <Dial
        x={781}
        y={721}
        name="Headphone mix"
        value={m.headphones}
        change={(headphones) => mix({ headphones })}
        lit={active.has("mixer.headphones")}
      />
      <Dial
        x={781}
        y={833}
        name="Headphone level"
        lit={recent.has("headphone_level")}
        value={m.level}
        change={(v) => mix({ level: v })}
      />
      {key(
        781,
        594,
        54,
        54,
        "Smart CFX",
        <>
          SMART
          <br />
          CFX
        </>,
        "round ring",
        m.cfx || recent.has("shift_smart_cfx"),
        () => mix({ cfx: !m.cfx }),
      )}
      {label(781, 640, "FX SELECT", 12, "boxed")}
      {key(
        781,
        954,
        54,
        54,
        "Smart fader",
        <>
          SMART
          <br />
          FADER
        </>,
        "round ring",
        m.smart || recent.has("shift_smart_fader"),
        () => mix({ smart: !m.smart }),
      )}
      {label(1267, 126, "MASTER LEVEL")}
      <Dial
        x={1267}
        y={178}
        name="Master level"
        value={m.master}
        change={(master) => mix({ master })}
        lit={active.has("mixer.master")}
      />
      {key(
        1267,
        281,
        68,
        33,
        "Master cue",
        "CUE",
        "",
        m.masterCue || recent.has("master_headphones_cue"),
        () => mix({ masterCue: !m.masterCue }),
      )}
      {label(1267, 387, "BEAT FX", 20)}
      {label(1267, 458, "1   2   1&2")}
      {key(
        1267,
        490,
        76,
        34,
        "FX channel",
        ["· · ·", "◉ · ·", "· ◉ ·", "· · ◉"][m.fxRoute],
        "",
        false,
        () => mix({ fxRoute: (m.fxRoute % 3) + 1 }),
      )}
      {label(1267, 569, "FX SELECT", 14)}
      {key(
        1267,
        594,
        68,
        33,
        "FX select",
        "▼",
        "",
        m.fxSelect || recent.has("fx_select"),
        () => mix({ fxSelect: !m.fxSelect }),
      )}
      {label(1267, 674, "BEAT")}
      {key(1236, 700, 47, 33, "Beat down", "◀", "", recent.has("beat_down"))}
      {key(1298, 700, 47, 33, "Beat up", "▶", "", recent.has("beat_up"))}
      {label(1236, 730, "AUTO", 12, "boxed")}
      {label(1298, 730, "TAP", 12, "boxed")}
      {label(1267, 782, "LEVEL/DEPTH")}
      <Dial
        x={1267}
        y={833}
        name="FX depth"
        value={m.fxLevel}
        change={(fxLevel) => mix({ fxLevel })}
        lit={active.has("mixer.fxLevel")}
      />
      {label(1229, 872, "MIN", 13)}
      {label(1305, 872, "MAX", 13)}
      {label(1267, 907, "ON / OFF")}
      {key(
        1267,
        954,
        60,
        60,
        "FX on / off",
        "",
        "round amber",
        m.fxOn || recent.has("fx_on_button"),
        () => mix({ fxOn: !m.fxOn }),
      )}
      {label(1267, 1007, "RELEASE FX", 12, "boxed")}
    </div>
  );
}
