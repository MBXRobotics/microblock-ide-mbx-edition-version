// =====================================================
// MBX RabbitGo motors + PCA9685 driver
// New board (schematic 2026-12-20):
//   4 motors, each on a TB67H450 driver, controlled by a
//   PCA9685 at I2C 0x41 (SDA 21, SCL 22).
//   Motor n (1..4): IN1 = channel (n-1)*2, IN2 = IN1 + 1
//   (M1 = PWM00/01, M2 = PWM02/03, M3 = PWM04/05, M4 = PWM06/07)
//   M1, M2 = left side   M3, M4 = right side
// Works the same way as the MBXRabbitGo Arduino library.
// =====================================================

// ---- PCA9685 (shared by motors and servos) -> mbx_pca.py ----
function ensurePCA9685API() {
  Blockly.Python.definitions_['import_machine_pin_i2c'] = 'from machine import Pin, I2C';
  Blockly.Python.definitions_['import_time'] = 'import time';

  Blockly.Python.definitions_['mbx_pca9685_api'] =
`# ===== MBX PCA9685 driver (I2C 16-channel PWM chip) =====
I2C_SDA = 21
I2C_SCL = 22

class PCA9685:
    def __init__(self, addr, freq):
        self.addr = addr
        self.ok = False
        self.prescale = 121
        try:
            self.i2c = I2C(0, scl=Pin(I2C_SCL), sda=Pin(I2C_SDA), freq=400000)
            if addr not in self.i2c.scan():
                print("MBX: no chip at I2C address", hex(addr), "- check the board power and SDA/SCL")
                return
            self._w(0x00, 0x80)          # MODE1: restart
            time.sleep_ms(10)
            self.set_freq(freq)
            self.ok = True
        except Exception as e:
            print("MBX: I2C error", e)

    def _w(self, reg, val):
        self.i2c.writeto_mem(self.addr, reg, bytes([val & 0xFF]))

    def set_freq(self, freq):
        prescale = int(25000000 / (4096 * freq) + 0.5) - 1
        prescale = max(3, min(255, prescale))
        old = self.i2c.readfrom_mem(self.addr, 0x00, 1)[0] & 0x6F
        self._w(0x00, old | 0x10)        # sleep
        self._w(0xFE, prescale)          # set prescale
        self._w(0x00, old)               # wake up
        time.sleep_ms(5)
        self._w(0x00, old | 0xA0)        # restart + auto increment
        self.prescale = prescale

    def set_pwm(self, ch, on, off):
        if not self.ok:
            return
        try:
            self.i2c.writeto_mem(self.addr, 0x06 + 4 * ch,
                                 bytes([on & 0xFF, on >> 8, off & 0xFF, off >> 8]))
        except:
            pass

    # same as Adafruit setPin(): val 0..4095, invert = LOW for val/4095 of the time
    def set_pin(self, ch, val, invert=False):
        val = max(0, min(4095, int(val)))
        if invert:
            if val == 0:
                self.set_pwm(ch, 4096, 0)     # fully on
            elif val == 4095:
                self.set_pwm(ch, 0, 4096)     # fully off
            else:
                self.set_pwm(ch, 0, 4095 - val)
        else:
            if val == 4095:
                self.set_pwm(ch, 4096, 0)
            elif val == 0:
                self.set_pwm(ch, 0, 4096)
            else:
                self.set_pwm(ch, 0, val)

    # pulse length in microseconds (servos)
    def write_us(self, ch, us):
        ticks = int(us * 25 / (self.prescale + 1))
        self.set_pwm(ch, 0, max(0, min(4095, ticks)))
`;
  if (typeof mbxToModule === "function") mbxToModule('mbx_pca9685_api', 'mbx_pca', ['import_machine_pin_i2c', 'import_time']);
}

function ensureMotorAPI() {
  ensurePCA9685API();
  Blockly.Python.definitions_['import_time'] = 'import time';

  Blockly.Python.definitions_['mbx_motor_api_minimal'] =
`# ===== MBX Motor API (4 motors, PCA9685 at 0x41) =====
from mbx_pca import PCA9685

MOTOR_ADDR = 0x41
MOTOR_FREQ = 100

_pca_motor = PCA9685(MOTOR_ADDR, MOTOR_FREQ)
_motor_invert = [False, False, False, False]

def motor_at(num, speed):
    # num 1..4, speed -100..100 (minus = backward)
    try:
        num = int(num)
        speed = int(float(speed))
    except:
        return
    if num < 1 or num > 4:
        return
    speed = max(-100, min(100, speed))
    if _motor_invert[num - 1]:
        speed = -speed
    in1 = (num - 1) * 2
    in2 = in1 + 1
    duty = abs(speed) * 4095 // 100
    # hold one input HIGH, PWM the other (0 = brake)
    high = in1 if speed < 0 else in2
    pwm  = in2 if speed < 0 else in1
    _pca_motor.set_pin(high, 4095)
    _pca_motor.set_pin(pwm, duty, True)

def _drive(m1, m2, m3, m4):
    motor_at(1, m1)
    motor_at(2, m2)
    motor_at(3, m3)
    motor_at(4, m4)

def _abs_int(v):
    try:
        return abs(int(float(v)))
    except:
        return 0

class _Motor:
    def _wait(self, t):
        try:
            t = float(t)
        except:
            t = 0
        if t > 0:
            time.sleep(t)
            self.stop()

    def forward(self, speed, t=0):
        s = _abs_int(speed); _drive(s, s, s, s); self._wait(t)

    def backward(self, speed, t=0):
        s = _abs_int(speed); _drive(-s, -s, -s, -s); self._wait(t)

    def turn_left(self, speed, t=0):
        s = _abs_int(speed); _drive(0, 0, s, s); self._wait(t)

    def turn_right(self, speed, t=0):
        s = _abs_int(speed); _drive(s, s, 0, 0); self._wait(t)

    def spin_left(self, speed, t=0):
        s = _abs_int(speed); _drive(-s, -s, s, s); self._wait(t)

    def spin_right(self, speed, t=0):
        s = _abs_int(speed); _drive(s, s, -s, -s); self._wait(t)

    def slide_left(self, speed, t=0):     # mecanum wheels
        s = _abs_int(speed); _drive(-s, s, s, -s); self._wait(t)

    def slide_right(self, speed, t=0):    # mecanum wheels
        s = _abs_int(speed); _drive(s, -s, -s, s); self._wait(t)

    def stop(self):
        _drive(0, 0, 0, 0)

    # M1..M4 power -100..100 (same as EasyKids motor.wheel)
    def wheel(self, m1, m2, m3, m4):
        _drive(m1, m2, m3, m4)

    # old 2-wheel block: left side (M1, M2) and right side (M3, M4)
    def set_wheel(self, left, right):
        _drive(left, left, right, right)

    def invert(self, num, on=True):
        if 1 <= int(num) <= 4:
            _motor_invert[int(num) - 1] = bool(on)

    def move(self, direction, power, t=0):
        if direction == FORWARD:
            self.forward(power, t)
        elif direction == BACKWARD:
            self.backward(power, t)
        elif direction == TURN_LEFT:
            self.turn_left(power, t)
        elif direction == TURN_RIGHT:
            self.turn_right(power, t)
        elif direction == SPIN_LEFT:
            self.spin_left(power, t)
        elif direction == SPIN_RIGHT:
            self.spin_right(power, t)
        elif direction == SLIDE_LEFT:
            self.slide_left(power, t)
        elif direction == SLIDE_RIGHT:
            self.slide_right(power, t)
        else:
            self.stop()

# Direction constants (dropdown values like motor.FORWARD)
FORWARD = 0
BACKWARD = 1
TURN_LEFT = 2
TURN_RIGHT = 3
SPIN_LEFT = 4
SPIN_RIGHT = 5
SLIDE_LEFT = 6
SLIDE_RIGHT = 7

motor = _Motor()
motor.stop()
`;
  // upload this driver as its own file (keeps main.py small)
  if (typeof mbxToModule === "function") mbxToModule('mbx_motor_api_minimal', 'mbx_motor', ['import_time']);
}

// ----------------- BLOCK GENERATORS -----------------

Blockly.Python['motor_forward'] = function(block) {
  ensureMotorAPI();
  const speed = Blockly.Python.valueToCode(block, 'speed', Blockly.Python.ORDER_ATOMIC) || '0';
  const t = Blockly.Python.valueToCode(block, 'time', Blockly.Python.ORDER_ATOMIC) || '0';
  return `motor.forward(${speed}, ${t})\n`;
};

Blockly.Python['motor_backward'] = function(block) {
  ensureMotorAPI();
  const speed = Blockly.Python.valueToCode(block, 'speed', Blockly.Python.ORDER_ATOMIC) || '0';
  const t = Blockly.Python.valueToCode(block, 'time', Blockly.Python.ORDER_ATOMIC) || '0';
  return `motor.backward(${speed}, ${t})\n`;
};

Blockly.Python['motor_turn_left'] = function(block) {
  ensureMotorAPI();
  const speed = Blockly.Python.valueToCode(block, 'speed', Blockly.Python.ORDER_ATOMIC) || '0';
  const t = Blockly.Python.valueToCode(block, 'time', Blockly.Python.ORDER_ATOMIC) || '0';
  return `motor.turn_left(${speed}, ${t})\n`;
};

Blockly.Python['motor_turn_right'] = function(block) {
  ensureMotorAPI();
  const speed = Blockly.Python.valueToCode(block, 'speed', Blockly.Python.ORDER_ATOMIC) || '0';
  const t = Blockly.Python.valueToCode(block, 'time', Blockly.Python.ORDER_ATOMIC) || '0';
  return `motor.turn_right(${speed}, ${t})\n`;
};

Blockly.Python['motor_spin_left'] = function(block) {
  ensureMotorAPI();
  const speed = Blockly.Python.valueToCode(block, 'speed', Blockly.Python.ORDER_ATOMIC) || '0';
  const t = Blockly.Python.valueToCode(block, 'time', Blockly.Python.ORDER_ATOMIC) || '0';
  return `motor.spin_left(${speed}, ${t})\n`;
};

Blockly.Python['motor_spin_right'] = function(block) {
  ensureMotorAPI();
  const speed = Blockly.Python.valueToCode(block, 'speed', Blockly.Python.ORDER_ATOMIC) || '0';
  const t = Blockly.Python.valueToCode(block, 'time', Blockly.Python.ORDER_ATOMIC) || '0';
  return `motor.spin_right(${speed}, ${t})\n`;
};

Blockly.Python['motor_stop'] = function(block) {
  ensureMotorAPI();
  return `motor.stop()\n`;
};

// motor_move block (dropdown direction + power)
// Dropdown values are like "motor.FORWARD"; Python constants are FORWARD, ...
Blockly.Python['motor_move'] = function(block) {
  ensureMotorAPI();
  let dir = block.getFieldValue('move') || 'motor.FORWARD';
  dir = dir.replace(/^motor\./, ''); // "motor.FORWARD" -> "FORWARD"
  const power = Blockly.Python.valueToCode(block, 'speed', Blockly.Python.ORDER_ATOMIC) || '0';
  return `motor.move(${dir}, ${power}, 0)\n`;
};

// motor_wheel block: M1..M4
// Old projects saved the 2-motor version (only M1, M2): then
// M1 = left side, M2 = right side, so they still drive the same way.
Blockly.Python['motor_wheel'] = function(block) {
  ensureMotorAPI();
  const s1 = Blockly.Python.valueToCode(block, 'speed1', Blockly.Python.ORDER_ATOMIC) || '0';
  const s2 = Blockly.Python.valueToCode(block, 'speed2', Blockly.Python.ORDER_ATOMIC) || '0';
  const s3 = Blockly.Python.valueToCode(block, 'speed3', Blockly.Python.ORDER_ATOMIC);
  const s4 = Blockly.Python.valueToCode(block, 'speed4', Blockly.Python.ORDER_ATOMIC);
  if (!s3 && !s4) return `motor.set_wheel(${s1}, ${s2})\n`;
  return `motor.wheel(${s1}, ${s2}, ${s3 || '0'}, ${s4 || '0'})\n`;
};
