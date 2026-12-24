import type { ProjectDetail } from "@/types/project";

/**
 * Long-form content for the projects that have been written up, keyed by
 * the `slug` on their `WorkItem` in `lib/data/portfolio.ts`.
 *
 * This is a *sidecar*, not an inventory — identity, routing, photos, and
 * technologies all live on the work item. Only set `title`, `summary`, or
 * `technologies` here when the case study genuinely says it better than the
 * work item does; duplicating them means two places to edit and one of them
 * will go stale.
 *
 * There is no placeholder hero image and no placeholder diagram. There used
 * to be, and all four pages opened with an identical dashed grey box, which
 * told a reader nothing except that the site was unfinished. A section with
 * no content now renders as no section at all.
 */
export const projectDetails: ProjectDetail[] = [
  {
    slug: "tiburon-auv",
    /* The `summary` override that used to sit here — "Firmware, sensor
       fusion, and 6-DOF control stack … at SAUVC 2026" — was removed because
       it collided with the paragraph directly beneath it. It named the same
       three subsystems and closed on the same competition result as
       `executiveSummary`, so the page opened by saying one thing twice.
       The work item's own summary covers what neither does: the 1.5-year
       span and the full mechanical-through-integration scope. Same class of
       fix as the aquatic page. */
    domainTags: ["Robotics", "Control Theory", "Embedded Systems"],
    executiveSummary:
      "Tiburon is NIT Rourkela's autonomous underwater vehicle. As team captain and firmware lead I owned the low-level stack: RP2350 firmware, the sensor interfaces, the state estimator, and the 6-DOF control and thrust-allocation chain that turns a desired motion into eight thruster commands. The vehicle reached the final at SAUVC 2026 in Sanya, China.",
    problemAndRequirements:
      "An AUV has no GPS and no reliable external reference once it submerges. The vehicle had to estimate its own pose from onboard sensing alone, hold depth and heading against drag and buoyancy trim, and accept high-level motion commands — all while running on a microcontroller, underwater, with no opportunity to debug mid-run.",
    systemArchitecture:
      "A RP2350 running C++ on the Arduino-Pico core handles the real-time loop. Attitude comes from a VectorNav VN-200 AHRS; a Teledyne DVL supplies bottom-lock velocity over RS-232 through a MAX3232 level shifter; a pressure sensor gives depth through a lowpass filter. A 9-state Extended Kalman Filter fuses DVL velocity and pressure depth into a position estimate. Cascaded PID loops close the 6-DOF control problem, with Fossen feedforward compensating the hydrodynamic model, and a pseudo-inverse thrust-allocation stage maps the resulting force/torque wrench onto eight thrusters. ROS2 handles mission-level orchestration and logging above the firmware.",
    technicalDecisions: [
      {
        title: "Force/torque PID output instead of direct per-thruster PWM",
        decision:
          "The PID loops output a 6-DOF force/torque wrench, which a separate allocation stage converts into individual thruster commands.",
        alternativesConsidered:
          "Running an independent PID per thruster, or hand-mapping each control axis directly to PWM values.",
        reasoning:
          "Separating control from geometry means the controller is tuned in physical units and stays valid if a thruster is remounted or the frame changes — only the allocation matrix has to be regenerated. Per-thruster PID would have coupled the tuning to the mechanical layout.",
      },
      {
        title: "Pseudo-inverse thrust allocation over a hand-tuned mixing table",
        decision:
          "Build the 6×8 B-matrix from thruster positions and directions, then allocate using its Moore-Penrose pseudo-inverse, computed via SVD in MATLAB.",
        alternativesConsidered:
          "A hand-tuned mixing table mapping each axis to thruster percentages.",
        reasoning:
          "Eight thrusters driving six degrees of freedom is an overactuated system, so the mapping is underdetermined. The pseudo-inverse picks the minimum-norm solution, which spreads effort across thrusters instead of saturating a few. SVD also exposes how well-conditioned the geometry is — a hand-tuned table hides that entirely.",
      },
      {
        title: "Model-based feedforward alongside feedback control",
        decision:
          "Add a Fossen hydrodynamic-model feedforward term on top of the cascaded PID loops.",
        alternativesConsidered: "Pure feedback PID, tuned more aggressively to compensate.",
        reasoning:
          "Drag and added-mass effects underwater are large and reasonably predictable. Feedback alone only reacts after error has already accumulated, and pushing the gains high enough to hide that invites oscillation. Feedforward supplies the predictable part of the effort so the feedback loop only has to absorb what the model misses.",
      },
      {
        title: "RS-232 DVL interface through a MAX3232 level shifter",
        decision:
          "Interface the Teledyne DVL to the microcontroller UART over RS-232 via a MAX3232 transceiver.",
        alternativesConsidered: "Driving the DVL's serial lines directly from MCU logic pins.",
        reasoning:
          "The DVL speaks true RS-232 signalling levels while the RP2350 UART is 3.3V logic. Connecting them directly would misread frames at best and damage the pin at worst, so the level shifter is a correctness requirement rather than a convenience.",
      },
    ],
    validationResults: [
      {
        test: "Yaw-axis step response, tested in isolation",
        outcome:
          "Yaw converged without sustained oscillation once the cascaded gains were tuned; used as the reference case before enabling the remaining axes.",
      },
      {
        test: "EKF replay against logged DVL and pressure data",
        outcome:
          "The estimator stayed stable through recorded runs, including stretches where DVL bottom-lock dropped out.",
      },
      {
        test: "Thrust allocation sign and saturation sweep across all eight thrusters",
        outcome:
          "Commanded wrenches produced the expected direction on every thruster, and saturation behaved predictably at the limits.",
      },
      {
        test: "SAUVC 2026 competition runs",
        outcome:
          "The vehicle completed its competition runs at the final in Sanya, China. It did not place.",
      },
    ],
    failuresAndLessons: [
      {
        title: "Uncompensated reaction torque in thrust allocation",
        whatHappened:
          "Commanding pure translation produced a small but repeatable unwanted yaw.",
        rootCause:
          "The B-matrix models the thrust vector each motor produces, but not the reaction torque it exerts about its own axis. Those reaction terms do not cancel for the current thruster layout, so they show up as a net yaw the controller never asked for.",
        resolved: false,
        resolutionOrNextStep:
          "Extend the B-matrix with per-thruster reaction-torque terms so allocation cancels them directly, rather than leaving the yaw loop to fight a disturbance it cannot see.",
      },
      {
        title: "Low-frequency drift in heading estimate",
        whatHappened: "The attitude estimate slowly wandered during long test runs.",
        rootCause: "Likely bias accumulation from IMU drift and imperfect calibration.",
        resolved: false,
        resolutionOrNextStep:
          "Tighten the calibration procedure and re-check sensor bias compensation against logged runs.",
      },
    ],
    whatsNext:
      "Fold reaction-torque terms into the allocation matrix, replace the ad-hoc calibration step with a repeatable field procedure, and improve telemetry so post-run analysis does not depend on reproducing a fault on the bench.",
    links: [{ label: "GitHub", url: "https://github.com/dr-paradox-design", isPlaceholder: true }],
    technicalReport: {
      available: false,
      pdfPath: "/reports/tiburon-auv.pdf",
      description: "Long-form technical report for the AUV stack.",
    },
  },
  {
    slug: "fpga-sensor-fusion",
    domainTags: ["FPGA", "Digital Design", "Sensor Fusion"],
    executiveSummary:
      "The interesting part of this project is where the line was drawn. Serial protocol timing — UART framing for a NMEA GPS, a full I2C transaction engine for an MPU6050 — was pushed down into Verilog as two custom AXI4-Lite peripherals, so the processor reads a register instead of a waveform. Everything above that line stayed in C on the Zynq's ARM cores: the drivers, a complementary filter for attitude, and a pair of 1-D Kalman filters for North and East position. The result holds a 100 Hz loop in about 1.4% of the device's logic, and it was walked around a field rather than declared finished at the end of simulation.",
    problemAndRequirements:
      "The two sensors speak incompatible protocols at incompatible rates: the GPS streams asynchronous NMEA sentences over UART at roughly 1 Hz, while the IMU is polled over I2C at hundreds of hertz. Bit-banging both from software would have put protocol timing at the mercy of whatever else the processor was doing, and the fusion loop needs a trustworthy time step more than it needs raw speed. The requirement was deterministic sensor access — the processor should read a register, never a waveform.",
    systemArchitecture:
      "A ZYNQ7 processing system connects through an AXI Interconnect to two custom IP blocks in the programmable logic. The GPS controller is a UART receiver and transmitter with FIFO buffering behind a register map; the IMU controller is an I2C master stack — bit engine, byte engine, and a data controller handling MPU6050 initialisation, burst fetch, and an interrupt-aware ready/acknowledge handshake. On the software side, C drivers hide the register layout behind a two-call fetch-and-update API, and the fusion stack above them runs a complementary filter for orientation (gyro integration corrected by accelerometer tilt) and two independent 1-D Kalman filters for North and East position. Body-frame acceleration is rotated into the Earth frame using the current attitude before it becomes a prediction input.",
    architectureDiagrams: [
      {
        src: "/projects/sensorfusion-block-diagram.webp",
        alt: "Vivado IP integrator block design. A ZYNQ7 Processing System block on the left drives an AXI Interconnect, which fans out to two custom blocks: gps_controller_0, with uart_rx_pin and uart_tx_pin brought to external ports, and imu_controller_0, with scl and sda brought out. A Processor System Reset block feeds the reset lines, and the PS exposes DDR and FIXED_IO externally.",
        caption:
          "The Vivado block design: both custom IPs sit behind the AXI interconnect, so the processor sees registers rather than protocol timing.",
      },
    ],
    technicalDecisions: [
      {
        title: "Protocol timing in fabric, estimation in C",
        decision:
          "Put the UART and I2C engines in programmable logic as AXI4-Lite IP, and leave the complementary filter and Kalman filters as C running on the ARM cores.",
        alternativesConsidered:
          "Bit-banging both protocols from software on the PS, or pushing the filter maths into the fabric as well.",
        reasoning:
          "The split follows where determinism actually matters. Serial framing is unforgiving about timing and trivially parallel, which is what fabric is good at; the fusion maths is floating point, changed constantly during tuning, and runs at 100 Hz — a rate a processor meets without effort. Hardening the filters would have bought no headroom and made every gain change a resynthesis.",
      },
      {
        title: "Freeze position under ZUPT instead of tracking GPS while stationary",
        decision:
          "Gate the estimator with a Zero-Velocity Update: when gyro rates are under 1.0 deg/s on all axes and Earth-frame acceleration is under 0.30 m/s² on both horizontal axes, force the Kalman velocities to zero, zero the prediction input, and skip the GPS correction entirely.",
        alternativesConsidered:
          "Continuing to apply GPS updates at standstill, which is what the filter would otherwise do with a perfectly valid fix.",
        reasoning:
          "A stationary GPS receiver does not report a stationary position — multipath makes the fix wander, measured here at up to 0.45 m. Feeding that into the filter converts sensor noise into apparent motion, which is exactly the error a pedestrian-scale system can least afford. When the IMU says the platform is not moving, the IMU is the better witness, so the correct output is a frozen position rather than an honestly-derived wrong one.",
      },
      {
        title: "Reset the loop timestamp on IMU recovery, not just on boot",
        decision:
          "When an IMU fetch fails and re-initialisation succeeds, reset the loop timestamp immediately before the next fusion update; on failed re-init, back off one second before retrying.",
        alternativesConsidered:
          "Letting the loop resume with its existing timestamp and computing the time step normally.",
        reasoning:
          "The time step is a multiplier on every integration in the stack. A recovery that takes a second and then reports it as one loop interval injects a time step roughly two orders of magnitude too large, and the filter integrates that into a position jump that it has no way to undo. Resetting the timestamp discards the outage instead of pretending it was a sample.",
      },
    ],
    validationResults: [
      {
        test: "Module-level simulation of all six RTL blocks",
        outcome:
          "GPS UART top integration, UART RX, UART TX, I2C bit engine, I2C byte engine and the IMU data controller each ran under their own testbench, with Tcl console pass logs and waveform captures kept as evidence.",
      },
      {
        test: "Vivado implementation timing at 100 MHz",
        outcome:
          "Worst negative slack +3.100 ns and worst hold slack +0.037 ns, both MET.",
      },
      {
        test: "Post-implementation resource utilisation",
        outcome:
          "767 LUTs (1.44%), 1,094 flip-flops (1.03%) and 164 LUTs as distributed RAM (0.94%) on the Zynq-7000.",
      },
      {
        test: "Vivado power estimate",
        outcome: "1.537 W dynamic, 0.141 W device static, 1.678 W total on-chip.",
      },
      {
        test: "Stationary hold with live GPS",
        outcome:
          "Fused local X and Y stayed at 0.00 while the raw GPS fix wandered up to 0.45 m from multipath — the ZUPT gate rejected the updates as intended.",
      },
      {
        test: "Axis isolation under manual rotation",
        outcome:
          "Yaw rotation moved heading, nose-up and nose-down moved pitch, and side tilt moved roll, with the cross-coupling low enough to confirm the configured ENU frame mapping was correct.",
      },
      {
        test: "Large-angle orientation sweep",
        outcome:
          "The complementary filter tracked pitch beyond 150° and roll beyond 90° without losing stability.",
      },
      {
        test: "Outdoor dynamic position test, roughly 50 m",
        outcome:
          "The hardware was walked across a test field with raw GPS and filtered X/Y logged to CSV at 115200 baud. The filtered trajectory followed the walked path with visibly less scatter than the raw fixes, and held position at each standstill.",
      },
    ],
    failuresAndLessons: [
      {
        title: "Yaw has no absolute reference",
        whatHappened:
          "Yaw drifts over a long run in a way roll and pitch do not.",
        rootCause:
          "There is no magnetometer in the build. Roll and pitch are continuously corrected by gravity through the accelerometer, so their gyro drift is bounded. Yaw is rotation about the gravity vector, so the accelerometer says nothing about it, and it is left as a pure integration of gyro Z — which accumulates bias without limit.",
        resolved: false,
        resolutionOrNextStep:
          "Add a magnetometer for an absolute heading reference, or derive a heading correction from GPS course-over-ground once the platform is reliably moving. Until then, yaw should be read as short-term relative rotation, not as a compass bearing.",
      },
      {
        title: "A stale time-step spike after an IMU fetch failure",
        whatHappened:
          "When the IMU dropped out and the driver re-initialised it, the next fusion update ran with a time step covering the whole outage, and the integrators took a large step.",
        rootCause:
          "The recovery path restored the sensor but not the loop's notion of time. The interval was still measured from the last successful sample, so the gap was silently reported to the filter as one very long loop interval.",
        resolved: true,
        resolutionOrNextStep:
          "The loop timestamp is now reset immediately on successful re-initialisation, and a failed re-init backs off for one second before retrying instead of spinning.",
      },
      {
        title: "ZUPT rejects genuine slow motion",
        whatHappened:
          "Motion slower than the ZUPT thresholds is treated as standstill, so position stops updating while the platform is still moving.",
        rootCause:
          "The gate is a fixed threshold on gyro rate and Earth-frame acceleration. It cannot distinguish very slow real motion from sensor noise, because at that scale they are the same size.",
        resolved: false,
        resolutionOrNextStep:
          "Accepted for now — the alternative is drifting on GPS multipath at every standstill, which is the more common case for this platform. A velocity-aware or adaptive threshold would narrow the dead band, at the cost of a harder gate to reason about.",
      },
    ],
    whatsNext:
      "The repository sets out a roadmap for hardening the sensor-fusion IP into an ASIC on the SkyWater 130 nm open PDK — integrating it into an Efabless Caravel user project and taking it through the OpenLane RTL-to-GDSII flow. That is planned work, not work in progress; the design currently exists only on FPGA.",
    links: [
      {
        label: "GitHub",
        url: "https://github.com/dr-paradox-design/AXI4-IP-for-GPS-IMU-Sensor-Fusion",
      },
      {
        label: "Calibration and ZUPT validation (video)",
        url: "https://www.youtube.com/watch?v=hqHYkSqaP-g",
      },
      {
        label: "Dynamic position test (video)",
        url: "https://www.youtube.com/watch?v=Ww-xqwfYFvs",
      },
      {
        label: "Orientation test (video)",
        url: "https://www.youtube.com/watch?v=I062Mg0MvDc",
      },
    ],
  },
  {
    slug: "embedded-sar-adc",
    domainTags: ["Hardware", "FPGA", "Data Acquisition"],
    executiveSummary:
      "A board-level mixed-signal project built around a successive-approximation ADC: a 6-layer PCB carrying the analog front end, a Verilog finite state machine sequencing the conversion, and STM32 firmware moving samples out over DMA. Spectral analysis of captured data was used to benchmark front-end revisions.",
    problemAndRequirements:
      "SAR conversion is timing-critical — each bit trial has to settle before the comparator is sampled, and the sequence must be deterministic. The platform needed to drive that sequence reliably, stream results without dropping samples, and keep the analog path clean enough that the measurements reflected the front end rather than digital noise coupling into it.",
    systemArchitecture:
      "The 6-layer stackup separates the analog front end and its signal conditioning from the digital section, with the layer budget spent on isolation rather than density. A Verilog FSM on the FPGA drives the SAR conversion sequence cycle by cycle. STM32 firmware handles the SPI capture path and uses DMA to move samples into memory without CPU involvement. Captured records are analysed offline with FFT and spectral tooling to characterise each board revision.",
    technicalDecisions: [
      {
        title: "SAR sequencing as a Verilog FSM rather than in MCU firmware",
        decision:
          "Implement the conversion state machine in Verilog on the FPGA, leaving the STM32 responsible only for capture and transport.",
        alternativesConsidered:
          "Bit-banging the SAR sequence from MCU firmware, or driving it from a timer interrupt.",
        reasoning:
          "Each bit trial needs cycle-accurate timing with a settling window that does not vary. An MCU running other work introduces jitter from interrupts and bus contention, and that jitter shows up directly as conversion error. An FSM in fabric gives deterministic timing by construction.",
      },
      {
        title: "DMA-driven capture path instead of CPU polling",
        decision: "Use DMA for sample transfer rather than polling or per-sample interrupts.",
        alternativesConsidered: "Busy-wait loops, or an interrupt per completed conversion.",
        reasoning:
          "Polling wastes cycles and, worse, makes acquisition timing depend on whatever else the firmware is doing. At sustained rates a per-sample interrupt would spend most of its time in entry and exit overhead. DMA decouples transfer from execution entirely.",
      },
      {
        title: "6-layer stackup prioritising isolation over compactness",
        decision:
          "Spend the extra layers on separating analog and digital domains rather than routing the design more densely.",
        alternativesConsidered: "A cheaper 2- or 4-layer board with a tighter layout.",
        reasoning:
          "For a measurement instrument, signal integrity is the product. A denser board that couples digital switching noise into the front end produces numbers that characterise the layout mistake instead of the converter.",
      },
    ],
    validationResults: [
      {
        test: "Sustained bench acquisition",
        outcome: "Captured continuously without buffer overruns on the DMA path.",
      },
      {
        test: "FFT and spectral analysis of captured records",
        outcome:
          "Spectra were used to compare front-end revisions against each other and confirm that layout changes moved the noise floor in the expected direction.",
      },
      {
        test: "Power and reset cycling",
        outcome: "The board came up cleanly and repeatably after repeated restarts.",
      },
    ],
    failuresAndLessons: [
      {
        title: "Noisy readings during early bring-up",
        whatHappened: "Initial captures showed unstable values on the bench.",
        rootCause:
          "Grounding and return-path choices in the first layout revision were too optimistic — the digital section was coupling into the analog front end.",
        resolved: true,
        resolutionOrNextStep:
          "Split the layout review into separate analog and digital passes before committing the next spin, instead of reviewing the board as a single artifact.",
      },
    ],
    whatsNext:
      "Add a repeatable calibration routine and a richer logging pipeline so measurements can be compared across board revisions without reprocessing raw captures by hand.",
    links: [{ label: "Documentation", url: "#", isPlaceholder: true }],
    technicalReport: {
      available: false,
      pdfPath: "/reports/embedded-sar-adc.pdf",
      description: "Build notes and validation for the ADC platform.",
    },
  },
  {
    slug: "warehouse-drone",
    domainTags: ["Robotics", "ROS2", "Simulation"],
    executiveSummary:
      "An indoor autonomy stack for a warehouse-style drone, built for the e-Yantra competition. Navigation and mission logic were developed against a Gazebo model first, then deployed to a headless Raspberry Pi, with ROS2 node boundaries chosen so individual pieces could be tested and replaced independently.",
    problemAndRequirements:
      "Indoor flight rules out GPS and leaves little room for error — a failed waypoint means a collision, not a slow drift. The stack needed repeatable waypoint navigation in a constrained environment, mission logic that could be exercised without risking hardware, and a deployment story that survived running unattended on an embedded board.",
    systemArchitecture:
      "ROS2 nodes split sensing, planning, and control across separate processes communicating over topics, with launch files and parameter servers holding the configuration so behaviour could be retuned without touching code. A Gazebo model of the warehouse environment provides repeatable test scenarios. On hardware, the stack runs headless on a Raspberry Pi with Python nodes supervised as systemd services.",
    technicalDecisions: [
      {
        title: "Simulation-first development in Gazebo",
        decision:
          "Model the drone and warehouse environment in Gazebo and validate navigation there before flying hardware.",
        alternativesConsidered: "Direct hardware bring-up with iterative field testing.",
        reasoning:
          "Indoor autonomy failures are expensive and hard to diagnose — a crash destroys both the airframe and the evidence. Simulation makes a scenario replayable, so a bug can be reproduced exactly instead of inferred from wreckage.",
      },
      {
        title: "Modular ROS2 node boundaries over a monolithic controller",
        decision:
          "Split sensing, planning, and control into separate nodes with explicit message interfaces, configured through launch files and parameter servers.",
        alternativesConsidered: "A single control script owning the whole loop.",
        reasoning:
          "Separate nodes can be tested in isolation, swapped for stubs, and observed live on their topics. Parameters living outside the code means retuning does not require a rebuild or a redeploy.",
      },
      {
        title: "Headless deployment as systemd services",
        decision:
          "Run the Python nodes as systemd services on a headless Raspberry Pi rather than launching them from an interactive session.",
        alternativesConsidered: "Starting the stack manually over SSH for each run.",
        reasoning:
          "A manually started stack dies with the SSH session and depends on someone remembering the right startup order. systemd handles ordering, restart-on-failure, and log capture, which matters when the drone is running unattended.",
      },
    ],
    validationResults: [
      {
        test: "Repeated waypoint replay in simulation",
        outcome: "The same mission ran repeatably across runs, making regressions visible.",
      },
      {
        test: "Node restart handling",
        outcome: "Control services recovered after individual processes were killed and restarted.",
      },
    ],
    failuresAndLessons: [
      {
        title: "Tight coupling in the first implementation",
        whatHappened: "A single node failing could stall the entire stack during testing.",
        rootCause:
          "Too much logic lived in one process early on, so there was no isolation boundary for a fault to stop at.",
        resolved: true,
        resolutionOrNextStep:
          "Refactored into smaller nodes with explicit message boundaries, which contained failures to the node that caused them.",
      },
    ],
    whatsNext:
      "Carry the same node structure onto a more realistic indoor flight controller and extend the simulation environment to cover the failure cases currently only reachable on hardware.",
    links: [{ label: "Demo notes", url: "#", isPlaceholder: true }],
    technicalReport: {
      available: false,
      pdfPath: "/reports/warehouse-drone.pdf",
      description: "ROS2 architecture and simulation notes.",
    },
  },
  {
    slug: "test-equipment-suite",
    domainTags: ["Embedded Systems", "Instrumentation", "Tooling"],
    executiveSummary:
      "A set of lab instruments built on the ESP32 — oscilloscope-style capture and AC voltage measurement through a ZMPT101B sensor — paired with host-side Python and MATLAB analysis. The goal was to cut the setup time between suspecting a problem and having a trace that shows it.",
    problemAndRequirements:
      "Debugging embedded hardware in a student lab means waiting for shared bench instruments or working without them. The suite needed to verify sensor behaviour, capture traces on demand, and stay fast enough that reaching for it was quicker than reaching for the alternative.",
    systemArchitecture:
      "An ESP32 handles acquisition, with signal conditioning ahead of its ADC to bring inputs into range. AC line voltage is measured through a ZMPT101B transformer-based sensor. Captured data is streamed to a host, where small Python scripts and MATLAB handle analysis and plotting rather than the firmware trying to do it in place.",
    technicalDecisions: [
      {
        title: "Transformer-based voltage sensing instead of a resistive divider",
        decision: "Measure AC voltage through a ZMPT101B sensor module.",
        alternativesConsidered: "A resistive divider feeding the ESP32 ADC directly.",
        reasoning:
          "A plain divider leaves the measurement circuit galvanically tied to the line, which puts mains potential on the microcontroller ground. The ZMPT101B's transformer provides isolation, making the measurement safe to reference against the ESP32 rather than merely scaled correctly.",
      },
      {
        title: "Host-side analysis over on-device processing",
        decision:
          "Keep the firmware focused on acquisition and transport, and do analysis in Python and MATLAB on the host.",
        alternativesConsidered: "Implementing filtering and measurement math on the ESP32 itself.",
        reasoning:
          "Analysis changed constantly while prototypes were in flux. Editing a script and re-running against an existing capture is a far shorter loop than reflashing, and it means old captures can be re-analysed with new logic.",
      },
      {
        title: "Fast diagnostics over general-purpose tooling",
        decision:
          "Optimise for quick checks and immediate visibility rather than building one comprehensive instrument application.",
        alternativesConsidered: "A single heavier desktop tool covering every measurement case.",
        reasoning:
          "The suite only earns its place if using it is faster than the alternative. A general-purpose tool would have been more capable and less used.",
      },
    ],
    validationResults: [
      {
        test: "Sensor interface smoke test",
        outcome: "Surfaced wiring and signal-level problems quickly during bring-up of other projects.",
      },
      {
        test: "Repeated logging runs",
        outcome: "Produced consistent traces across back-to-back runs on the same input.",
      },
    ],
    failuresAndLessons: [
      {
        title: "Feature creep in the analysis scripts",
        whatHappened:
          "The tooling started growing toward a general-purpose application and became harder to maintain than the problems it was solving.",
        rootCause:
          "No boundary was ever drawn between quick diagnostics and long-term experiment tooling, so every new need was absorbed into the same codebase.",
        resolved: true,
        resolutionOrNextStep:
          "Split the fast diagnostics path from the experiment notebooks, and kept the diagnostics side deliberately small.",
      },
    ],
    whatsNext:
      "Keep the diagnostics workflow narrow and add sensor-specific adapters only when a real bring-up needs one.",
    links: [{ label: "Reference notes", url: "#", isPlaceholder: true }],
    technicalReport: {
      available: false,
      pdfPath: "/reports/test-equipment-suite.pdf",
      description: "Internal notes on the diagnostic toolkit.",
    },
  },
  {
    slug: "flight-controller-pcb",
    domainTags: ["PCB Design", "Embedded Systems", "Avionics"],
    executiveSummary:
      "A four-layer flight-controller PCB built around an STM32H743, carrying dual redundant IMUs, a barometer, an ESP32-S3 telemetry co-processor, and a power-path chain that runs the board from either the flight battery or USB alone. The schematic and component selection are finished; layout is roughly three-quarters routed, with the board outline and a clean DRC still outstanding, so this is written up as work in progress rather than a finished board.",
    problemAndRequirements:
      "A flight controller has one job that can't fail quietly: knowing the vehicle's attitude. That called for inertial sensing with a fallback if one sensor drifts or drops out, enough I/O to take GPS, an external compass, an RC receiver, and motor/servo PWM without contention, a telemetry/OSD path that couldn't stall the control loop if it misbehaved, and a power input that didn't require the flight battery just to flash firmware on the bench.",
    systemArchitecture:
      "The STM32H743 (LQFP-100) sits at the centre of a 4-layer stack. Two IMUs — a BMI088 and an ICM-42688-P — share one SPI bus with independent chip-selects for redundant, independently-sampled inertial data; a BMP581 barometer is on I2C instead, since it's the slower device of the three. A GPS+external-compass header, two auxiliary I2C headers, an SPI breakout, two spare UARTs, an SBUS/PPM RC input, and ten PWM/timer channels are broken out on dedicated connectors. An ESP32-S3-WROOM module talks to the STM32 over a single UART for telemetry/OSD, and a microSD card sits on its own SPI bus for logging. Power comes from either the flight battery through a TPS54531 synchronous buck or USB-C VBUS; a TI LM66200 dual ideal diode ORs the two resulting 5V rails together before AMS1117 linear regulators derive 3.3V and 1.8V, and a CR2032 coin cell backs up the MCU's VBAT domain. Programming is over SWD through a TC2030 Tag-Connect pogo-pin footprint rather than a soldered header.",
    architectureDiagrams: [
      {
        src: "/projects/flight-controller-io-map.webp",
        alt: "KiCad schematic sheet titled 'peripheral', showing labelled connector groups for PWM (ten headers with TIM1/TIM3/TIM4 channel labels), SBUS/PPM, GPS1 (with MAG_SCL, MAG_SDA, GPS_TX, GPS_RX), I2C_1, I2C_2, SPI, UART1, and UART2",
        caption: "The board's I/O map: PWM/timer outputs, RC input, GPS+compass, I2C, SPI, and UART headers, each on its own connector.",
      },
      {
        src: "/projects/flight-controller-sensors.webp",
        alt: "KiCad schematic sheet titled 'SENSORS', showing a BMP581 barometer on I2C, a BMI088 IMU with separate accelerometer and gyroscope chip-select lines on SPI, and an ICM-42688-P IMU also on SPI, each block annotated with a handwritten note reading 'INTERRUPT IS LEFT!!!'",
        caption: "Dual-IMU sensor sheet — the schematic's own annotation flags all three interrupt lines as not yet wired.",
      },
      {
        src: "/projects/flight-controller-power.webp",
        alt: "KiCad schematic sheet titled 'POWER & USB', showing a TPS54531 buck converter feeding a 5V/5A rail, separate 3.3V and 1.8V regulator sections, a USB Type-C input, and a coin-cell backup block annotated with a handwritten note reading 'we can use supercapacitor also instead of coin'",
        caption: "Power tree: battery and USB rails OR'd together ahead of the 3.3V/1.8V regulators, plus the coin-cell backup.",
      },
    ],
    technicalDecisions: [
      {
        title: "Two IMUs on one SPI bus, independent chip-selects",
        decision:
          "Wire a BMI088 and an ICM-42688-P as two independent SPI devices sharing MOSI/MISO/SCK, each with its own chip-select, and move the barometer to I2C instead.",
        alternativesConsidered:
          "A single IMU, or splitting the two inertial sensors across SPI and I2C to simplify the pinout.",
        reasoning:
          "Attitude error compounds directly into flight stability, so redundant, independently-sampled inertial data was judged worth the extra chip-select pin. SPI is the faster, lower-latency bus of the two available, and the barometer is comparatively slow, so it's the one that moved to I2C rather than the IMUs.",
      },
      {
        title: "ESP32-S3 as a UART co-processor, not wireless on the flight MCU",
        decision:
          "Give the STM32H743 an ESP32-S3-WROOM module on its own UART for telemetry/OSD, instead of running any wireless stack on the flight-critical MCU.",
        alternativesConsidered:
          "A Wi-Fi/Bluetooth-capable MCU series for the main controller, or adding a wireless module directly onto a bus shared with flight sensors.",
        reasoning:
          "Keeping wireless connectivity on a separate chip means a stalled radio stack can't stall the control loop — the two processors only ever exchange whatever fits down a UART.",
      },
      {
        title: "Ideal-diode power ORing so the board runs on USB alone",
        decision:
          "OR the battery-derived 5V rail and the USB-C VBUS rail through a TI LM66200 dual ideal diode before the 3.3V/1.8V linear regulators.",
        alternativesConsidered:
          "A single power input with a manual switch or jumper to pick battery vs. USB.",
        reasoning:
          "Firmware flashing and bench bring-up need to work with no flight battery connected. The ideal-diode OR does that with no moving parts and without either source backfeeding the other.",
      },
      {
        title: "Tag-Connect footprint instead of a soldered SWD header",
        decision: "Bring SWD out on a TC2030 Tag-Connect pogo-pin footprint.",
        alternativesConsidered: "A standard 10-pin ARM SWD header.",
        reasoning:
          "A pogo-pin connector needs no header permanently soldered onto an already dense board, where the header footprint would otherwise be competing with a sensor or a rail for space.",
      },
    ],
    failuresAndLessons: [
      {
        title: "Sensor interrupt lines left unrouted",
        whatHappened:
          "The BMI088, ICM-42688-P, and BMP581 interrupt pins are placed on their symbols but never wired to the MCU — flagged directly on the schematic with a repeated \"INTERRUPT IS LEFT!!!\" note.",
        rootCause:
          "Interrupt routing was deferred while getting the SPI and I2C data paths for all three sensors working first, and the note was left as a reminder rather than resolved at the time.",
        resolved: false,
        resolutionOrNextStep:
          "Wire the three interrupt lines to free MCU GPIOs before finalising the schematic — needed for data-ready-driven sampling instead of polling.",
      },
      {
        title: "No board outline; 336 open DRC violations",
        whatHappened:
          "The PCB has no Edge.Cuts geometry anywhere — every footprint is placed, but the board's physical shape itself was never drawn. A kicad-cli DRC pass currently reports 336 violations (mostly solder-mask bridges, silkscreen overlapping copper or other silkscreen, and footprint/library mismatches from the MCU swap below) and 62 unconnected nets.",
        rootCause:
          "Layout has been worked component-by-component, at roughly three-quarters placed and routed by the project's own status notes, with the mechanical outline and a full DRC pass left for the end of the layout phase instead of done incrementally.",
        resolved: false,
        resolutionOrNextStep:
          "Draw the real board outline, finish routing the remaining nets, then clear the DRC report category by category before ordering prototypes.",
      },
      {
        title: "MCU changed mid-design; filenames and docs didn't follow",
        whatHappened:
          "Every schematic sheet file and the project's own README still refer to an STM32F7, but the part actually placed on the board is an STM32H743 in an LQFP-100 footprint.",
        rootCause:
          "The MCU was swapped to the H7 series after the project was scaffolded around the F7, and the rename never propagated past the schematic symbol itself.",
        resolved: false,
        resolutionOrNextStep:
          "Rename the sheet files and update the README once the layout is finished, so the repository stops telling a different story than the board.",
      },
    ],
    whatsNext:
      "Finish routing the remaining nets, draw the board outline, wire the three sensor interrupt lines, clear the DRC report, then generate Gerbers and order a prototype run for bring-up and testing — none of which has happened yet.",
  },
  {
    slug: "acoustic-processing-stack",
    domainTags: ["Analog Design", "Signal Processing", "Robotics"],
    executiveSummary:
      "Tiburon's acoustic homing needs to pick a 45 kHz continuous-wave pulse out of a piezoelectric hydrophone's output while everything else in the water — thrusters, ESC switching noise, vibration — is trying to drown it out. This is the analog front end that does that: a charge amplifier, an 8th-order Butterworth bandpass filter, and an ADC-facing output buffer, designed and validated in SPICE, then built by hand as a Manhattan-style prototype and brought up on the bench. DSP and Time Difference of Arrival (TDOA) localization on top of this signal are the next phase, not yet started.",
    problemAndRequirements:
      "The target is a ULB-362 underwater locator beacon, which emits a 45 kHz tone burst once a second. At 1 meter, the estimated unconditioned signal at the hydrophone is only tens of millivolts, and a hydrophone's output impedance and cable capacitance make naive voltage amplification gain-dependent on cable length — a problem if the cable run changes between bench and vehicle. The frontend has to reject thruster and EMI noise well outside the 45 kHz band, present a clean, correctly-biased signal to a unipolar ADC, and survive the transition from an idealized SPICE model to real, tolerance-bearing hardware.",
    systemArchitecture:
      "Three cascaded stages. First, a charge amplifier (inverting, with the hydrophone modeled as a voltage source in series with its own capacitance and resistance) converts the hydrophone's charge output into a voltage, which makes the gain independent of cable length — the feedback resistor and capacitor are sized for unity DC gain and 20 dB of midband gain. Second, an 8th-order Butterworth bandpass filter built from two cascaded 2nd-order Multiple Feedback (MFB) high-pass stages and two cascaded 2nd-order MFB low-pass stages isolates a 35–58 kHz passband around the 45 kHz tone. Third, an inverting output buffer restores the signal to be in-phase with the original acoustic wave (the charge amp and filter stages together apply a net 180° shift), biases it to 1.65 V to center it in a unipolar 0–3.3 V ADC window, and a passive RC feedthrough filter ahead of the ADC suppresses sampling kickback and high-frequency EMI.",
    technicalDecisions: [
      {
        title: "Charge amplifier front end instead of a direct voltage amplifier",
        decision:
          "Model the hydrophone as a voltage source behind its own capacitance and resistance, and condition its output with an inverting charge amplifier rather than amplifying the raw sensor voltage directly.",
        alternativesConsidered:
          "A conventional voltage (transimpedance-free) amplifier stage directly on the hydrophone output.",
        reasoning:
          "A charge amplifier's gain is set by the ratio of feedback to sensor capacitance, not by the cable or sensor's absolute impedance, so it stays correct if the hydrophone cable length changes between the bench and the vehicle — a voltage amplifier's gain would drift with exactly that.",
      },
      {
        title: "Component values synthesized computationally against the E6 series, not hand-rounded",
        decision:
          "Write a Python script that sweeps standard E6 capacitor values, solves the MFB design equations for the matching resistors, and rejects any combination that falls outside a practical 1 kΩ–1 MΩ manufacturing range, instead of calculating exact theoretical values and rounding to the nearest stock part afterward.",
        alternativesConsidered:
          "Solving the filter equations for exact theoretical component values, then rounding each to the nearest standard part.",
        reasoning:
          "The two MFB stages needed for the bandpass response run at Q factors up to 1.3, and rounding continuous values post-hoc drifts the center frequency and Q of a high-Q stage much more than the same rounding error would in a low-Q stage. Anchoring the search to real stock values from the start avoids that drift entirely.",
      },
      {
        title: "Manhattan-style build for the first hardware iteration, not a PCB",
        decision:
          "Build the first physical prototype by hand on a copper-clad board scored into isolated copper islands, soldering components point-to-point between islands over a continuous ground plane, rather than laying out and fabricating a PCB first.",
        alternativesConsidered: "Going straight to PCB layout and fabrication before any hardware existed.",
        reasoning:
          "The SPICE model assumes ideal components; a Manhattan build lets the topology be bench-tested and reworked with real hydrophone-driven signals — including a wet test — before committing the tuned component values to a fixed board layout that's expensive to iterate on.",
      },
    ],
    validationResults: [
      {
        test: "Charge amplifier AC sweep",
        outcome:
          "Simulated midband gain of 19.74 dB against a 20.00 dB target (1.28% error), with upper and lower -3 dB corners landing within 2.6–3.7% of their theoretical values.",
      },
      {
        test: "Full-chain AC sweep across the 35–58 kHz passband",
        outcome:
          "Peak gain came in 7.75% below target (18.45 dB vs. 20.00 dB) and both passband edges landed within about 4–8% of their 35/58 kHz targets, but the resulting -3 dB bandwidth was 28.18 kHz against a 23.00 kHz target — a 22.5% overshoot, the largest error in the whole AC analysis.",
      },
      {
        test: "Transient response and phase check",
        outcome:
          "The output tracked the input in phase (after the deliberate 180° restoration in the buffer stage) and sat centered on the 1.65 V bias, at 788.7 mV peak-to-peak against a 950 mV theoretical amplitude.",
      },
      {
        test: "Harmonic rejection with 90 kHz and 135 kHz interferers injected",
        outcome: "The filter stripped both injected harmonics, leaving a clean 45 kHz tone at the output.",
      },
      {
        test: "10,000-run Monte Carlo tolerance sweep (Gaussian, 1% resistors / 5% capacitors)",
        outcome:
          "Worst-case channel-to-channel phase spread at 45 kHz came out to 27°, which the design's own analysis judged workable for short-range passive acoustic localization but non-trivial for TDOA timing precision.",
      },
      {
        test: "Bench bring-up of the Manhattan-style build",
        outcome:
          "The hand-built prototype, powered from a battery/buck-boost supply, produced a captured waveform on the oscilloscope confirming the stage chain is alive end-to-end; a basin (wet) test with the assembled frontend has also been run as a first check outside dry-bench conditions.",
      },
    ],
    failuresAndLessons: [
      {
        title: "-3 dB bandwidth overshot its target by 22.5%",
        whatHappened:
          "The simulated passband came out to 28.18 kHz wide against a 23.00 kHz design target — by far the largest error of any measured AC parameter, well beyond the 1.28–8.4% errors everywhere else in the same analysis.",
        rootCause:
          "The bandpass filter's two MFB stages run at Q factors up to 1.3, and high-Q MFB stages are inherently more sensitive to passive component tolerance than low-Q ones — the 1%/5% resistor and capacitor tolerances used compound across four cascaded 2nd-order stages instead of averaging out.",
        resolved: false,
        resolutionOrNextStep:
          "Tighter-tolerance components, or re-deriving the filter with a Leapfrog topology (which is inherently less tolerance-sensitive than cascaded MFB stages), are the two directions flagged for reducing this before it becomes a hardware problem.",
      },
      {
        title: "Group delay was never optimized for, and it shows",
        whatHappened:
          "The simulated chain carries roughly 9 µs of group delay, which a Butterworth response — chosen for its maximally flat magnitude and steep rolloff — does not control for.",
        rootCause:
          "Butterworth was picked to guarantee stopband rejection of thruster and EMI noise well outside 45 kHz, and that objective was prioritized over phase linearity at design time.",
        resolved: false,
        resolutionOrNextStep:
          "A Bessel-Butterworth hybrid filter is the planned fix — it trades some of the current stopband steepness for a flatter group delay, which matters directly once TDOA localization starts timing arrivals across channels.",
      },
      {
        title: "Hardware is still a hand-built prototype, not a fabricated board",
        whatHappened:
          "The only physical version of this frontend that exists is the Manhattan-style build: components soldered point-to-point onto copper islands, with no solder mask, no controlled trace impedance, and no fixed component placement.",
        rootCause:
          "SPICE validation was the deliverable at the design stage; PCB fabrication was deliberately deferred so the topology and tuned component values could be proven point-to-point first, where a wiring mistake costs a rework instead of a re-fabrication.",
        resolved: false,
        resolutionOrNextStep:
          "Lay out and fabricate a PCB once the Manhattan build's bring-up and wet testing are fully characterized, to get a real read on noise performance the hand-built ground plane can't guarantee.",
      },
    ],
    whatsNext:
      "PCB layout to replace the Manhattan prototype, a Bessel-Butterworth hybrid redesign to fix the group delay, tighter-tolerance or Leapfrog-topology component selection to close the bandwidth gap, and — once the analog front end is trusted — the DSP and Time Difference of Arrival (TDOA) localization work on FPGA that this whole stack exists to feed.",
  },
  /* Links only. The neuron card's figures needed a page, and a page is
     where links live; the write-up itself is the repo README, so nothing
     here restates it. */
  {
    slug: "analog-neuron",
    links: [
      {
        label: "GitHub",
        url: "https://github.com/dr-paradox-design/analog_neuron",
      },
    ],
  },
  {
    slug: "pipelined-risc-v",
    domainTags: ["Digital Design", "Computer Architecture", "RTL Verification"],
    /* Rewritten 2026-10-15 against the RTL, the commit messages and a fresh
       run of both regressions (pipeline 73/73, single-cycle 26/26). The repo's
       README lags its own code: it still describes the `.zero(1'b1)` trick,
       the 12-instruction subset, and an unchecked jal/lb roadmap item. So it
       is not the source of truth for this entry right now. Not claimed:
       "full RV32I". fence, ecall and ebreak are not implemented. */
    executiveSummary:
      "A from-scratch RV32I processor core in Verilog, built in two stages: first a Harris & Harris-style single-cycle datapath, then a 5-stage pipeline (IF-ID-EX-MEM-WB) cut from that same datapath. The pipeline resolves every hazard in hardware — EX/MEM and MEM/WB forwarding, a decode write-through bypass, load-use stalling and branch flushing — so the test program runs with zero NOPs. Both cores execute the RV32I integer ALU, branch, jump, upper-immediate and byte/halfword load-store instructions, checked by self-checking regressions of 73 assertions (pipeline) and 26 (single-cycle).",
    problemAndRequirements:
      "The goal was to understand pipelining by building it, not by reading about it: take a functionally-correct single-cycle RV32I core and turn it into a 5-stage pipeline built from the same functional units, so that a bug introduced while pipelining is provably a pipelining bug and not a datapath bug. Both cores share one set of functional units and are checked against the same architectural results, so the pipeline is verified against the single-cycle core's own behaviour rather than an external reference. Every hazard feature had a falsifiable definition of done: it deletes specific NOPs from the test program while the assertions keep passing.",
    systemArchitecture:
      "The single-cycle datapath (`single_core/`) holds the shared functional units: PC, instruction memory, a 32x32 register file, sign extension, ALU, a shared `Branch_Condition` unit, a shared `Load_Store_Unit`, data memory with per-byte write enables, and a control unit split into a main decoder and an ALU decoder. The pipeline (`src/`) reuses those units and separates five stage modules with four pipeline registers (IF/ID, ID/EX, EX/MEM, MEM/WB). Every signal carries a stage-suffix letter (F/D/E/M/W), so a value's name changes the moment it crosses a pipeline register. A forwarding unit in EX takes results from MEM and WB; a separate hazard unit beside the pipeline detects load-use pairs and drives stall and flush. Branches and jumps resolve in EX, and a taken one flushes the two wrong-path instructions behind it.",
    technicalDecisions: [
      {
        title: "One set of functional units, shared by both cores",
        decision:
          "Build the pipeline's stage modules out of the single-cycle core's own modules rather than forking pipeline-specific copies. The register file and PC stay frozen; when the ALU, decoders or memory needed to grow, the change went into the shared module and both cores picked it up.",
        alternativesConsidered:
          "Writing pipeline-specific versions of the datapath modules, or letting the two cores diverge as features were added.",
        reasoning:
          "Pipelining doesn't change a processor's functional units, it puts registers between them. Sharing them means the two cores can be cross-checked against each other, and any disagreement points at pipelining rather than at a functional unit that drifted between copies.",
      },
      {
        title: "Software-scheduled NOPs before any hazard hardware",
        decision:
          "Get the four pipeline registers and both backward paths working first, with every hazard scheduled by hand as NOPs, then add forwarding, the load-use stall and branch flush one at a time — each one judged by which NOPs it lets the program delete.",
        alternativesConsidered:
          "Building the hazard-detection unit, forwarding paths and branch-flush logic in the same pass that added the pipeline registers.",
        reasoning:
          "A fully software-scheduled pipeline has a hand-derivable timing model, so the registers and backward paths could be proven right in isolation. Adding hazard hardware on top of a known-good base kept a register-boundary bug and a hazard-logic bug distinguishable. Forwarding went first because it removed the most NOPs for the least logic.",
      },
      {
        title: "Distance-3 hazard closed in decode, not in the register file",
        decision:
          "Reproduce write-first, read-second register-file behaviour as a combinational write-through bypass in `Decode_Cycle.v`, instead of editing the shared register file.",
        alternativesConsidered:
          "The textbook fix: a register file that writes in the first half of the clock and reads in the second.",
        reasoning:
          "Forwarding reaches back two instructions and an ordinary register read is only safe from four back. At exactly three, the producer writes on the same edge the consumer latches its operands, so the consumer reads a stale value. The half-cycle register file would have meant changing the frozen shared module; the bypass gives the same result with no change to shared code.",
      },
      {
        title: "Branch condition moved out of the decoder entirely",
        decision:
          "Strip the zero-flag input from the main decoder so it emits only a raw branch bit, and evaluate the condition in a shared `Branch_Condition` module from funct3 plus the ALU flags, in whichever stage holds those flags (EX in the pipeline).",
        alternativesConsidered:
          "The earlier workaround: keep the decoder's zero input and tie it high in the pipeline (`x & 1 == x`) so it passed through the opcode bit, then redo the AND in EX.",
        reasoning:
          "The workaround worked for beq but papered over a layering mistake — a decoder in ID cannot compute a decision that depends on a flag produced in EX. Moving the decision out properly is what made bne, blt, bge, bltu and bgeu possible.",
      },
      {
        title: "Jumps reuse the branch flush; the link value rides the ALU result",
        decision:
          "OR jal/jalr into the existing taken-branch signal so the branch flush clears their two wrong-path slots, and substitute PC+4 for the ALU result in EX so the link value reaches rd through the existing forwarding, bypass and write-back paths.",
        alternativesConsidered:
          "A separate redirect path for jumps and a dedicated route for the link value to write-back.",
        reasoning:
          "Both jumps are unconditional redirects resolved in EX, which is exactly what the flush already handles. Injecting the link value where the ALU result normally sits meant forwarding, the decode bypass and write-back needed no changes.",
      },
    ],
    validationResults: [
      {
        test: "5-stage pipeline self-checking regression (73 assertions)",
        outcome:
          "All 73 pass on the current RTL with a zero-NOP test program, covering R- and I-type ALU ops, all six branch types, lui/auipc, jal/jalr, byte/halfword loads and stores, and dedicated cases that only pass if each hazard mechanism works.",
      },
      {
        test: "Single-cycle self-checking regression (26 assertions)",
        outcome:
          "All 26 pass on the same shared functional units, including the branch-condition and signed-overflow cases.",
      },
      {
        test: "Every hazard mechanism proven load-bearing by negative testing",
        outcome:
          "Each mechanism was disabled in turn and the failure matched the value predicted in the source: EX/MEM forwarding off gives x3 = 5, MEM/WB off gives x3 = 3, store-data forwarding off makes sw store a stale 0, the load-use stall off forwards the address instead of the data, branch flush off lets both wrong-path instructions run, and the write-through bypass off reads a stale value at distance 3.",
      },
      {
        test: "3-NOP data-hazard rule, verified experimentally before forwarding existed",
        outcome:
          "With only 2 NOPs between a dependent pair, the pipeline produced x3 = 5 instead of 8 — one operand correct, the other stale — exactly the signature the clock-cycle derivation predicts. Forwarding later removed the rule; the same instruction is still the regression's sharpest probe.",
      },
      {
        test: "New-instruction checks written to fail first",
        outcome:
          "The checks added for each instruction group were confirmed to fail on the old RTL — with the exact executed-as-add values where that was the bug — before passing on the fix. The jalr bit-0 clearing was also verified by mutation.",
      },
    ],
    failuresAndLessons: [
      {
        title: "Branch resolution was silently broken in the first single-cycle build",
        whatHappened:
          "beq decoded correctly but never redirected fetch: the ALU's zero flag was left unconnected, the control unit hardcoded zero to 0, and there was no branch-target adder or PC-source mux at all — every branch behaved as not-taken.",
        rootCause:
          "The control unit's zero input was left at a stub constant from an earlier stage of the build, and the branch-target hardware was never added when the branch opcode was wired in — the instruction looked complete because it decoded without error.",
        resolved: true,
        resolutionOrNextStep:
          "Wired the zero flag through and added the branch-target adder and PC-source mux. Each change is marked with a `//FIX:` comment in the RTL.",
      },
      {
        title: "Unrecognised ALU operations silently executed as add",
        whatHappened:
          "Every OP-IMM instruction ran as addi, and any funct3 the ALU decoder didn't recognise fell through to add — so andi, ori, slti, xor, sltu, the shifts and their immediate forms all produced add results. lui, auipc, jal and jalr decoded to all-zeros and did nothing. None of this raised an error.",
        rootCause:
          "The decoders' default paths were permissive: OP-IMM was given the plain-add ALUOp and unknown funct3 mapped to add, so unsupported instructions looked supported. The original regression only exercised the instructions that worked.",
        resolved: true,
        resolutionOrNextStep:
          "Decoded OP-IMM by funct3, widened ALUControl from 3 to 4 bits for xor, sltu and the shifter, and added the U- and J-type formats. Each group got checks that fail on the old decoder before passing on the fix.",
      },
      {
        title: "slt was wrong on signed overflow",
        whatHappened:
          "slt used only the sign bit of A - B — the standard textbook simplification — which gives the wrong answer when the subtraction overflows.",
        rootCause:
          "The sign bit alone is only the true comparison when there is no overflow; the correct signed less-than is N XOR V.",
        resolved: true,
        resolutionOrNextStep:
          "Switched slt to N XOR V, so slt and the signed branches agree, with overflow cases added to the regression.",
      },
    ],
    whatsNext:
      "PYNQ-Z2 FPGA synthesis and on-board verification. After that, branch prediction as a stretch goal: a taken branch still costs 2 flushed cycles and a load-use pair 1 stall — the core is correct, not yet fast.",
    links: [
      {
        label: "GitHub",
        url: "https://github.com/dr-paradox-design/5_Stage_Pipelined_RISC-V",
      },
    ],
  },

  /* Deliberately thin. This was a 24-hour hackathon with no surviving repo,
     so the method — tooling, partition offsets, how the encryption was
     broken — is not recorded anywhere and is not reconstructed here. Kept
     in prose rather than structured validationResults/technicalDecisions:
     Swastik confirmed the run had no real failure, and projectPage.ts's
     honesty guard requires a genuine failuresAndLessons entry the moment
     either of those arrays is non-empty. Forcing one in to unlock structure
     would be inventing a failure to satisfy a check written to prevent
     exactly that. Expand into full structure only if a real failure
     surfaces on review, or drop this comment if one already has. */
  {
    slug: "esp32-nvm",
    domainTags: ["Embedded Systems", "Firmware"],
    executiveSummary:
      "A 24-hour hackathon build centered on the ESP32's non-volatile storage (NVM). The team read a message the challenge had stored in NVM, decrypted it, and separately wrote their own data into NVM over serial — confirming both read and write access to persistent storage from outside the running firmware.",
    problemAndRequirements:
      "Non-volatile storage is what an ESP32 keeps across a power cycle. The challenge planted an encrypted message inside it; the task was to recover and decrypt that message, and to demonstrate write access by storing new data of the team's own.",
  },

  {
    slug: "auv-sim",
    domainTags: ["Control Theory", "Marine Robotics", "Numerical Simulation", "State Estimation"],
    /* This page is the simulator write-up. The card now covers all three
       Makara strands, so the summary opens by placing the simulator among
       them and the links point at the other two repos. The estimator and LQI
       have no write-up of their own here; their numbers come from their
       READMEs and must keep those READMEs' caveats. */
    executiveSummary:
      "This page covers the simulator, one of three strands of Swastik's work on Makara, the team's AUV; the other two are a state estimator tested on the vehicle's recorded logs and an LQI controller with its thrust layer, both linked below. The simulator is a 6-DOF nonlinear model for a BlueROV2-Heavy class underwater vehicle, written to be trusted rather than merely to run. The plant, environment, and a fixed-step simulator driving a discrete controller sit behind a seven-suite validation testbench that checks the model against closed-form solutions, conservation laws, frame invariance, and a second independent implementation. Every check reports a number rather than a pass/fail, so a margin can be watched degrading before it crosses a tolerance. Runs unmodified in MATLAB and GNU Octave with no toolboxes.",
    problemAndRequirements:
      "A vehicle simulator is only worth as much as the confidence that its physics are right, and the usual failure mode is a model that looks plausible, runs clean, and is quietly wrong — a sign error in a Coriolis term or a mis-tracked relative velocity produces trajectories that pass the eye test. The requirement was a plant whose correctness is established by independent evidence before any controller result is quoted from it, and which fails loudly when a change breaks the physics rather than silently degrading.",
    systemArchitecture:
      "The state is x = [eta; nu] in a NED navigation frame with a body frame of x-forward, y-starboard, z-down, governed by eta_dot = J(eta)nu and M nu_dot + C_RB(nu)nu + C_A(nu_r)nu_r + D(nu_r)nu_r + g(eta) = tau_thr + tau_dist, with M = M_RB + M_A. Added mass and damping act on the water-relative velocity nu_r while rigid-body Coriolis acts on nu. Both Coriolis matrices are produced by the same m2c(M, nu) routine, so skew-symmetry holds by construction and is then checked rather than assumed. Around the plant sit an environment layer (depth-sheared current with gusts, plus a smooth band-limited disturbance wrench), a thruster chain of weighted-pseudoinverse allocation with saturation feeding a first-order lag with deadband, and a simulator that runs a zero-order-hold controller at 50 Hz against a plant integrated by RK4 at 500 Hz. A separate quaternion implementation of the plant exists purely as a cross-check and shares no attitude or restoring code with the Euler-angle version.",
    technicalDecisions: [
      {
        title: "A second, independent plant implementation kept solely as a cross-check",
        decision:
          "quat_plant is a full quaternion-based implementation of the same vehicle, maintained in parallel with the Euler-angle auv_plant and run against it through a 20-second aggressive manoeuvre, where the two agree to 1e-12.",
        alternativesConsidered:
          "The cheaper option is one implementation plus unit tests on its subroutines, which is what most vehicle simulators ship.",
        reasoning:
          "Two implementations that share their subroutines can only confirm each other's typos. The cross-check is only meaningful because the two paths share no attitude code and no restoring code, so agreement is evidence about the physics rather than about the plumbing. The same reasoning produced a second derivation of the restoring term, computed from the rotation matrix rather than in trig form.",
      },
      {
        title: "Physical discrepancies reported as INFO, never as test failures",
        decision:
          "The benchmark suite reports disagreements with published vehicle data as informational findings, and only structural and analytic checks are allowed to fail the run.",
        alternativesConsidered:
          "Asserting the benchmark comparisons as hard tolerances alongside everything else.",
        reasoning:
          "A disagreement with the literature is a finding about the model or about the literature, not a regression. Turning it into a red FAIL creates pressure to loosen the tolerance until it passes, which destroys the signal. Keeping it as INFO means the number stays visible and uncomfortable without corrupting the suite that guards correctness.",
      },
      {
        title: "Every check reports an error magnitude, not a pass/fail",
        decision:
          "run_validation prints quantitative errors against tolerances for all seven suites rather than a list of PASS labels.",
        alternativesConsidered:
          "A conventional boolean test harness.",
        reasoning:
          "A number that used to read 1e-12 and now reads 1e-5 still passes, but something changed — and that is exactly the signal worth catching while the edit that caused it is still fresh. Booleans discard the margin, which is the part that moves first.",
      },
      {
        title: "Parameters tagged by provenance rather than presented as equally solid",
        decision:
          "Each entry in auv_params carries a [measured], [CAD estimate], [literature] or [datasheet] tag; hydrodynamic derivatives come from Wu (2018), thruster geometry from the nominal BlueROV2 Heavy, and actuator limits from the T200 datasheet.",
        alternativesConsidered:
          "A flat parameter file, which is the norm.",
        reasoning:
          "The validation suite can prove the equations are integrated correctly but can say nothing about whether the numbers describe the actual vehicle. Tagging provenance makes the boundary between a verified model and an assumed parameter visible at the point of use, and is what makes the two open benchmark findings legible as parameter problems rather than code problems.",
      },
    ],
    validationResults: [
      {
        test: "Analytic suite — reduced parameter cases with closed-form solutions",
        outcome:
          "With neutral buoyancy and r_g = r_b = 0, a single-axis excitation stays on that axis, so the full 6-DOF code can be integrated and compared against exact solutions. Surge with linear drag matched its exponential to 1e-11; surge with quadratic drag matched u_ss*tanh(t/T) to 1e-11; terminal velocity matched the root of k u^2 + c u - X = 0 to 7e-12; heave with linear drag matched to 3e-11; the undamped roll pendulum matched wn = sqrt(zb*B/M44) to 2e-5 relative. Each case also asserts the off-axis states stayed at zero, so the comparison is meaningful rather than accidental.",
      },
      {
        test: "Cross-check suite — quaternion plant against Euler plant",
        outcome:
          "Both implementations driven through the same 20-second aggressive manoeuvre agree to 1e-12, sharing no attitude or restoring code.",
      },
      {
        test: "Conservation and invariance suites",
        outcome:
          "Momentum, angular momentum, energy, and passivity checks constrain the Coriolis and kinematics terms; yaw-rotation and Galilean-boost checks in a uniform current constrain the water-relative velocity bookkeeping. The Galilean check now passes at 2e-11 (see failures below for what it caught first).",
      },
      {
        test: "Numerics suite — integrator accuracy and convergence order",
        outcome:
          "RK4 compared against a tight ode45 reference, with the observed convergence order measured rather than assumed, guarding against step-size and non-smoothness problems.",
      },
      {
        test: "Closed-loop depth and heading hold across three scenarios",
        outcome:
          "A 50 Hz zero-order-hold controller drives the 500 Hz plant through saturating actuators with 0.15 s of lag, in still water, in a 0.25 m/s sheared current with gusts, and under deliberate model mismatch where the controller believes the vehicle is 10% more buoyant than it is. The demonstration also shows what the integral term is for: with perfect restoring feedforward and no model error it earns nothing and costs overshoot, since the PID zero at -Kp/Ki walks in towards the closed-loop poles — its value only appears under mismatch.",
      },
    ],
    failuresAndLessons: [
      {
        title: "The Galilean invariance test failed on its first run, by 1.4 m",
        whatHappened:
          "A vehicle in a uniform current did not follow the still-water trajectory advected by that current, and the error grew every time the vehicle turned.",
        rootCause:
          "The plant had assumed a slowly varying current and set nu_r_dot = nu_dot, which is what nearly every ROV implementation does. That is wrong even for a perfectly constant current in NED, because the current expressed in the body frame still rotates with the vehicle: d/dt (R' nu_c) = -omega x (R' nu_c) + R' dnu_c/dt, so the added-mass term contributes an extra M_A * nu_c_b_dot.",
        resolved: true,
        resolutionOrNextStep:
          "auv_plant now carries the term and the invariance check passes at 2e-11. The lesson is the reason the suite exists: this is a bug that produces entirely plausible trajectories and would never have been caught by inspection or by a plot.",
      },
      {
        title: "The literature damping disagrees with the manufacturer's top speed by a factor of 2.6",
        whatHappened:
          "Wu (2018)'s Xu|u| = -18.18 predicts a top speed of 2.39 m/s at 113 N of net surge thrust. Blue Robotics quotes 1.5 m/s. Matching the published spec would require Xu|u| of about -47.6.",
        rootCause:
          "At least one of the two is wrong for this vehicle, and it is not yet established which. A large number of BlueROV2 control papers use these derivatives without checking them against the quoted speed.",
        resolved: false,
        resolutionOrNextStep:
          "A bollard-pull test plus a timed straight run settles it in an afternoon. Until then the drag parameters are explicitly not trustworthy for quantitative claims, and the finding is reported as INFO rather than buried.",
      },
      {
        title: "The open-loop pitch axis is unstable above roughly 0.71 m/s",
        whatHappened:
          "The destabilising Munk moment, 0.5*(Zwdot - Xudot)*U^2*sin(2*alpha), overtakes the only restoring term available — the BG righting moment zg*W*sin(theta), which peaks at 2.26 N m. In simulation, 0.85x that speed produces a 21 degree peak pitch and 1.3x produces a tumble.",
        rootCause:
          "Either the real vehicle genuinely does this, or the diagonal damping model is too weak in pitch. Which one is an open and concretely testable question.",
        resolved: false,
        resolutionOrNextStep:
          "It bounds any speed envelope a controller built on this model can honestly claim, so it needs resolving against the physical vehicle before quantitative control claims are made. Reported as INFO for the same reason as the damping finding.",
      },
      {
        title: "Known modelling gaps left explicit rather than papered over",
        whatHappened:
          "The depth-shear contribution to the current derivative, dnu_c/dz * zdot, is still neglected, and the Euler-angle kinematics are singular at pitch of plus or minus 90 degrees.",
        rootCause:
          "The shear term matters only for vertical transits through a strong shear layer, and the singularity is inherent to the Euler parameterisation rather than a defect.",
        resolved: false,
        resolutionOrNextStep:
          "Through-vertical manoeuvres are run on quat_plant, which has no singularity. The shear term is documented as a known omission with its regime of validity stated, so a future user knows exactly when it stops being safe to ignore.",
      },
    ],
    whatsNext:
      "On the other two strands: the 16-state ESKF has been run on two recorded ROS 2 logs, where an IMU–DVL kinematic fit measured the DVL mounted at −135° while the transforms said 0°; the logs have no ground truth, so those results are consistency, not accuracy. The per-axis LQI passes its 20 model-only tests and is parked until the thrust layer is done — bidirectional-DShot RPM control on the Pico 2 already holds a T100 within 0.2–0.5 % on the bench, and the next fix is a speed wall near 590 RPM found in the in-water T200 lag test. On the simulator itself: measuring the vehicle's own hydrodynamic parameters — a bollard-pull test and a timed straight run — to settle the damping discrepancy and replace the literature derivatives, which the parameter provenance tags are already structured for. Resolving the pitch-instability question against the physical vehicle. The placeholder depth/yaw PID exists to exercise the workflow rather than to be a contribution; the harness already models the 50 Hz zero-order hold, actuator saturation and lag that the LQI will have to survive.",
    links: [
      {
        label: "Estimator — AUV_Control",
        url: "https://github.com/dr-paradox-design/AUV_Control",
      },
      {
        label: "LQI & thrust layer — makara_lqr",
        url: "https://github.com/auvnitrkl/makara_lqr",
      },
    ],
  },

  /* Two things on this page are confirmed by Swastik directly and should not be
     softened: the system ran fully autonomously (the rules allowed a manual
     fallback at a scoring penalty, so this is a real result, not a detail), and
     one aircraft was lost to a flyaway during testing.

     `problemAndRequirements` is detailed because NIDAR 2025's disaster-
     management track is a *published* problem statement — the flood scenario,
     the 30-hectare survey area, the two drone roles, the 5x10x20 cm / 200 g
     survival kit, the geotagging, speaker and live-video requirements, and the
     autonomy-or-penalty rule all come from the organisers' own brief (MeitY +
     Drone Federation India, under SwaYaan). Stating what the competition asked
     for is not a claim about what this team delivered, and the two must not be
     allowed to blur: `systemArchitecture` below lists only the subsystems
     Swastik confirmed, which is deliberately a subset of the requirements. Do
     not promote a requirement into an achievement because it would round the
     section out — the speaker link and the geotag pipeline are required of
     every entrant and unverified here.

     There are still no `technicalDecisions`: a gimballed downward camera is a
     design choice, but the alternatives weighed and the reasoning behind it are
     not recorded, and that type requires both. Inventing the reasoning is the
     exact failure mode this file exists to prevent. Same for
     `validationResults` — no test figures survive. */
  {
    slug: "disaster-management-drones",
    domainTags: ["Robotics", "Autonomous Systems", "Aerial Vehicles"],
    executiveSummary:
      "A two-drone system entered in NIDAR 2025 — the National Innovation Challenge for Drone Application and Research, run by MeitY and Drone Federation India under the SwaYaan initiative — against the disaster-management problem statement, which pairs a scout drone with a delivery drone. The system flew fully autonomously, which the rules treated as the unpenalised path: manual operation was allowed but cost score. It placed Rank 9 out of more than 70 teams. Swastik worked on the flight controller and mission planning, and on hardware manufacturing and testing, alongside Priyaranjan.",
    problemAndRequirements:
      "The published scenario is a coastal town after a flood: water has entered homes, residents have evacuated or taken shelter on rooftops without food, water or medicine, and 48 hours later the rain has stopped and the wind has dropped but the water is still high and people are still stranded. Teams had to field two cooperating drones. The scout drone surveys roughly 30 hectares to locate survivors, streams live video back to a command station, geotags each survivor's position, and carries a mounted speaker so an operator can speak to the people it finds. The delivery drone then flies survival kits — 5 x 10 x 20 cm, 200 g — out to those geotagged positions. Both aircraft were to run autonomously and report to a single unified command centre; flying them manually from separate control stations was permitted but carried a scoring penalty.",
    systemArchitecture:
      "Two aircraft with split roles, operating without a pilot in the loop. The scout carries a downward-facing camera on a gimbal and scans the ground beneath it to detect people — the gimbal being what keeps the camera pointed at the ground while the airframe pitches and rolls to move, which is the difference between a usable image stream and one that swings with every attitude change. The delivery aircraft carries the 200 g medicine kit that the challenge specified as the payload. Both fly their missions autonomously rather than under manual control.",
    failuresAndLessons: [
      {
        title: "Flyaway during testing",
        whatHappened:
          "One of the aircraft failed in flight during testing and flew away, and was not brought back under control.",
        rootCause:
          "Not established in what is recorded of the build. It is left open here rather than attributed to a plausible-sounding cause, because a flyaway has several very different explanations — a lost control link, a GPS or compass fault feeding bad position into the controller, a mode or failsafe misconfiguration, a power problem — and guessing between them would be worth nothing to anyone reading this.",
        resolved: false,
        resolutionOrNextStep:
          "The team went on to fly the mission autonomously at the competition. The diagnosis itself is the gap: the value in a flyaway is entirely in the log review afterwards, and writing that up is the single largest improvement still available to this page.",
      },
    ],
    links: [
      {
        label: "NIDAR — official challenge site",
        url: "https://www.nidar.org.in/",
      },
    ],
  },

  /* Corrected from "3d-printed-quadcopter": this is a legged robot, not a
     flying one. The three photographs show hinged leg-linkage brackets, a
     lattice chassis, and servo motors at the joints — no rotors, no
     propellers, no airframe. The earlier copy inferred "rotors" and "thrust
     load" from the word "quad-" without ever looking at the images, which is
     the exact failure `AGENTS.md`'s no-fabrication rule exists to prevent.
     Fixed the moment it was caught; left this comment so the mistake and the
     fix are both on the record rather than just the fix.

     Kept to what the photographs and Swastik's own account support: designed
     in SolidWorks, printed, wired with motors, ESCs, a flight-controller
     board and a battery, and powered up. No leg count, gait, or control
     scheme is recorded, so none is claimed here.

     Note what this page does not say: it does not say the robot walked.
     "Stood and held its own weight under power" is what was reported, and the
     distance between that and a walking gait is exactly the distance an
     interviewer will probe. The portfolio card carries the same restraint for
     the same reason. If it walked, both strings should be upgraded together. */
  {
    slug: "3d-printed-quadruped",
    domainTags: ["Mechanical Design", "CAD", "Additive Manufacturing"],
    executiveSummary:
      "A second-year quadruped robot taken from a blank CAD document to powered hardware, solo. The leg linkages and chassis were modelled in SolidWorks, 3D printed, then assembled with motors, ESCs, a flight-controller board and a battery, and brought up until it stood and held its own weight under power.",
    problemAndRequirements:
      "The point of the build was ownership of the whole path rather than the result: not assembling a kit chassis, but designing every structural part, producing it, and finding out what survives contact with real actuators and real load. That framing sets the hard constraint, which is the material — printed plastic has to take the load at each leg joint without the linkage binding or the pin holes wearing oval, and hold its shape under the robot's own weight while staying light enough for the actuators to move. Every part also had to be printable on a hobby machine, which limits how thin a wall or how unsupported a span the design is allowed to ask for.",
  },

  /* Aquatic hackathon. Deliberately two paragraphs and no further: the
     whole machine was a team build and Swastik owned one board on it, so
     this page is about that board and says so in the first sentence.
     What the platform surveils, how it was improved after the event, and
     what drove the specific topology are all unrecorded — the previous
     version of this entry did not exist at all for exactly that reason,
     and it exists now only because "surveillance platform" and "thrusters"
     are finally confirmed.

     The single-layer discussion is reasoning from a confirmed fact (it was
     etched in house, one copper face), not an inferred design story. It
     does not claim how the crossings were actually resolved, because the
     photograph does not show the underside and nobody has said. */
  {
    slug: "aquatic-robotics",
    domainTags: ["PCB Design", "Fabrication", "Aquatic Robotics"],
    /* Does not restate the platform: the card summary is already rendered as
       this page's lede, directly above, and repeating it verbatim is the
       most visible way to make a short page look padded. This paragraph
       starts where the lede stops — at scope. */
    executiveSummary:
      "Swastik owned one part of a team build: the propulsion electronics. He designed the interconnect board that ties the machine's thruster ESCs to their power distribution and control lines, etched and populated it in house instead of ordering it from a fab, and tested it on the platform. The frame, the sensing, and the changes made in the versions after the hackathon were other people's work and are not documented here.",
    problemAndRequirements:
      "The board sits between the controller and the thrusters. It has to distribute battery power to each ESC and carry that ESC's control signal out to it, with the high-current propulsion paths and the low-current signal paths running across the same small board without interfering. The fabrication method set the harder constraint: etching in house means a single copper layer, so the routing has to come out planar or be bridged by hand — there is no second layer and no via to escape a crossing with. The trade that buys is turnaround against tolerance, a board in an afternoon rather than a week, at track widths and edge quality a hackathon can live with and a product could not.",
  },
];
