Blockly.JavaScript.forBlock['serial_begin'] = function (block) {
    var value_baud = Blockly.JavaScript.valueToCode(block, 'baud', javascript.Order.ATOMIC);

    var code = `Serial.begin(${value_baud});\n`;
    return code;
};

Blockly.JavaScript.forBlock['serial_print'] = function (block) {
    var value_text = Blockly.JavaScript.valueToCode(block, 'text', javascript.Order.ATOMIC);

    var code = `Serial.print(${value_text});\n`;
    return code;
};

Blockly.JavaScript.forBlock['serial_println'] = function (block) {
    var value_text = Blockly.JavaScript.valueToCode(block, 'text', javascript.Order.ATOMIC);

    var code = `Serial.println(${value_text});\n`;
    return code;
};

Blockly.JavaScript.forBlock['serial_set_timeout'] = function (block) {
    var value_timeout = Blockly.JavaScript.valueToCode(block, 'timeout', javascript.Order.ATOMIC);

    var code = `Serial.setTimeout(${value_timeout});\n`;
    return code;
};

Blockly.JavaScript.forBlock['serial_available'] = function (block) {
    var code = "Serial.available()";
    return [code, Blockly.JavaScript.ORDER_NONE];
};

Blockly.JavaScript.forBlock['serial_read_string'] = function (block) {
    var code = 'Serial.readString()';
    return [code, Blockly.JavaScript.ORDER_NONE];
};

Blockly.JavaScript.forBlock['serial_read_number_float'] = function (block) {
    var code = 'Serial.parseFloat()';
    return [code, Blockly.JavaScript.ORDER_NONE];
};

Blockly.JavaScript.forBlock['serial_read_number'] = function (block) {
    var code = 'Serial.parseInt()';
    return [code, Blockly.JavaScript.ORDER_NONE];
};

// Without "Serial begin" the board sends nothing and the terminal stays empty.
// When a program uses Serial but has no "Serial begin" block, it is added to setup().
// 115200 = the speed of the terminal
(function () {
    const JS = Blockly.JavaScript;
    const finish = JS.finish;
    JS.finish = function (code) {
        const hasBegin = text => /\bSerial\.begin\(/.test(text);
        const needsBegin = text => /\bSerial\.\w+\(/.test(text) && !hasBegin(text);
        const parts = [code, ...Object.values(this.definitions_ || {})]; // definitions_ = functions
        if (!hasBegin(code) && parts.some(needsBegin)) {
            code = code.replace("void setup() {\n", start => start + "  Serial.begin(115200);  // for the terminal\n");
        }
        return finish.call(this, code);
    };
})();
