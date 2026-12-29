/* global Blockly */
// MBX RabbitGo I/O pins (schematic 2026-12-20)
// A0/D0 = GPIO26, A1/D1 = GPIO27, A2/D2 = GPIO25, A3/D3 = GPIO14, A4/D4 = GPIO13
// A5 = GPIO36, A6 = GPIO39 = input only (J8 / J9), VR = GPIO35 (knob)

(function () {
  const OUT_PINS = [
    ["D0", "26"], ["D1", "27"], ["D2", "25"], ["D3", "14"], ["D4", "13"]
  ];
  const DIGITAL_IN_PINS = [
    ["D0", "26"], ["D1", "27"], ["D2", "25"], ["D3", "14"], ["D4", "13"]
  ];
  const ANALOG_PINS = [
    ["A0", "26"], ["A1", "27"], ["A2", "25"], ["A3", "14"], ["A4", "13"],
    ["A5", "36"], ["A6", "39"], ["VR", "35"]
  ];

  Blockly.defineBlocksWithJsonArray([
    {
      "type": "pin_digital_write",
      "message0": "digitalWrite %1 to pin %2",
      "args0": [
        { "type": "input_value", "name": "value", "check": ["Boolean", "Number"] },
        { "type": "field_dropdown", "name": "pin", "options": OUT_PINS }
      ],
      "inputsInline": true,
      "previousStatement": null,
      "nextStatement": null,
      "colour": "#1f5053",
      "tooltip": "D0 = GPIO26, D1 = GPIO27, D2 = GPIO25, D3 = GPIO14, D4 = GPIO13"
    },
    {
      "type": "pin_digital_read",
      "message0": "digitalRead pin %1",
      "args0": [
        { "type": "field_dropdown", "name": "pin", "options": DIGITAL_IN_PINS }
      ],
      "output": ["Number", "Boolean"],
      "inputsInline": true,
      "colour": "#1f5053",
      "tooltip": "D0 = GPIO26, D1 = GPIO27, D2 = GPIO25, D3 = GPIO14, D4 = GPIO13"
    },
    {
      "type": "pin_analog_read",
      "message0": "analogRead pin %1",
      "args0": [
        { "type": "field_dropdown", "name": "pin", "options": ANALOG_PINS }
      ],
      "output": "Number",
      "inputsInline": true,
      "colour": "#1f5053",
      "tooltip": "Read analog value 0-4095. A0 = GPIO26, A1 = GPIO27, A2 = GPIO25, A3 = GPIO14, A4 = GPIO13, A5 = GPIO36, A6 = GPIO39, VR = knob. Note: A0-A4 cannot read analog while WiFi is on."
    },
    {
      "type": "pin_analog_write",
      "message0": "analogWritePWM %1 to pin %2",
      "args0": [
        { "type": "input_value", "name": "value", "check": "Number" },
        { "type": "field_dropdown", "name": "pin", "options": OUT_PINS }
      ],
      "inputsInline": true,
      "previousStatement": null,
      "nextStatement": null,
      "colour": "#1f5053",
      "tooltip": "PWM 0-1023. D0 = GPIO26, D1 = GPIO27, D2 = GPIO25, D3 = GPIO14, D4 = GPIO13"
    },
  ]);
})();
