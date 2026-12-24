/**
 * lib/data/skills.ts
 *
 * The skills tree. Each top-level entry is a category.
 * Each category has children (skills), which can have their own children.
 * Add, remove, or rename entries here — the SkillTree component reads this.
 *
 * Rule: only list skills actually exercised in real work. Things that are
 * planned but not yet done (the ASIC flow, DSP-on-FPGA) live in
 * `portfolio.ts` with an "ongoing" status instead — a skills page reads as
 * a capability claim, so speculative entries do not belong here.
 */

export interface Skill {
  name: string;
  note?: string; // optional one-line context, e.g. "used in Tiburon firmware"
  children?: Skill[];
}

export interface SkillCategory {
  category: string;
  /** A lucide-react icon name, resolved in SkillTree. Emoji rendered
   *  differently on every OS and read as decoration rather than a drawing. */
  icon: "cpu" | "chip" | "wave" | "zap" | "terminal" | "code" | "sigma";
  description: string;
  skills: Skill[];
}

export const skills: SkillCategory[] = [
  /* First because chip design is the target role, and this is the one
     category backed by silicon-bound work: the analog neuron, taken from
     schematic to a DRC/LVS-clean GDS and submitted to Silicluster v3. Every
     entry is from that repo's README and sign-off notes. */
  {
    category: "Analog IC Design",
    icon: "chip",
    description: "Transistor-level design to GDS on the SkyWater SKY130 open PDK",
    skills: [
      {
        name: "Flow & tools",
        children: [
          { name: "SKY130 PDK", note: "Analog ReLU neuron, submitted to Silicluster v3" },
          { name: "xschem", note: "Transistor-level schematics, LVS-matched" },
          { name: "Magic", note: "Layout and DRC" },
          { name: "netgen", note: "LVS" },
          { name: "ngspice", note: "PVT sweeps and Monte Carlo" },
          { name: "Python layout generation", note: "Scripted .mag cells and routing" },
        ],
      },
      {
        name: "Circuit design",
        children: [
          { name: "OTA design", note: "5T PMOS-input OTA for the V→I converters" },
          { name: "Bias references", note: "Beta multiplier with verified start-up" },
          { name: "Current mirrors & mismatch sizing", note: "1.47 % weight σ, 200-run Monte Carlo" },
          { name: "Loop stability & compensation", note: "Middlebrook injection, ≥ 62.5° post-layout" },
        ],
      },
      {
        name: "Verification",
        children: [
          { name: "Post-layout extraction", note: "Parasitic C, re-simulated" },
          { name: "PVT corner analysis", note: "45 points: 5 corners × 3 temps × 3 supplies" },
        ],
      },
    ],
  },
  {
    category: "Digital Design & VLSI",
    icon: "cpu",
    description: "RTL design, processor microarchitecture, and FPGA targets",
    skills: [
      {
        name: "RTL Design",
        children: [
          { name: "Verilog HDL", note: "SAR ADC control FSM, RISC-V CPU" },
          { name: "Finite state machine design", note: "Cycle-accurate SAR sequencing" },
          { name: "Pipelined microarchitecture", note: "5-stage RV32I: forwarding, stall, flush" },
        ],
      },
      {
        name: "Processor Architecture",
        children: [
          { name: "RISC-V ISA" },
          { name: "Pipeline hazards & datapath design" },
          { name: "Self-checking regression", note: "73 checks, each hazard path negative-tested" },
        ],
      },
      {
        name: "FPGA Platforms",
        children: [
          { name: "Pynq Z2" },
          { name: "AMD Kria KR260", note: "Edge AI acceleration" },
          { name: "Zynq-7000 (ZedBoard)", note: "AXI4-Lite UART GPS + I2C IMU peripherals" },
        ],
      },
    ],
  },
  {
    category: "Analog & Mixed-Signal",
    icon: "wave",
    description: "Front-end design, PCB signal integrity, and data conversion",
    skills: [
      {
        name: "Data Conversion",
        children: [
          { name: "SAR ADC architecture", note: "Verilog-sequenced conversion" },
          { name: "ADC sampling theory" },
          { name: "AD7606C-18 ADC", note: "SPI, DMA, SD card logging on RP2040" },
        ],
      },
      {
        name: "PCB & Signal Integrity",
        children: [
          { name: "KiCad", note: "Schematic capture and multi-layer layout" },
          { name: "6-layer PCB design", note: "Analog/digital domain isolation" },
          { name: "4-layer PCB design", note: "STM32H743 flight controller" },
          { name: "Power management integration" },
          { name: "Grounding & return-path design" },
          { name: "Analog front-end design" },
          { name: "Signal conditioning circuits" },
          { name: "Active filter design", note: "8th-order Butterworth bandpass, 10,000-run Monte Carlo" },
        ],
      },
      {
        name: "Measurement & Isolation",
        children: [
          { name: "Transformer-based isolation", note: "ZMPT101B AC sensing" },
          { name: "Noise-floor characterisation", note: "Spectral comparison of board revisions" },
        ],
      },
    ],
  },
  {
    category: "Embedded Systems",
    icon: "zap",
    description: "Microcontrollers, peripherals, and bare-metal firmware",
    skills: [
      {
        name: "Microcontrollers",
        children: [
          { name: "STM32", note: "SAR ADC project, DMA firmware" },
          { name: "ESP32", note: "Test equipment suite, oscilloscope, NVM work" },
          { name: "RP2040 / RP2350", note: "Tiburon AUV firmware" },
          { name: "8051", note: "EE3472 Microcontroller Lab, NIT Rourkela" },
        ],
      },
      {
        name: "Peripherals & Interfaces",
        children: [
          { name: "DMA-driven acquisition", note: "Decoupled capture from CPU execution" },
          { name: "SPI" },
          { name: "UART / RS-232", note: "DVL interface via MAX3232" },
          { name: "Non-volatile memory", note: "ESP32 NVM access and modification" },
          { name: "Bidirectional DShot", note: "RPM telemetry and closed-loop RPM control on RP2350 PIO" },
        ],
      },
      {
        name: "Sensors",
        children: [
          { name: "DVL (Teledyne)", note: "Bottom-lock velocity, Tiburon" },
          { name: "VectorNav VN-200", note: "AHRS/IMU, Tiburon attitude oracle" },
          { name: "Pressure sensors", note: "Depth estimation, EKF input" },
          { name: "Optical flow", note: "Drone localization, IIT Bombay" },
          { name: "1D LiDAR", note: "Altitude reference, IIT Bombay" },
          { name: "ZMPT101B", note: "Voltage sensor, ESP32 test suite" },
        ],
      },
    ],
  },
  {
    category: "Software",
    icon: "terminal",
    description: "Robotics middleware, embedded Linux, and tooling",
    skills: [
      {
        name: "ROS2",
        children: [
          { name: "Node / topic architecture" },
          { name: "Gazebo simulation", note: "e-Yantra warehouse drone" },
          { name: "Launch files & parameter servers" },
          { name: "rosbag2 / MCAP log analysis", note: "Makara recorded-log localization" },
        ],
      },
      {
        name: "Embedded Linux",
        children: [
          { name: "Raspberry Pi (headless deployment)" },
          { name: "Python daemons / systemd services" },
        ],
      },
      {
        name: "Tooling",
        children: [
          { name: "Docker" },
          { name: "Git / GitHub" },
          { name: "MATLAB / Simulink", note: "Thrust allocation, control design" },
        ],
      },
    ],
  },
  {
    category: "Programming",
    icon: "code",
    description: "Languages used in production firmware and tooling",
    skills: [
      { name: "C", note: "Bare-metal firmware, 8051 assembly" },
      { name: "C++", note: "Arduino-Pico core, RP2350 firmware" },
      { name: "Python", note: "Control daemons, tooling, ROS2 nodes" },
      { name: "MATLAB", note: "Thrust allocation matrix, SVD, control design" },
      { name: "Verilog", note: "SAR ADC FSM, RISC-V CPU" },
      { name: "SPICE", note: "ngspice and LTspice netlists, testbenches" },
      { name: "TypeScript", note: "Engineering-OS portfolio site" },
    ],
  },
  {
    category: "Control & Estimation",
    icon: "sigma",
    description: "The math behind the vehicles and the sensing stacks",
    skills: [
      {
        name: "Control Theory",
        children: [
          { name: "Cascaded PID", note: "Tiburon 6-DOF control" },
          { name: "Fossen feedforward", note: "Hydrodynamic model compensation" },
          { name: "Thrust allocation (pseudo-inverse)", note: "6×8 B-matrix, SVD" },
          { name: "Overactuated system allocation", note: "8 thrusters, 6 DOF" },
          { name: "LQI (discrete, per-axis)", note: "Makara, lag- and delay-aware design" },
          { name: "Transfer functions & Bode analysis" },
        ],
      },
      {
        name: "State Estimation",
        children: [
          { name: "Extended Kalman Filter (EKF)", note: "9-state position estimator" },
          { name: "Error-state Kalman filter (ESKF)", note: "16-state, Makara recorded logs" },
          { name: "Filter consistency testing", note: "NIS tuning, innovation whiteness test" },
          { name: "Sensor fusion (DVL + pressure)", note: "Tiburon navigation" },
          { name: "AHRS attitude estimation", note: "Via VN-200" },
          { name: "GPS-denied localization", note: "Sub-250 g drone, IIT Bombay" },
        ],
      },
      {
        name: "Robotics",
        children: [
          { name: "Path planning" },
          { name: "Waypoint navigation", note: "e-Yantra drone" },
          { name: "SLAM (studied)" },
        ],
      },
      {
        name: "Signal Processing",
        children: [
          { name: "FFT & spectral analysis", note: "SAR ADC benchmarking" },
          { name: "Digital filtering", note: "Lowpass filter on pressure sensor" },
        ],
      },
    ],
  },
];
