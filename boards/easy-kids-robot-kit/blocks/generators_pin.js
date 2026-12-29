
'use strict';
function ensureMBXPinAPI() {
  Blockly.Python.definitions_['from_machine_import_pin'] = 'from machine import Pin';
  Blockly.Python.definitions_['from_machine_import_adc'] = 'from machine import ADC';

  Blockly.Python.definitions_['mbx_pin_api'] =
`# ===== MBX Pin API (ESP32 MicroPython) =====
# MBX RabbitGo (schematic 2026-12-20), digital and analog:
A0 = D0 = 26
A1 = D1 = 27
A2 = D2 = 25
A3 = D3 = 14
A4 = D4 = 13
VR = 35        # knob (input only)
A5 = 36       # input only (J8)
A6 = 39       # input only (J9)

_adc_pins = {}

def analog(pin):
    gpio = int(pin)
    adc = _adc_pins.get(gpio)
    if adc is None:
        adc = ADC(Pin(gpio))
        adc.atten(ADC.ATTN_11DB)
        adc.width(ADC.WIDTH_12BIT)
        _adc_pins[gpio] = adc
    return adc.read()

def digitalOpen(pin, state):
    gpio = int(pin)
    _adc_pins.pop(gpio, None)
    Pin(gpio, Pin.OUT).value(1 if int(state) else 0)

def digitalIn(pin):
    gpio = int(pin)
    _adc_pins.pop(gpio, None)
    return Pin(gpio, Pin.IN).value()

def digitalIn_Pullup(pin):
    gpio = int(pin)
    _adc_pins.pop(gpio, None)
    return Pin(gpio, Pin.IN, Pin.PULL_UP).value()
`;
  // upload this driver as its own file (keeps main.py small)
  if (typeof mbxToModule === "function") mbxToModule('mbx_pin_api', 'mbx_pin', ['from_machine_import_pin', 'from_machine_import_adc']);
}

/* ---------- Generators (original block names kept) ---------- */

Blockly.Python['pin_digital_write'] = function (block) {
  ensureMBXPinAPI();
  const pin = block.getFieldValue('pin');
  const value = Blockly.Python.valueToCode(block, 'value', Blockly.Python.ORDER_ATOMIC) || '0';
  return `digitalOpen(${pin}, ${value})\n`;
};

Blockly.Python['pin_digital_read'] = function (block) {
  ensureMBXPinAPI();
  const pin = block.getFieldValue('pin');
  return [`digitalIn(${pin})`, Blockly.Python.ORDER_NONE];
};

Blockly.Python['pin_analog_read'] = function (block) {
  ensureMBXPinAPI();
  const pin = block.getFieldValue('pin');
  return [`analog(${pin})`, Blockly.Python.ORDER_NONE];
};

Blockly.Python['pin_analog_write'] = function (block) {
  Blockly.Python.definitions_['from_machine_import_pin'] = 'from machine import Pin';
  Blockly.Python.definitions_['from_machine_import_pwm'] = 'from machine import PWM';

  const functionName = Blockly.Python.provideFunction_(
    'pwmWrite',
    [
      'def ' + Blockly.Python.FUNCTION_NAME_PLACEHOLDER_ + '(pin, duty):',
      '  pwm = PWM(Pin(pin))',
      '  pwm.freq(1000)',
      '  pwm.duty_u16(int(duty / 1023 * 65535))'
    ]
  );

  const pin = block.getFieldValue('pin');
  const value = Blockly.Python.valueToCode(block, 'value', Blockly.Python.ORDER_ATOMIC) || '0';
  return `${functionName}(${pin}, ${value})\n`;
};

// Blockly.Python['pin_pulse_in'] = function (block) {
//   Blockly.Python.definitions_['from_machine_import_pin'] = 'from machine import Pin';
//   Blockly.Python.definitions_['from_machine_import_time_pulse_us'] =
//     'from machine import time_pulse_us';

//   const level = block.getFieldValue('value') === "HIGH" ? "1" : "0";
//   const pin = block.getFieldValue('pin');
//   const timeout = Blockly.Python.valueToCode(block, 'timeout', Blockly.Python.ORDER_ATOMIC) || '0';

//   return [`time_pulse_us(Pin(${pin}, Pin.IN), ${level}, ${timeout})`, Blockly.Python.ORDER_NONE];
// };
