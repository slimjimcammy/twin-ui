import type { ControllerMapping } from "./controllerMappings";

// AlphaTheta DDJ-FLX4 MIDI Message List E1, sections 1–5. MIDI-IN only.
export const modes = [
  "hot_cue",
  "pad_fx_1",
  "beat_jump",
  "sampler",
  "keyboard",
  "pad_fx_2",
  "beat_loop",
  "key_shift",
];
const hex = (v: number) => v.toString(16).padStart(2, "0").toUpperCase();

export function flx4Mapping(base: ControllerMapping): ControllerMapping {
  const map: ControllerMapping = {
    ...base,
    "94 10": "fx_route_1",
    "94 11": "fx_route_1_off",
    "95 10": "fx_route_2_off",
    "95 11": "fx_route_2",
    "94 63": "fx_select",
    "94 64": "shift_fx_select",
    "94 4A": "beat_down",
    "94 66": "shift_beat_down",
    "94 4B": "beat_up",
    "94 6B": "shift_beat_up",
    "B4 02": "fx_level_knob",
    "94 47": "fx_on_button",
    "95 47": "fx_on_button",
    "94 43": "shift_fx_on_button",
    "95 43": "shift_fx_on_button",
    "B6 08": "master_volume_knob",
    "96 63": "master_headphones_cue",
    "96 78": "shift_master_headphones_cue",
    "B6 05": "mic_level",
    "96 00": "smart_cfx",
    "96 08": "shift_smart_cfx",
    "B6 0C": "headphone_mix_knob",
    "B6 0D": "headphone_level",
    "96 01": "smart_fader",
    "96 09": "shift_smart_fader",
    "96 6D": "android_stereo",
    "B6 40": "browse_knob_turn",
    "B6 64": "shift_browse_knob_turn",
    "96 41": "browse_knob_click",
    "96 42": "shift_browse_knob_click",
    "96 46": "deck1_load",
    "96 68": "deck1_shift_load",
    "96 47": "deck2_load",
    "96 7A": "deck2_shift_load",
  };
  for (const ch of [0, 1]) {
    const deck = "deck" + (ch + 1) + "_";
    const notes: ControllerMapping = {
      "0E": "shift_play",
      "48": "shift_cue",
      "36": "jog_touch",
      "67": "shift_jog_touch",
      "10": "loop_in",
      "4C": "shift_loop_in",
      "11": "loop_out",
      "4E": "shift_loop_out",
      "4D": "reloop",
      "50": "shift_reloop",
      "51": "loop_half",
      "3E": "shift_loop_half",
      "53": "loop_double",
      "3D": "shift_loop_double",
      "5C": "sync_long",
      "60": "shift_sync",
      "68": "shift_headphones_cue",
      // E1 assigns the same notes to channel and crossfader starts. No position is encoded.
      "66": "fader_start",
      "52": "fader_return",
    };
    for (const [note, action] of Object.entries(notes))
      map[`9${ch} ${note}`] = deck + action;
    map[`B${ch} 29`] = deck + "shift_jog_platter_turn";
    modes.forEach((mode, i) => {
      const modeNote = [0x1b, 0x1e, 0x20, 0x22, 0x69, 0x6b, 0x6d, 0x6f][i];
      map[`9${ch} ${hex(modeNote)}`] = deck + "pad_" + mode + "_mode";
      for (const shift of [0, 1]) {
        for (let pad = 0; pad < 8; pad++) {
          map[hex(0x97 + 2 * ch + shift) + " " + hex(16 * i + pad)] =
            deck + (shift ? "shift_" : "") + mode + "_" + (pad + 1);
        }
      }
    });
  }
  // Each absolute knob/fader has a fine CC 32 above its coarse CC.
  // Jog and browse are relative, outside the coarse range.
  for (const [address, action] of Object.entries(map)) {
    const [status, cc] = address.split(" ");
    const n = parseInt(cc, 16);
    if (status.startsWith("B") && n < 32)
      map[status + " " + hex(n + 32)] = action + "_lsb";
  }
  return map;
}
