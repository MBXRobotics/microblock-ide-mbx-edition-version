// =====================================================
// MBX Line Follower generators (3-5 sensors)
// Same Python code as the EasyKids edition (generators_linefollower.js).
// Only changed for MBX:
//   - sensor pins: S1..S5 = A0..A4 = GPIO 26, 27, 25, 14, 13
//   - up to 5 sensors ("Set Number of Sensors" 3, 4 or 5; default 5)
//   - motor: MBX motor driver (4 motors, same motor.wheel(M1, M2, M3, M4) as EasyKids)
//   - display: EasyKids board.display -> MBX TFT display (mbx_tft)
//   - all line code is uploaded as its own file, mbx_line.py
//     (keeps main.py small, like the other MBX drivers)
// =====================================================
function lfEnsureDefs() {
  // MBX motor driver -> mbx_motor.py (gives "motor")
  if (typeof ensureMotorAPI === 'function') ensureMotorAPI();

  Blockly.Python.definitions_['from_machine_import_pin'] = 'from machine import Pin';
  Blockly.Python.definitions_['from_machine_import_adc'] = 'from machine import ADC';
  Blockly.Python.definitions_['import_time'] = 'import time';

  Blockly.Python.definitions_['mbx_line_api'] =
`# ===== MBX Line Follower (same code as EasyKids) =====
from mbx_motor import motor

# 1) globals
NumSensor   = 5
_ALL_PINS   = [26, 27, 25, 14, 13]   # S1..S5 = A0..A4
Pin_Setup   = _ALL_PINS[-NumSensor:]

Sensor_Min  = [10]   * NumSensor
Sensor_Max  = [4000] * NumSensor

invertedLine = False

KP = 0.0
KD = 0.0
setPoint     = (NumSensor - 1) * 100 // 2
lastPosition = (NumSensor - 1) * 100 // 2

errors = 0.0
output = 0.0
derivative = 0.0
previous_error = float(setPoint)

# 2) helpers + adcRead(cache) + getPostion()
def clamp(x, lo, hi):
    return lo if x < lo else (hi if x > hi else x)

def map_range(x, in_min, in_max, out_min, out_max):
    if in_max == in_min:
        return out_min
    return (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min

_adc_cache = {}
def adcRead(analog_pin):
    adc = _adc_cache.get(analog_pin)
    if adc is None:
        adc = ADC(Pin(analog_pin))
        adc.atten(ADC.ATTN_11DB)
        adc.width(ADC.WIDTH_12BIT)
        _adc_cache[analog_pin] = adc
    return adc.read()

def _fix_len(arr, n, fill):
    arr = list(arr)
    if len(arr) >= n:
        return arr[:n]
    return arr + [fill] * (n - len(arr))

def sensorNum(num, pins=None):
    global NumSensor, Pin_Setup, setPoint, lastPosition, Sensor_Min, Sensor_Max, previous_error
    num = int(num)
    NumSensor = num
    base = _ALL_PINS if pins is None else list(pins)
    if len(base) < NumSensor:
        raise ValueError("Not enough pins for NumSensor")

    Pin_Setup = base[-NumSensor:]
    _adc_cache.clear()
    Sensor_Min  = _fix_len(Sensor_Min, NumSensor, 10)
    Sensor_Max  = _fix_len(Sensor_Max, NumSensor, 4000)
    setPoint     = (NumSensor - 1) * 100 // 2
    lastPosition = (NumSensor - 1) * 100 // 2
    previous_error = float(setPoint)

def setPins(pins):
    global Pin_Setup
    Pin_Setup = list(pins)[-NumSensor:]
    _adc_cache.clear()

def setSensorMin(*vals):
    global Sensor_Min
    if len(vals) == 1 and isinstance(vals[0], (list, tuple)):
        vals = vals[0]
    Sensor_Min = _fix_len(vals, NumSensor, 10)

def setSensorMax(*vals):
    global Sensor_Max
    if len(vals) == 1 and isinstance(vals[0], (list, tuple)):
        vals = vals[0]
    Sensor_Max = _fix_len(vals, NumSensor, 4000)

def whiteLine():
    global invertedLine
    invertedLine = True

def blackLine():
    global invertedLine
    invertedLine = False

def _readline_core(off_line_to_middle=False):
    global lastPosition
    onLine = 0
    avg = 0.0
    sumw = 0.0
    for i in range(NumSensor):
        raw = adcRead(Pin_Setup[i])
        v = map_range(raw, Sensor_Min[i], Sensor_Max[i], 1, 100)
        v = clamp(v, 1, 100)
        if invertedLine:
            v = 101 - v
        if v < 50:
            onLine = 1
            avg  += v * (i * 100)
            sumw += v
    mid = ((NumSensor - 1) * 100) / 2.0
    if onLine == 0:
        if off_line_to_middle:
            lastPosition = ((NumSensor - 1) * 100) / 2.0
        else:
            if invertedLine:
                lastPosition = (NumSensor - 1) * 100 if lastPosition >= mid else 0
            else:
                lastPosition = 0 if lastPosition <= mid else (NumSensor - 1) * 100
    else:
                lastPosition = (avg / sumw)
    return int(round(((NumSensor - 1) * 100) - lastPosition))

def readline():
    return _readline_core(off_line_to_middle=False)

def readline2():
    return _readline_core(off_line_to_middle=True)

def lineFollow(min_speed, iKP, iKD, use_middle_on_offline=False):
    global KP, KD, errors, derivative, output, previous_error, setPoint
    KP = iKP
    KD = iKD

    pos = readline2() if use_middle_on_offline else readline()
    errors = pos - setPoint
    derivative = errors - previous_error
    output = (KP * errors) + (KD * derivative)
    previous_error = errors

    left  = int(clamp(min_speed - output, -100, 100))
    right = int(clamp(min_speed + output, -100, 100))
    motor.wheel(left, left, right, right)

def _is_line(idx):
    raw = adcRead(Pin_Setup[idx])
    v = map_range(raw, Sensor_Min[idx], Sensor_Max[idx], 1, 100)
    v = clamp(v, 1, 100)
    if invertedLine:
        v = 101 - v
    return v < 50

# 3) follow the line until a cross, then keep going for delay_ms
def lineFollowCrossDelay(setSpeed, iKP, iKD, delay_ms, use_middle_on_offline=False):
    left_idx  = 0
    right_idx = NumSensor - 1

    seen = 0
    while True:
        if _is_line(left_idx) and _is_line(right_idx):
            seen += 1
        else:
            seen = 0
        if seen >= 2:
            break
        lineFollow(setSpeed, iKP, iKD, use_middle_on_offline)

    t0 = time.ticks_ms()
    while time.ticks_diff(time.ticks_ms(), t0) < delay_ms:
        lineFollow(setSpeed, iKP, iKD, use_middle_on_offline)

    motor.wheel(0, 0, 0, 0)

# 4) follow until a 90 degree branch on the chosen side, then delay_ms
def lineFollow90DirDelay(setSpeed, iKP, iKD, delay_ms, left=True, use_middle_on_offline=False):
    # choose two outer sensors on the chosen side
    if left:
        idx0 = 0
        idx1 = 1 if NumSensor >= 2 else 0
    else:
        idx0 = NumSensor - 1
        idx1 = NumSensor - 2 if NumSensor >= 2 else NumSensor - 1

    seen = 0
    while True:
        if _is_line(idx0) and _is_line(idx1):
            seen += 1
        else:
            seen = 0
        if seen >= 2:
            break
        lineFollow(setSpeed, iKP, iKD, use_middle_on_offline)

    t0 = time.ticks_ms()
    while time.ticks_diff(time.ticks_ms(), t0) < delay_ms:
        lineFollow(setSpeed, iKP, iKD, use_middle_on_offline)

    motor.wheel(0, 0, 0, 0)

# 5) turn until the edge sensor sees the line
def lineFollowTurnDir(speedM, left=True, timeout_ms=1500):
    target_idx = 0 if left else (NumSensor - 1)

    # initial kick
    if left:
        motor.wheel(-speedM, -speedM,  speedM,  speedM)
    else:
        motor.wheel( speedM,  speedM, -speedM, -speedM)
    time.sleep_ms(70)

    t0 = time.ticks_ms()
    seen = 0
    while True:
        if _is_line(target_idx):
            seen += 1
        else:
            seen = 0
        if seen >= 2:
            break
        if time.ticks_diff(time.ticks_ms(), t0) > timeout_ms:
            break
        if left:
            motor.wheel(-speedM, -speedM,  speedM,  speedM)
        else:
            motor.wheel( speedM,  speedM, -speedM, -speedM)
        time.sleep_ms(5)

    motor.wheel(0, 0, 0, 0)

# 6) show the sensor values on the display (never stops)
def read_sensor_loop(delay_ms):
    from mbx_tft import display, color_hex
    FONT = display.FONT_SUPERMARKET_20
    COLOR_LABEL = color_hex('#ffffffff')
    COLOR_TITLE = color_hex('#F81F')
    COLOR_BG    = color_hex('#000000')
    LABEL_X = 10
    VAL_X   = 140
    Y_START = 45
    Y_STEP  = 30

    if hasattr(display, 'clear'):
        display.clear()
    elif hasattr(display, 'fill'):
        display.fill(COLOR_BG)
    display.text('Read Sensor 1 - {}'.format(NumSensor), LABEL_X, 20, COLOR_TITLE, FONT)
    for i in range(NumSensor):
        y = Y_START + i*Y_STEP
        display.text('Sensor({}) ='.format(i+1), LABEL_X, y, COLOR_LABEL, FONT)

    prev_str = [''] * NumSensor

    while True:
        for i in range(NumSensor):
            y = Y_START + i*Y_STEP
            v = adcRead(Pin_Setup[i])
            s = str(v)
            if prev_str[i]:
                display.text(prev_str[i], VAL_X, y, COLOR_BG, FONT)
            display.text(s, VAL_X, y, COLOR_LABEL, FONT)
            prev_str[i] = s

        if hasattr(display, 'flush'):
            display.flush()
        time.sleep_ms(delay_ms)
`;
  // upload as its own file (keeps main.py small)
  if (typeof mbxToModule === "function") mbxToModule('mbx_line_api', 'mbx_line', ['from_machine_import_pin', 'from_machine_import_adc', 'import_time']);
}

// ----------------- BLOCK GENERATORS -----------------

Blockly.Python['linef_set_amount'] = function (block) {
  lfEnsureDefs();
  const n = Number(block.getFieldValue('N')) || 5;
  return `sensorNum(${n})\n`;
};

Blockly.Python['set_line_color'] = function (block) {
  lfEnsureDefs();
  const mode = block.getFieldValue('MODE');
  if (mode === 'WHITE') {
    return `whiteLine()\n`;
  } else {
    return `blackLine()\n`;
  }
};

// setSensorMin (5 sensors)
Blockly.Python['linef_set_min'] = function (block) {
  lfEnsureDefs();
  const s0 = Blockly.Python.valueToCode(block, 'V0', Blockly.Python.ORDER_ATOMIC) || '0';
  const s1 = Blockly.Python.valueToCode(block, 'V1', Blockly.Python.ORDER_ATOMIC) || '0';
  const s2 = Blockly.Python.valueToCode(block, 'V2', Blockly.Python.ORDER_ATOMIC) || '0';
  const s3 = Blockly.Python.valueToCode(block, 'V3', Blockly.Python.ORDER_ATOMIC) || '0';
  const s4 = Blockly.Python.valueToCode(block, 'V4', Blockly.Python.ORDER_ATOMIC) || '0';
  return `setSensorMin([${s0}, ${s1}, ${s2}, ${s3}, ${s4}])\n`;
};

// setSensorMax (5 sensors)
Blockly.Python['linef_set_max'] = function (block) {
  lfEnsureDefs();
  const s0 = Blockly.Python.valueToCode(block, 'V0', Blockly.Python.ORDER_ATOMIC) || '4095';
  const s1 = Blockly.Python.valueToCode(block, 'V1', Blockly.Python.ORDER_ATOMIC) || '4095';
  const s2 = Blockly.Python.valueToCode(block, 'V2', Blockly.Python.ORDER_ATOMIC) || '4095';
  const s3 = Blockly.Python.valueToCode(block, 'V3', Blockly.Python.ORDER_ATOMIC) || '4095';
  const s4 = Blockly.Python.valueToCode(block, 'V4', Blockly.Python.ORDER_ATOMIC) || '4095';
  return `setSensorMax([${s0}, ${s1}, ${s2}, ${s3}, ${s4}])\n`;
};

Blockly.Python['linef_get_position'] = function (block) {
  lfEnsureDefs();
  return [`readline()`, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['linef_follow_core'] = function (block) {
  lfEnsureDefs();
  const speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '20';
  const kp    = Blockly.Python.valueToCode(block, 'KP',    Blockly.Python.ORDER_ATOMIC) || '0.8';
  const kd    = Blockly.Python.valueToCode(block, 'KD',    Blockly.Python.ORDER_ATOMIC) || '0.5';
  // MID dropdown: "Solid ─" = "False", "Dashed ---" = "True"
  const useMiddleOnOffline = (block.getFieldValue('MID') === 'True') ? 'True' : 'False';
  return `lineFollow(${speed}, ${kp}, ${kd}, ${useMiddleOnOffline})\n`;
};

Blockly.Python['linef_follow_time_core'] = function (block) {
  lfEnsureDefs();
  const speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '20';
  const kp    = Blockly.Python.valueToCode(block, 'KP',    Blockly.Python.ORDER_ATOMIC) || '0.8';
  const kd    = Blockly.Python.valueToCode(block, 'KD',    Blockly.Python.ORDER_ATOMIC) || '0.5';
  const timeMs= Blockly.Python.valueToCode(block, 'TIME',  Blockly.Python.ORDER_ATOMIC) || '1000';
  const useMiddleOnOffline = (block.getFieldValue('MID') === 'True') ? 'True' : 'False';
  return `start_time = time.ticks_ms()
while time.ticks_diff(time.ticks_ms(), start_time) < ${timeMs}:
    lineFollow(${speed}, ${kp}, ${kd}, ${useMiddleOnOffline})
motor.wheel(0, 0, 0, 0)
`;
};

Blockly.Python['linef_cross_core'] = function (block) {
  lfEnsureDefs();
  const speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '20';
  const kp    = Blockly.Python.valueToCode(block, 'KP',    Blockly.Python.ORDER_ATOMIC) || '0.8';
  const kd    = Blockly.Python.valueToCode(block, 'KD',    Blockly.Python.ORDER_ATOMIC) || '0.5';
  const delay = Blockly.Python.valueToCode(block, 'DELAY', Blockly.Python.ORDER_ATOMIC) || '300';
  const useMiddleOnOffline = (block.getFieldValue('MID') === 'True') ? 'True' : 'False';
  return `lineFollowCrossDelay(${speed}, ${kp}, ${kd}, ${delay}, ${useMiddleOnOffline})\n`;
};

Blockly.Python['linef_90_dir_delay_core'] = function (block) {
  lfEnsureDefs();
  const dir    = block.getFieldValue('DIR') || 'LEFT';
  const speed  = Blockly.Python.valueToCode(block, 'SPEED',  Blockly.Python.ORDER_ATOMIC) || '20';
  const kp     = Blockly.Python.valueToCode(block, 'KP',     Blockly.Python.ORDER_ATOMIC) || '0.8';
  const kd     = Blockly.Python.valueToCode(block, 'KD',     Blockly.Python.ORDER_ATOMIC) || '0.5';
  const delay  = Blockly.Python.valueToCode(block, 'DELAY',  Blockly.Python.ORDER_ATOMIC) || '300';
  const useMiddleOnOffline = (block.getFieldValue('MID') === 'True') ? 'True' : 'False';
  const leftFlag = (dir === 'LEFT') ? 'True' : 'False';
  return `lineFollow90DirDelay(${speed}, ${kp}, ${kd}, ${delay}, left=${leftFlag}, use_middle_on_offline=${useMiddleOnOffline})\n`;
};

// TURN until edge sensor sees line (directional)
Blockly.Python['linef_turn_dir'] = function (block) {
  lfEnsureDefs();
  const dir   = block.getFieldValue('DIR') || 'LEFT';
  const speed = Blockly.Python.valueToCode(block, 'SPEED', Blockly.Python.ORDER_ATOMIC) || '30';
  const leftFlag = (dir === 'LEFT') ? 'True' : 'False';
  return `lineFollowTurnDir(${speed}, left=${leftFlag})\n`;
};

Blockly.Python['linef_read'] = function (block) {
  lfEnsureDefs();
  // MBX TFT display -> mbx_tft.py (used by read_sensor_loop)
  if (typeof ensureDisplayAPI === 'function') ensureDisplayAPI();
  const delayMs = block.getFieldValue('DELAY') || '50';
  return `read_sensor_loop(${delayMs})\n`;
};
