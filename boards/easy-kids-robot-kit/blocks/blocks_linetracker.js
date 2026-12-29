// =====================================================
// MBX Line Tracker blocks (up to 5 sensors: S1..S5 = A0..A4)
// Ported from the "Line Tracker" category of the EasyKids
// edition. Block type names are the same, so the blocks keep
// working in projects made with those names.
// Shown in the toolbox in the "Line Follower" category (after Gamepad).
// =====================================================
(function () {
  const R = (typeof rootPath !== "undefined") ? rootPath : "";
  const LF_ICON = `${R}/boards/easy-kids-robot-kit/images/line-follower.svg`;
  const COLOUR = "#00838F"; // Line Follower only (dark cyan, not used by any other category)
  const icon = () => ({ "type": "field_image", "src": LF_ICON, "width": 18, "height": 18, "alt": "*" });
  const num = (name) => ({ "type": "input_value", "name": name, "check": "Number" });
  const lineType = () => ({
    "type": "field_dropdown", "name": "MID",
    "options": [["Solid \u2500", "False"], ["Dashed ---", "True"]]
  });

  Blockly.defineBlocksWithJsonArray([
    // --- sensors & setup ---
    {
      "type": "linef_read",
      "message0": "%1 Show Sensors Values every %2 ms",
      "args0": [icon(), { "type": "field_number", "name": "DELAY", "value": 50, "min": 1, "max": 100000, "precision": 1 }],
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "tooltip": "Shows the line sensor values on the display, again and again (never stops). Use it to find the Min and Max values.",
      "helpUrl": ""
    },
    {
      "type": "linef_set_amount",
      "message0": "%1 Set Number of Sensors %2",
      "args0": [icon(), { "type": "field_dropdown", "name": "N", "options": [["3", "3"], ["4", "4"], ["5", "5"]] }],
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "tooltip": "5 = A0-A4, 4 = A1-A4, 3 = A2-A4 (same as EasyKids: uses the last pins). Put it before Set Min / Set Max.",
      "helpUrl": ""
    },
    {
      "type": "set_line_color",
      "message0": "%1 Line Mode:%2",
      "args0": [icon(), { "type": "field_dropdown", "name": "MODE", "options": [["Black  ", "BLACK"], ["White  ", "WHITE"]] }],
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "tooltip": "Black = black line on white floor. White = white line on black floor.",
      "helpUrl": ""
    },
    {
      "type": "linef_set_min",
      "message0": "%1 Set Min Values: S1 %2  S2 %3  S3 %4  S4 %5  S5 %6",
      "args0": [icon(), num("V0"), num("V1"), num("V2"), num("V3"), num("V4")],
      "inputsInline": true,
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "tooltip": "Lowest value of each sensor (0-4095)."
    },
    {
      "type": "linef_set_max",
      "message0": "%1 Set Max Values: S1 %2  S2 %3  S3 %4  S4 %5  S5 %6",
      "args0": [icon(), num("V0"), num("V1"), num("V2"), num("V3"), num("V4")],
      "inputsInline": true,
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "tooltip": "Highest value of each sensor (0-4095)."
    },

    // --- follow line ---
    {
      "type": "linef_follow_core",
      "message0": "%1 Follow Line %2(Continuous): Speed %3%, Kp %4 Kd %5",
      "args0": [icon(), lineType(), num("SPEED"), num("KP"), num("KD")],
      "inputsInline": true,
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "tooltip": "One step of line following. Put it inside a forever loop."
    },
    {
      "type": "linef_follow_time_core",
      "message0": "%1 Follow Line %2 for Time (Auto Stop): Speed %3%, Kp %4 Kd %5 Time %6 ms",
      "args0": [icon(), lineType(), num("SPEED"), num("KP"), num("KD"), num("TIME")],
      "inputsInline": true,
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "tooltip": "Follow the line for the given time, then stop."
    },
    {
      "type": "linef_cross_core",
      "message0": "%1 Follow Line %2 until Cross (Auto Stop): Speed %3%, Kp %4 Kd %5 Delay %6 ms",
      "args0": [icon(), lineType(), num("SPEED"), num("KP"), num("KD"), num("DELAY")],
      "inputsInline": true,
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "tooltip": "Follow the line until S1 and S5 both see a line (a cross), keep going for Delay ms, then stop."
    },
    {
      "type": "linef_90_dir_delay_core",
      "message0": "%1 Follow Line %2 90° %3(Auto Stop): Speed %4% Kp %5 Kd %6 Delay %7 ms",
      "args0": [
        icon(), lineType(),
        { "type": "field_dropdown", "name": "DIR", "options": [["Left", "LEFT"], ["Right", "RIGHT"]] },
        num("SPEED"), num("KP"), num("KD"), num("DELAY")
      ],
      "inputsInline": true,
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "tooltip": "Follow the line until the 2 outer sensors on the chosen side see a 90° branch, keep going for Delay ms, then stop."
    },
    {
      "type": "linef_turn_dir",
      "message0": "%1 Turn %2 to Line (Auto Stop): Speed %3%",
      "args0": [
        icon(),
        { "type": "field_dropdown", "name": "DIR", "options": [["Left \u2190", "LEFT"], ["Right \u2192", "RIGHT"]] },
        num("SPEED")
      ],
      "inputsInline": true,
      "previousStatement": null,
      "nextStatement": null,
      "colour": COLOUR,
      "tooltip": "Spin until the outer sensor on that side sees the line, then stop (gives up after 1.5 s)."
    },
    {
      "type": "linef_get_position",
      "message0": "%1 Get Position",
      "args0": [icon()],
      "output": "Number",
      "colour": COLOUR,
      "tooltip": "Line position 0-400 (200 = line in the middle)."
    },
  ]);
})();
