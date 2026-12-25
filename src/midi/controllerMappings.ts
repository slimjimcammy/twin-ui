// Maps "status data1" (hex) to the action names used by the deck visualizer.
// 14-bit knobs and faders send a coarse and a fine message. Only the coarse one
// is mapped: it already covers the full 0-127 range the visualizer draws.

export type ControllerMapping = Record<string, string>;

const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");

const forBothDecks = (
  build: (deck: "deck1" | "deck2", channel: number) => ControllerMapping
): ControllerMapping => ({ ...build("deck1", 0), ...build("deck2", 1) });

const pads = (status: number, firstNote: number, prefix: string) =>
  Object.fromEntries(
    Array.from({ length: 8 }, (_, i) => [
      `${hex(status)} ${hex(firstNote + i)}`,
      `${prefix}_${i + 1}`,
    ])
  );

// Layout shared by the Pioneer DDJ-FLX4 and DDJ-SB3.
const pioneerBase: ControllerMapping = {
  ...forBothDecks((deck, ch) => {
    const note = hex(0x90 + ch);
    const cc = hex(0xb0 + ch);
    return {
      [`${note} 0B`]: `${deck}_play`,
      [`${note} 0C`]: `${deck}_cue`,
      [`${note} 3F`]: `${deck}_shift`,
      [`${note} 54`]: `${deck}_headphones_cue`,
      [`${note} 58`]: `${deck}_sync`,
      [`${cc} 00`]: `${deck}_tempo_fader`,
      [`${cc} 04`]: `${deck}_trim_knob`,
      [`${cc} 07`]: `${deck}_high_eq_knob`,
      [`${cc} 0B`]: `${deck}_mid_eq_knob`,
      [`${cc} 0F`]: `${deck}_low_eq_knob`,
      [`${cc} 13`]: `${deck}_volume_fader`,
      [`${cc} 21`]: `${deck}_jog_ring_turn`,
      [`${cc} 22`]: `${deck}_jog_platter_turn`,
      [`${cc} 23`]: `${deck}_jog_platter_turn`,
    };
  }),
  "B6 17": "deck1_filter_knob",
  "B6 18": "deck2_filter_knob",
  "B6 1F": "crossfader",
};

// Checked against the open-source Mixxx mapping for the DDJ-FLX4.
const ddjFlx4: ControllerMapping = {
  ...pioneerBase,
  ...forBothDecks((deck, ch) => {
    const note = hex(0x90 + ch);
    return {
      [`${note} 10`]: `${deck}_loop_in`,
      [`${note} 11`]: `${deck}_loop_out`,
      [`${note} 4D`]: `${deck}_reloop`,
    };
  }),
  ...pads(0x97, 0x00, "deck1_hot_cue"),
  ...pads(0x99, 0x00, "deck2_hot_cue"),
  "B4 02": "fx_level_knob",
  "94 47": "fx_on_button",
  "95 47": "fx_on_button",
};

// From DJtech's backend/midi_mapping.py.
const ddjSb3: ControllerMapping = {
  ...pioneerBase,
  ...forBothDecks((deck, ch) => {
    const note = hex(0x90 + ch);
    return {
      [`${note} 14`]: `${deck}_auto_loop`,
      [`${note} 50`]: `${deck}_reloop`,
      [`${note} 61`]: `${deck}_loop_in`,
      [`${note} 62`]: `${deck}_loop_out`,
    };
  }),
  ...pads(0x97, 0x00, "deck1_hot_cue"),
  ...pads(0x98, 0x00, "deck2_hot_cue"),
};

// From DJtech's backend/midi_mapping.py.
const dj505: ControllerMapping = {
  ...forBothDecks((deck, ch) => {
    const note = hex(0x90 + ch);
    const cc = hex(0xb0 + ch);
    const pad = hex(0x94 + ch);
    return {
      [`${note} 00`]: `${deck}_play`,
      [`${note} 01`]: `${deck}_cue`,
      [`${note} 02`]: `${deck}_sync`,
      [`${note} 1B`]: `${deck}_headphones_cue`,
      [`${cc} 06`]: `${deck}_jog_turn`,
      [`${cc} 09`]: `${deck}_tempo_fader`,
      [`${cc} 16`]: `${deck}_trim_knob`,
      [`${cc} 17`]: `${deck}_high_eq_knob`,
      [`${cc} 18`]: `${deck}_mid_eq_knob`,
      [`${cc} 19`]: `${deck}_low_eq_knob`,
      [`${cc} 1A`]: `${deck}_filter_knob`,
      [`${cc} 1C`]: `${deck}_volume_fader`,
      [`${pad} 32`]: `${deck}_loop_active`,
      [`${pad} 33`]: `${deck}_reloop`,
      [`${pad} 38`]: `${deck}_loop_in`,
      [`${pad} 39`]: `${deck}_loop_out`,
      ...pads(0x94 + ch, 0x14, `${deck}_pad`),
    };
  }),
  "BF 08": "crossfader",
};

const CONTROLLERS = [
  { match: /FLX-?4/i, name: "Pioneer DDJ-FLX4", mapping: ddjFlx4 },
  { match: /SB3/i, name: "Pioneer DDJ-SB3", mapping: ddjSb3 },
  { match: /DJ-?505/i, name: "Roland DJ-505", mapping: dj505 },
];

export const SUPPORTED_CONTROLLERS = CONTROLLERS.map((c) => c.name).join(", ");

export function findController(inputName: string | null | undefined) {
  return CONTROLLERS.find((c) => c.match.test(inputName ?? ""));
}
