import type { ControllerMapping } from "./controllerMappings";

// DDJ-SB3 MIDI message list E2. Shifted pads use the next eight notes
// on the same channel, unlike the FLX4's separate SHIFT channels.
export const sb3Modes = [
  "hot_cue",
  "fx_fade",
  "pad_scratch",
  "sampler",
  "beat_jump",
  "roll",
  "slicer",
  "trans",
];
const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");
export function sb3Mapping(base: ControllerMapping) {
  const map: ControllerMapping = {
    ...base,
    "B6 08": "master_volume_knob",
    "B6 0D": "headphone_level",
    "96 5B": "master_headphones_cue",
    "96 78": "shift_master_headphones_cue",
    "B6 40": "browse_knob_turn",
    "B6 64": "shift_browse_knob_turn",
    "96 41": "browse_knob_click",
    "96 42": "shift_browse_knob_click",
    "96 46": "deck1_load",
    "96 47": "deck2_load",
    "96 58": "deck1_shift_load",
    "96 59": "deck2_shift_load",
  };
  for (const ch of [0, 1]) {
    const deck = "deck" + (ch + 1) + "_";
    const notes: ControllerMapping = {
      "47": "shift_play",
      "48": "shift_cue",
      "5C": "shift_sync",
      "36": "jog_touch",
      "67": "shift_jog_touch",
      "1A": "key_lock",
      "60": "shift_key_lock",
      "17": "vinyl",
      "40": "shift_vinyl",
      "72": "layer",
      "73": "shift_layer",
      "14": "auto_loop",
      "50": "reloop",
      "12": "loop_half",
      "61": "loop_in",
      "13": "loop_double",
      "62": "loop_out",
      "68": "shift_headphones_cue",
      "66": "fader_start",
      "51": "fader_sync",
      "52": "fader_return",
    };
    for (const [key, action] of Object.entries(notes))
      map["9" + ch + " " + key] = deck + action;
    map["B" + ch + " 1F"] = deck + "shift_jog_platter_turn";
    map["B" + ch + " 26"] = deck + "shift_jog_ring_turn";
    map["B" + ch + " 05"] = deck + "shift_tempo_fader";
    for (let i = 0; i < 3; i++) {
      map["9" + (4 + ch) + " " + hex(71 + i)] = deck + "fx_button_" + i;
      map["9" + (4 + ch) + " " + hex(99 + i)] = deck + "shift_fx_button_" + i;
      map["B" + (4 + ch) + " " + hex(2 + i * 2)] = deck + "fx_knob_" + i;
    }
    map["B" + (4 + ch) + " 12"] = deck + "fx_knob_shift";
    sb3Modes.forEach((mode, i) => {
      const name = i === 0 ? mode : "sb3_" + mode;
      map["9" + ch + " " + hex([27, 30, 32, 34, 105, 107, 109, 110][i])] =
        deck + "pad_" + name + "_mode";
      for (let pad = 0; pad < 8; pad++)
        for (const shift of [0, 1]) {
          map["9" + (7 + ch) + " " + hex(16 * i + 8 * shift + pad)] =
            deck + (shift ? "shift_" : "") + name + "_" + (pad + 1);
        }
    });
  }
  for (const [key, action] of Object.entries(map)) {
    const [status, cc] = key.split(" ");
    const n = parseInt(cc, 16);
    if (status.startsWith("B") && n < 32 && !action.includes("jog"))
      map[status + " " + hex(n + 32)] = action + "_lsb";
  }
  return map;
}
