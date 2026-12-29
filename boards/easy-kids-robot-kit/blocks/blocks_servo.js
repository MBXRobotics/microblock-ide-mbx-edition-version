Blockly.defineBlocksWithJsonArray([
  {
    "type": "external_servo",
    "message0": "servo %1 set angle %2 °",
    "args0": [
      {
        "type": "field_dropdown",
        "name": "ch",
        "options": [
          ["SV1", "SV1"], ["SV2", "SV2"], ["SV3", "SV3"], ["SV4", "SV4"], ["SV5", "SV5"]
        ]
      },
      {
        "type": "input_value",
        "name": "angle",
        "check": "Number"
      }
    ],
    "inputsInline": true,
    "previousStatement": null,
    "nextStatement": null,
    "colour": "#00AA00",
    "tooltip": "Servo SV1-SV4 = header PWM0-PWM3, SV5 = PWM4. Angle 0-180.",
    "helpUrl": ""
  }
]);
