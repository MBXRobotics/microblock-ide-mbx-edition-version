Blockly.Events.disableOrphansCustom = function (event) {
    if (event.type == Blockly.Events.MOVE ||
        event.type == Blockly.Events.CREATE) {
        if (!event.workspaceId) {
            return;
        }
        var workspace = Blockly.Workspace.getById(event.workspaceId);
        var block = workspace.getBlockById(event.blockId);
        if (block) {
            if (!workspace.isDragging()) {
                let block_is_valid = false;

                const valid_top_block = [
                    "controls_on_start",
                    "controls_forever_no_connect",
                    "procedures_defnoreturn",
                    "procedures_defreturn",
                    "procedures_mutatorcontainer",
                    "procedures_mutatorarg",
                ];

                if (valid_top_block.indexOf(block.type) >= 0) {
                    block_is_valid = true;
                } else {
                    // Find parent block
                    let parent = block.getParent();
                    // console.log("first parent", block.type, parent);
                    while (parent) {
                        // console.log("loop parent", block.type, parent.type);
                        if (valid_top_block.indexOf(parent.type) >= 0) {
                            block_is_valid = true;
                            break;
                        }
                        parent = parent.getParent();
                    }
                }

                // Enable / Disable block
                block.setEnabled(block_is_valid);
                var children = block.getDescendants(false);
                for (var i = 0, child; (child = children[i]); i++) {
                    child.setEnabled(block_is_valid);
                }
            }
        }
    }
};

addBoard({
    id: "easy-kids-robot-kit",
    name: "MBXRobotBoard",
    description: "",
    image: "images/mbx.jpeg",
    tags: [
        "ESP32",
        "MBX",
        "Robot",
        "IoT"
    ],
    chip: "ESP32",
    script: [

        "../kidbright32/js/field_dotmatrix.js",
        "../kidbright32/js/field_note.js",
        "../kidbright32/js/sound.js",
        "js/field_bitmap_rgb.js",

    ],
    css: [
        "../kidbright32/css/field_dotmatrix.css",
        "../kidbright32/css/field_note.css",
        "css/field_bitmap_rgb.css",
    ],
    blocks: [
        "blocks/mbx_modules.js", // drivers as separate files (small main.py) - keep FIRST
        "blocks/blocks_tft.js",
        "blocks/blocks_motor.js",
        "blocks/blocks_servo.js",
        "blocks/blocks_switch.js",
        "blocks/blocks_sensor.js",
        "blocks/blocks_buzzer.js",
        "blocks/blocks_pin.js",
        "blocks/blocks_rgbled.js",
        "blocks/blocks_gamepad.js",
        "blocks/blocks_advanced.js",
        "blocks/blocks_color.js",
        "blocks/blocks_display.js", // add display blocks


        "blocks/generators_tft.js",
        "blocks/generators_motor.js",
        "blocks/generators_servo.js",
        "../kidbright32/blocks/generators_switch.js",
        "blocks/generators_sensor.js",
        "blocks/generators_buzzer.js",
        "blocks/generators_pin.js",
        "blocks/generators_rgbled.js",
        "blocks/generators_gamepad.js",
        "blocks/generators_display.js",// add display generators
        "../kidbright32/blocks/generators_avanced.js",
        "blocks/blocks_serial_uart.js",
        "blocks/generators_serial_uart.js",
        "blocks/blocks_linetracker.js", // Line Follower category (5 sensors)
        "blocks/generators_linetracker.js",

        "blocks/block_style.js", // icons on blocks (EasyKids look) - keep LAST
    ],
    examples: [
        "UART",
        {
            name: "UART loopback test (wire A0 to A1)",
            files: "examples/uart-loopback",
        },
    ],
    modules: [],
    firmware: [
        {
            // name: "MicroPython (Gamepad) for EasyKids Robot Kit v1.2.0-dirty",
            name: "MBX_JoyController",
            path: "firmware/MicroPython.for.MBX.Robot.Kit.v1.2.0-dirty-2.bin",
            version: "v1.2.0-dirty",
            date: "2023-09-15",
            board: "MBX Robot Kit",
            cpu: "ESP32"
        },
        {
            // name: "MicroPython (No Gamepad) for EasyKids Robot Kit V1.9.1-5-g79adb87da-dirty",
            name: "MBX_Standard",
            path: "firmware/MicroPython.for.MBX.Robot.Kit.v1.2.0-dirty-3-no-bluepad.bin",
            version: "v1.2.0-dirty",
            date: "2023-07-22",
            board: "MBX Robot Kit",
            cpu: "ESP32"
        },
        /* {
            name: "MicroPython for EasyKids Robot Kit V1.9.1-1-g441167767-dirty",
            path: "firmware/MicroPython.for.EasyKids.Robot.Kit.V1.9.1-1-g441167767-dirty.bin",
            version: "V1.9.1-1-g441167767-dirty",
            date: "2023-04-19",
            board: "EasyKids Robot Kit",
            cpu: "ESP32"
        }, */
    ],
    usb: [
        {
            vendorId: "1A86",
            productId: "55D4"
        }
    ],
    autoCompletion: {},
    defaultCode: `
        <xml>
            <block type="controls_on_start" x="0" y="0">
                <next>
                    <block type="controls_forever_no_connect"></block>
                </next>
            </block>
        </xml>
    `,
    onLoad: async (workspace, board) => {
        workspace.addChangeListener(Blockly.Events.disableOrphansCustom);
    },
    onDispose: async (workspace, board) => {
        workspace.removeChangeListener(Blockly.Events.disableOrphansCustom);
    },
    level: [
        {
            name: "Beginner",
            description: "",
            icon: "../kidbright32/images/puzzle.png",
            blocks: [
                {
                    name: "Moving",
                    icon: `images/tire.png`,
                    color: "#28B463",
                    blocks: [
                        {
                            xml: `
                                <block type="motor_forward">
                                    <value name="speed">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                    <value name="time">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="motor_backward">
                                    <value name="speed">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                    <value name="time">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="motor_turn_left">
                                    <value name="speed">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                    <value name="time">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="motor_turn_right">
                                    <value name="speed">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                    <value name="time">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="motor_spin_left">
                                    <value name="speed">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                    <value name="time">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="motor_spin_right">
                                    <value name="speed">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                    <value name="time">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="motor_move">
                                    <value name="speed">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="motor_wheel">
                                    <value name="speed1">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                    <value name="speed2">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                    <value name="speed3">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                    <value name="speed4">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        "motor_stop",
                        {
                            xml: '<label text="Servo"></label>',
                        },
                        {
                            xml: `
                                <block type="external_servo">
                                    <value name="angle">
                                        <shadow type="math_number">
                                            <field name="NUM">90</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                    ]
                },

                {
                    name: "Dot Display",
                    icon: `../kidbright32/images/matrix.png`,
                    color: "#e64c3c",
                    blocks: [
                        "display_custom", // LED 16x8 show [picture] - first
                        {
                            xml: `
                                <block type="display_show">
                                    <value name="value">
                                        <shadow type="text">
                                            <field name="TEXT">12</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="display_scroll">
                                    <value name="value">
                                        <shadow type="text">
                                            <field name="TEXT">Hello!</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                               <block type="display_firework">
  <value name="speed">
    <shadow type="math_number">
      <field name="NUM">60</field>
    </shadow>
  </value>
</block>

                            `
                        },
                        {
                            xml: `
<block type="display_rainfall">
  <value name="frames">
    <shadow type="math_number">
      <field name="NUM">80</field>
    </shadow>
  </value>
  <value name="speed">
    <shadow type="math_number">
      <field name="NUM">60</field>
    </shadow>
  </value>
</block>
`
                        },
                          
                        {
                            xml: `
                               <block type="display_dot_at">
                               <value name="x"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
                              <value name="y"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
                             </block>
                            `
                        },

                        "display_arrow",

                        // ===== From KidBright32 Display =====
                        {
                            xml: `
                                <block type="display_show4x8">
                                    <value name="value">
                                        <shadow type="math_number">
                                            <field name="NUM">1234</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="display_left_show">
                                    <value name="value">
                                        <shadow type="math_number">
                                            <field name="NUM">12</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="display_right_show">
                                    <value name="value">
                                        <shadow type="math_number">
                                            <field name="NUM">12</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="display_plot">
                                    <value name="value">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        // "matrix dot at (x, y) turn on/off" removed from the toolbox
                        // (display_dot_show / display_dot_hide still work in old projects)

                        "display_clear",
                    ]
                },
                // add
                {
                    name: "Display",
                    icon: `../ttgo-t-display/images/display.png`,
                    color: "#e64c3c",
                    blocks: [
                        {
                            xml: `
                                <block type="display_draw_text">
                                    <value name="text">
                                        <shadow type="text">
                                            <field name="TEXT">Hello!</field>
                                        </shadow>
                                    </value>
                                    <value name="x">
                                        <shadow type="math_number">
                                            <field name="NUM">60</field>
                                        </shadow>
                                    </value>
                                    <value name="y">
                                        <shadow type="math_number">
                                            <field name="NUM">60</field>
                                        </shadow>
                                    </value>
                                    <value name="color">
                                        <shadow type="colour_picker">
                                            <field name="COLOUR">#FFFFFF</field>
                                        </shadow>
                                    </value>
                                    <value name="size">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="display_draw_bitmap">
                                    <value name="x">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="y">
                                        <shadow type="math_number">
                                            <field name="NUM">67</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="display_draw_line">
                                    <value name="x1">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="y1">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="x2">
                                        <shadow type="math_number">
                                            <field name="NUM">60</field>
                                        </shadow>
                                    </value>
                                    <value name="y2">
                                        <shadow type="math_number">
                                            <field name="NUM">60</field>
                                        </shadow>
                                    </value>
                                    <value name="color">
                                        <shadow type="colour_picker">
                                            <field name="COLOUR">#FFFFFF</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="display_draw_rect">
                                    <value name="x">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="y">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="width">
                                        <shadow type="math_number">
                                            <field name="NUM">60</field>
                                        </shadow>
                                    </value>
                                    <value name="height">
                                        <shadow type="math_number">
                                            <field name="NUM">60</field>
                                        </shadow>
                                    </value>
                                    <value name="color">
                                        <shadow type="colour_picker">
                                            <field name="COLOUR">#FFFFFF</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="display_draw_circle">
                                    <value name="x">
                                        <shadow type="math_number">
                                            <field name="NUM">100</field>
                                        </shadow>
                                    </value>
                                    <value name="y">
                                        <shadow type="math_number">
                                            <field name="NUM">100</field>
                                        </shadow>
                                    </value>
                                    <value name="r">
                                        <shadow type="math_number">
                                            <field name="NUM">30</field>
                                        </shadow>
                                    </value>
                                    <value name="color">
                                        <shadow type="colour_picker">
                                            <field name="COLOUR">#FFFFFF</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="display_fill">
                                    <value name="color">
                                        <shadow type="colour_picker">
                                            <field name="COLOUR">#FFFFFF</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="colour_picker">
                                    <field name="COLOUR">#FF0000</field>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="colour_rgb">
                                    <value name="RED">
                                    <shadow type="math_number">
                                        <field name="NUM">100</field>
                                    </shadow>
                                    </value>
                                    <value name="GREEN">
                                    <shadow type="math_number">
                                        <field name="NUM">50</field>
                                    </shadow>
                                    </value>
                                    <value name="BLUE">
                                    <shadow type="math_number">
                                        <field name="NUM">0</field>
                                    </shadow>
                                    </value>
                                </block>
                            `
                        },
                        "colour_random",
                    ]
                },
                {
                    name: "RGB LED",
                    icon: `images/rgb.png`,
                    color: "#e64c3c",
                    blocks: [
                        /*{
                            xml: '<label text="RGBLED"></label>',
                        },*/
                        {
                            xml: `
                                <block type="rgbled_set_color">
                                    <value name="n">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="color">
                                        <shadow type="colour_picker">
                                            <field name="COLOUR">#FF0000</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="rgbled_fill_color">
                                    <value name="color">
                                        <shadow type="colour_picker">
                                            <field name="COLOUR">#FF0000</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        "rgbled_show",
                        "rgbled_clear",
                        {
                            xml: `
                                <block type="rgbled_rainbow">
                                    <value name="wait">
                                        <shadow type="math_number">
                                            <field name="NUM">30</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="rgbled_set_brightness">
                                    <value name="brightness">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },


                        /*{
                            xml: `
                                <block type="colour_picker">
                                    <field name="COLOUR">#FF0000</field>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="colour_rgb">
                                    <value name="RED">
                                    <shadow type="math_number">
                                        <field name="NUM">100</field>
                                    </shadow>
                                    </value>
                                    <value name="GREEN">
                                    <shadow type="math_number">
                                        <field name="NUM">50</field>
                                    </shadow>
                                    </value>
                                    <value name="BLUE">
                                    <shadow type="math_number">
                                        <field name="NUM">0</field>
                                    </shadow>
                                    </value>
                                </block>
                            `
                        },
                        "colour_random",*/
                    ]
                },
                {
                    name: "Gamepad",
                    icon: "images/gamepad.png",
                    color: "#e64c3c",
                    blocks: [
                        "gamepad_is_connected",
                        "gamepad_forget_keys",
                        "gamepad_enable_new_bluetooth_connections",
                        "gamepad_axis",
                        "gamepad_button_is_press",
                        // "gamepad_temperature", // not work on Gamepad
                        "gamepad_battery_level",
                    ]
                },
                {
                    name: "Line Follower",
                    icon: "images/line-follower.svg",
                    color: "#00838F",
                    blocks: [
                        { xml: '<block type="linef_read"><field name="DELAY">50</field></block>' },
                        { xml: '<block type="linef_set_amount"><field name="N">5</field></block>' },
                        "set_line_color",
                        {
                            xml: `
                                <block type="linef_set_min">
                                    <value name="V0"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
                                    <value name="V1"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
                                    <value name="V2"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
                                    <value name="V3"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
                                    <value name="V4"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="linef_set_max">
                                    <value name="V0"><shadow type="math_number"><field name="NUM">4095</field></shadow></value>
                                    <value name="V1"><shadow type="math_number"><field name="NUM">4095</field></shadow></value>
                                    <value name="V2"><shadow type="math_number"><field name="NUM">4095</field></shadow></value>
                                    <value name="V3"><shadow type="math_number"><field name="NUM">4095</field></shadow></value>
                                    <value name="V4"><shadow type="math_number"><field name="NUM">4095</field></shadow></value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="linef_follow_core">
                                    <field name="MID">False</field>
                                    <value name="SPEED"><shadow type="math_number"><field name="NUM">30</field></shadow></value>
                                    <value name="KP"><shadow type="math_number"><field name="NUM">0.4</field></shadow></value>
                                    <value name="KD"><shadow type="math_number"><field name="NUM">0.1</field></shadow></value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="linef_follow_time_core">
                                    <field name="MID">False</field>
                                    <value name="SPEED"><shadow type="math_number"><field name="NUM">30</field></shadow></value>
                                    <value name="KP"><shadow type="math_number"><field name="NUM">0.4</field></shadow></value>
                                    <value name="KD"><shadow type="math_number"><field name="NUM">0.1</field></shadow></value>
                                    <value name="TIME"><shadow type="math_number"><field name="NUM">1000</field></shadow></value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="linef_cross_core">
                                    <field name="MID">False</field>
                                    <value name="SPEED"><shadow type="math_number"><field name="NUM">30</field></shadow></value>
                                    <value name="KP"><shadow type="math_number"><field name="NUM">0.4</field></shadow></value>
                                    <value name="KD"><shadow type="math_number"><field name="NUM">0.1</field></shadow></value>
                                    <value name="DELAY"><shadow type="math_number"><field name="NUM">200</field></shadow></value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="linef_90_dir_delay_core">
                                    <field name="MID">False</field>
                                    <field name="DIR">LEFT</field>
                                    <value name="SPEED"><shadow type="math_number"><field name="NUM">30</field></shadow></value>
                                    <value name="KP"><shadow type="math_number"><field name="NUM">0.4</field></shadow></value>
                                    <value name="KD"><shadow type="math_number"><field name="NUM">0.1</field></shadow></value>
                                    <value name="DELAY"><shadow type="math_number"><field name="NUM">200</field></shadow></value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="linef_turn_dir">
                                    <field name="DIR">LEFT</field>
                                    <value name="SPEED"><shadow type="math_number"><field name="NUM">30</field></shadow></value>
                                </block>
                            `
                        },
                        "linef_get_position",
                    ]
                },
                {
                    name: "I/O",
                    icon: "/images/icon/led.png",
                    color: "#e64c3c",
                    blocks: [
                        {
                            xml: '<label text="Sensor"></label>',
                        },
                        "mbx_ultrasonic_read",
                        {
                            xml: '<label text="Switch"></label>',
                        },
                        "switch_on_pressed",
                        /*"switch_on_press",
                        "switch_on_release",*/
                        "switch_is_press",
                        "switch_is_release",
                        "switch_get_value",
                        {
                            xml: '<label text="Buzzer"></label>',
                        },
                        {
                            xml: `
                                <block type="buzzer_tone">
                                    <value name="freq">
                                        <shadow type="math_number">
                                            <field name="NUM">2000</field>
                                        </shadow>
                                    </value>
                                    <value name="duration">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="buzzer_notes">
                                    <value name="notes">
                                        <block type="make_note">
                                            <field name="notes">C5</field>
                                        </block>
                                    </value>
                                    <field name="duration">1 / 2</field>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="buzzer_volume">
                                    <value name="level">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: '<label text="I/O"></label>',
                        },
                        {
                            xml: `
                                <block type="pin_digital_write">
                                    <value name="value">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                    <value name="pin">
                                        <shadow type="math_number">
                                            <field name="NUM">25</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="pin_analog_write">
                                    <value name="value">
                                        <shadow type="math_number">
                                            <field name="NUM">1023</field>
                                        </shadow>
                                    </value>
                                    <value name="pin">
                                        <shadow type="math_number">
                                            <field name="NUM">25</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="pin_digital_read">
                                    <value name="pin">
                                        <shadow type="math_number">
                                            <field name="NUM">25</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="pin_analog_read">
                                    <value name="pin">
                                        <shadow type="math_number">
                                            <field name="NUM">A0</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        // {
                        //     xml: `
                        //         <block type="pin_pulse_in">
                        //             <field name="pin">26</field>
                        //             <field name="value">HIGH</field>
                        //             <value name="timeout">
                        //                 <shadow type="math_number">
                        //                     <field name="NUM">1000000</field>
                        //                 </shadow>
                        //             </value>
                        //         </block>
                        //     `
                        // },
                    ]
                },
                {
                    name: "Control",
                    icon: `/images/icon/process.png`,
                    color: "#fbbd5e",
                    blocks: [
                        {
                            xml: `
                                <block type="controls_wait">
                                    <value name="time">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="while_loop">
                                    <value name="condition">
                                        <shadow type="logic_boolean">
                                            <field name="BOOL">TRUE</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="controls_repeat_ext">
                                    <value name="TIMES">
                                        <shadow type="math_number">
                                            <field name="NUM">10</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="controls_for">
                                    <field name="VAR">i</field>
                                    <value name="FROM">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                    <value name="TO">
                                        <shadow type="math_number">
                                            <field name="NUM">10</field>
                                        </shadow>
                                    </value>
                                    <value name="BY">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                          `
                        },
                        "controls_if",
                        {
                            xml: `
                                <block type="controls_if">
                                    <mutation else="1"></mutation>
                                </block>
                            `
                        },
                        "controls_wait_until",
                        "controls_whileUntil",
                        // "controls_flow_statements",
                    ]
                },
                {
                    name: "Operators",
                    icon: `/images/icon/maths.png`,
                    color: "#293939",
                    blocks: [
                        {
                            xml: '<label text="Math"></label>',
                        },
                        {
                            xml: `
                                <block type="math_number">
                                    <field name="NUM">0</field>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="math_arithmetic">
                                    <value name="A">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                    <field name="OP">ADD</field>
                                    <value name="B">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="math_modulo">
                                    <value name="DIVIDEND">
                                        <shadow type="math_number">
                                            <field name="NUM">10</field>
                                        </shadow>
                                    </value>
                                    <value name="DIVISOR">
                                        <shadow type="math_number">
                                            <field name="NUM">2</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        "random_seed",
                        {
                            xml: `
                                <block type="math_random_int">
                                    <value name="FROM">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                    <value name="TO">
                                        <shadow type="math_number">
                                            <field name="NUM">100</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="math_trig">
                                    <value name="NUM">
                                        <shadow type="math_number">
                                            <field name="NUM">45</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="math_round">
                                    <field name="OP">ROUND</field>
                                    <value name="NUM">
                                    <shadow type="math_number">
                                        <field name="NUM">3.1</field>
                                    </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="math_map">
                                    <value name="value">
                                        <shadow type="math_number">
                                            <field name="NUM">100</field>
                                        </shadow>
                                    </value>
                                    <value name="from_min">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="from_max">
                                        <shadow type="math_number">
                                            <field name="NUM">4095</field>
                                        </shadow>
                                    </value>
                                    <value name="to_min">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="to_max">
                                        <shadow type="math_number">
                                            <field name="NUM">100</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: '<label text="Logic"></label>',
                        },
                        {
                            xml: `
                                <block type="logic_boolean">
                                    <field name="BOOL">TRUE</field>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="logic_compare">
                                    <value name="A">
                                        <shadow type="math_number">
                                            <field name="NUM">5</field>
                                        </shadow>
                                    </value>
                                    <field name="OP">GT</field>
                                    <value name="B">
                                        <shadow type="math_number">
                                            <field name="NUM">5</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="logic_compare">
                                    <value name="A">
                                        <shadow type="math_number">
                                            <field name="NUM">5</field>
                                        </shadow>
                                    </value>
                                    <field name="OP">LT</field>
                                    <value name="B">
                                        <shadow type="math_number">
                                            <field name="NUM">5</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="logic_compare">
                                    <value name="A">
                                        <shadow type="math_number">
                                            <field name="NUM">5</field>
                                        </shadow>
                                    </value>
                                    <field name="OP">EQ</field>
                                    <value name="B">
                                        <shadow type="math_number">
                                            <field name="NUM">5</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        "logic_operation",
                        "logic_negate",
                        {
                            xml: '<label text="Text"></label>',
                        },
                        "text",
                        "text_join",
                        {
                            xml: `
                                <block type="logic_compare">
                                    <field name="OP">EQ</field>
                                    <value name="B">
                                        <shadow type="text">
                                            <field name="TEXT">Hello!</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                    ]
                },
                {
                    name: "Variables",
                    icon: `/images/icon/relativity.png`,
                    color: "#ac5e2e",
                    blocks: "VARIABLE"
                },
                {
                    name: "Function",
                    icon: `/images/icon/jigsaw.png`,
                    color: "#E84393",
                    blocks: "PROCEDURE"
                },
                {
                    name: "Advanced",
                    icon: `/images/icon/expert.png`,
                    color: "#8E44AD",
                    blocks: [
                        {
                            xml: '<label text="Dashboard"></label>',
                        },
                        {
                            xml: `
                                <block type="send_into_source">
                                    <value name="value">
                                        <shadow type="math_number">
                                            <field name="NUM">33</field>
                                        </shadow>
                                    </value>
                                    <value name="source">
                                        <shadow type="text">
                                            <field name="TEXT">source1</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: '<label text="Debug"></label>',
                        },
                        {
                            xml: `
                                <block type="print">
                                    <value name="value">
                                        <shadow type="text">
                                            <field name="TEXT">Hello, world!</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: '<label text="Import"></label>',
                        },
                        "import",
                        "call_import",
                        {
                            xml: '<label text="Sensor"></label>',
                        },
                        "dht_read",
                        "ds18x20_read",
                        {
                            xml: '<label text="Task"></label>',
                        },
                        "run_in_background",
                        {
                            xml: '<label text="Low Power Mode"></label>',
                        },
                        {
                            xml: `
                                <block type="light_sleep">
                                    <value name="time">
                                        <shadow type="math_number">
                                            <field name="NUM">10</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        {
                            xml: `
                                <block type="deep_sleep">
                                    <value name="time">
                                        <shadow type="math_number">
                                            <field name="NUM">10</field>
                                        </shadow>
                                    </value>
                                </block>
                            `
                        },
                        // "is_woke_from_deep_sleep",
                        "board_reset"
                    ]
                }
                // UART category removed from the toolbox (user request).
                // UART blocks are still defined (blocks_serial_uart.js) so old projects open.
            ]
        }
    ]
});



