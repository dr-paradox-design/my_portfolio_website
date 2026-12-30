/**
 * lib/data/portfolio.ts
 *
 * The complete engineering inventory, organised by technical domain
 * rather than chronology.
 *
 * **This file owns project identity and routing.** `workItems` is the single
 * list; an item gets a page at `/projects/<slug>` the moment it is given a
 * `slug`, and the page renders whatever that item actually has — photos,
 * video, and (optionally) the deep write-up in `projects.ts` keyed by the
 * same slug.
 *
 * `projects.ts` is a *sidecar*, not a parallel inventory. It holds only the
 * long-form content: decisions, validation, failures. Most items will never
 * have an entry there and that is fine.
 *
 * The rule that keeps this honest: give an item a `slug` when there is
 * something to show behind it, not before. `lib/data/projectPage.ts` fails
 * the build if a routed slug resolves to an empty page.
 */

import type { StaticImageData } from "next/image";

/* Photos are imported, not referenced by path string.
 *
 * Three things this buys, all of which matter here:
 *   1. `next/image` learns each file's intrinsic width and height, which is
 *      what lets the project gallery show a photo at its true size instead
 *      of upscaling it into a fixed frame. These are WhatsApp-compressed
 *      phone shots — several are barely 200px on the long edge — so knowing
 *      the real resolution is not a nicety.
 *   2. `placeholder="blur"` works with no extra work.
 *   3. A typo in a filename is a build error, not a 404 nobody notices. */
import nidarArena from "@/public/projects/nidar-arena.png";
import nidarDrones from "@/public/projects/nidar-drones.webp";
import nidarFinalTest from "@/public/projects/nidar-final-test.png";
import nidarNightTest from "@/public/projects/nidar-night-test.png";
import eyantraFirstTask1 from "@/public/projects/eyantra-first-task-1.png";
import eyantraFirstTask2 from "@/public/projects/eyantra-first-task-2.png";
import eyantraSimPidTuning from "@/public/projects/eyantra-sim-pid-tuning.webp";
import eyantraDrone from "@/public/projects/eyantra-drone.png";
import eyantraTestSetup from "@/public/projects/eyantra-test-setup.png";
import eyantraTeammates from "@/public/projects/eyantra-teammates.png";
import eyantraCompetitionDay from "@/public/projects/eyantra-competition-day.webp";
import eyantraVideoPoster from "@/public/projects/eyantra-video-poster.webp";
import aquaticEscBoardEtched from "@/public/projects/aquatic-esc-board-etched.webp";
import aquaticEscBoardPopulated from "@/public/projects/aquatic-esc-board-populated.webp";
import aquaticTeamCertificates from "@/public/projects/aquatic-team-certificates.webp";
import quadrupedCad from "@/public/projects/quadruped-cad.webp";
import quadrupedPrintedParts from "@/public/projects/quadruped-printed-parts.webp";
import quadrupedAssembled from "@/public/projects/quadruped-assembled.webp";
import sensorFusionHitlSetup from "@/public/projects/sensorfusion-hitl-setup.webp";
import sensorFusionPositionTest from "@/public/projects/sensorfusion-position-test.webp";
import flightControllerIso from "@/public/projects/flight-controller-iso.webp";
import flightControllerTop from "@/public/projects/flight-controller-top.webp";
import flightControllerBottom from "@/public/projects/flight-controller-bottom.webp";
import tiburonTeamSauvc from "@/public/projects/tiburon-team-sauvc.webp";
import tiburonPoolTest from "@/public/projects/tiburon-pool-test.webp";
import tiburonBenchTest from "@/public/projects/tiburon-bench-test.webp";
import tiburonIeeeOesBanner from "@/public/projects/tiburon-ieee-oes-banner.webp";
import acousticControllerLayoutTop from "@/public/projects/acoustic-controller-layout-top.webp";
import acousticControllerLayoutLayers from "@/public/projects/acoustic-controller-layout-layers.webp";
import acousticFrontendManhattanBuild from "@/public/projects/acoustic-frontend-manhattan-build.webp";
import acousticFrontendPowerSupply from "@/public/projects/acoustic-frontend-power-supply.webp";
import acousticFrontendBenchBringup from "@/public/projects/acoustic-frontend-bench-bringup.webp";
import acousticFrontendWetTest from "@/public/projects/acoustic-frontend-wet-test.webp";
import esp32DevkitBoard from "@/public/projects/esp32-devkit-board.webp";
import auvSimDepthHold from "@/public/projects/auv-sim-depth-hold.webp";
/* Figures, not photos: each one is copied unchanged (resized, re-encoded)
   from the project's own repo, where the script that drew it also lives.
   Makara: auvnitrkl/makara_lqr firmware/bench_results and
   dr-paradox-design/AUV_Control real_data/results. Neuron:
   analog_neuron docs/img. RISC-V: Figure 1 of docs/RV32I_Single_Cycle_Core.pdf. */
import makaraRpmStepControl from "@/public/projects/makara-rpm-step-control.webp";
import makaraEskfTrajectories from "@/public/projects/makara-eskf-trajectories.webp";
import makaraT200LagTest from "@/public/projects/makara-t200-lag-test.webp";
import neuronLayout from "@/public/projects/neuron-layout.webp";
import neuronTransfer from "@/public/projects/neuron-transfer.webp";
import neuronSchematic from "@/public/projects/neuron-schematic.webp";
import neuronBlockDiagram from "@/public/projects/neuron-block-diagram.webp";
import riscvSingleCycleDatapath from "@/public/projects/riscv-single-cycle-datapath.webp";

/** "design" = the design work has stopped and nothing was fabricated. */
export type WorkStatus = "complete" | "ongoing" | "upcoming" | "design";

/** Relative weight in the profile — drives ordering and emphasis, not truth. */
export type WorkTier = "flagship" | "major" | "supporting" | "foundational";

export type WorkDomain =
  | "Autonomous Systems & Robotics"
  | "Digital Design & Computer Architecture"
  | "Analog, Mixed-Signal & Instrumentation"
  | "Embedded Systems & Firmware";

/**
 * A photograph of the built thing.
 *
 * Optional on purpose. A card with no photos renders exactly as it did
 * before — no empty frame, no "photo coming soon" box — so photos can be
 * added one project at a time without any card ever looking broken.
 *
 * Convention: drop the file in `public/projects/` and point `src` at it.
 *
 * **Order is the gallery order** — tell the story of the build from first
 * task to competition day. The card hero is a separate concern: flag one
 * image with `cover` and the cards will lead with that instead of the first
 * one. Without a flag the cards fall back to `images[0]`.
 */
export interface WorkImage {
  /** A static import from `public/projects/`, never a path string. */
  src: StaticImageData;
  /** Required — describe what is actually in the frame, not the project. */
  alt: string;
  /** Shown under the hero image. Keep it to a few words. */
  caption?: string;
  /**
   * CSS object-position. Card bands are 16:9, so portrait phone photos get
   * cropped hard — set this to "50% 30%" or similar to keep the subject.
   * Cards only — the project page shows photos at their natural ratio and
   * never crops, so `focus` has no effect there.
   */
  focus?: string;
  /**
   * Lead this project's cards with this photo, regardless of where it sits
   * in the narrative sequence. At most one per project; the first flagged
   * one wins.
   */
  cover?: boolean;
}

/**
 * A YouTube video of the thing working.
 *
 * Deliberately stores the bare video ID rather than a URL: the embed URL,
 * the watch URL, and the privacy-preserving `youtube-nocookie` host are all
 * derived from it, so there is exactly one place a malformed link could
 * enter and it is validated by shape.
 *
 * `poster` is required and must be a local image. Pulling the thumbnail
 * from `i.ytimg.com` would mean a remote image host in `next.config.ts`, a
 * build-time dependency on Google, and a broken frame whenever
 * `maxresdefault.jpg` doesn't exist for a given upload.
 */
export interface WorkVideo {
  /** YouTube video ID only — e.g. "dQw4w9WgXcQ", never a full URL. */
  youtubeId: string;
  /** Used as the iframe title and the play button's accessible name. */
  title: string;
  /** A local still frame. See above — never a remote thumbnail. */
  poster: WorkImage;
  /** Shown under the player. */
  caption?: string;
  /** Label on the outbound link. Defaults to "Watch on YouTube". */
  linkLabel?: string;
}

export interface WorkItem {
  title: string;
  domain: WorkDomain;
  status: WorkStatus;
  tier: WorkTier;
  summary: string;
  technologies: string[];
  /** Where the work happened, e.g. a competition or lab. */
  context?: string;
  /**
   * Opens a page at `/projects/<slug>`. Set this only when the item has
   * photos, video, or a `ProjectDetail` behind it — the build fails
   * otherwise, on purpose.
   */
  slug?: string;
  /** Photos of the build, in narrative order. Absent until real photos exist. */
  images?: WorkImage[];
  /**
   * What `images` holds. "figures" — plots, layouts, diagrams copied from
   * the project's repo — retitles the page section so a chart is never
   * presented as a photograph. Defaults to photos.
   */
  mediaKind?: "photos" | "figures";
  /** Video of it working. Absent until a real upload exists. */
  video?: WorkVideo;
  /**
   * Public source repository, rendered as a link on the card itself.
   *
   * **Only for items with no `slug`.** An item that has a page already has
   * somewhere better to put its links — `ProjectDetail.links` renders them
   * in a proper row there — and, more practically, a card with a `slug` *is*
   * a `<Link>`, so an anchor inside it would be a nested anchor. The two are
   * mutually exclusive and `projectPage.ts` fails the build if both are set.
   *
   * This exists because a repo is sometimes the only thing behind an item.
   * Work that is real and public but has no photographs and no write-up
   * would otherwise render as a dead card, which undersells it.
   */
  repoUrl?: string;
  /**
   * Set when the card tells one episode of another project (that project's
   * slug). It gets its own page but is not counted as a separate build in
   * `portfolioStats`.
   */
  episodeOf?: string;
}

/** Domain order used for grouping in the UI. */
export const workDomains: WorkDomain[] = [
  "Autonomous Systems & Robotics",
  "Digital Design & Computer Architecture",
  "Analog, Mixed-Signal & Instrumentation",
  "Embedded Systems & Firmware",
];

/**
 * An entry earns its place by describing work that exists. Two were removed
 * for failing that: "Analog Compute-in-Memory" ("In progress — no results
 * yet") and "Headphone Electronics Reverse Engineering" ("Not yet started").
 * Both rendered as full cards in the inventory while saying, in their own
 * summary, that there was nothing to see — which reads as padding and makes
 * a visitor discount the cards either side of them.
 *
 * The analog-compute direction now has a result: the SKY130 analog neuron
 * is a work item, and the "Mixed-signal acquisition to analog compute"
 * thread ends on it rather than on an unstarted compute-in-memory idea.
 */
export const workItems: WorkItem[] = [
  // ── Autonomous Systems & Robotics ───────────────────────────────
  {
    title: "Tiburon AUV Platform",
    domain: "Autonomous Systems & Robotics",
    status: "complete",
    tier: "flagship",
    summary:
      "Autonomous underwater vehicle built from scratch over roughly 1.5 years — mechanical design, manufacturing, electronics, software, and system integration. Owned the firmware, sensor interfaces, state estimator, and the 6-DOF control and thrust-allocation chain.",
    technologies: [
      "RP2350",
      "C++",
      "ROS2",
      "EKF",
      "MATLAB",
      "VectorNav VN-200",
      "Teledyne DVL",
    ],
    context: "Team Tiburon — Captain (until Oct 2026) & Firmware Lead",
    slug: "tiburon-auv",
    /* Build-up order: pool validation, then the bench/debug setup, then the
       competition itself — team photo as the cover, banner last since it is
       venue signage rather than the team or the vehicle. */
    images: [
      {
        src: tiburonPoolTest,
        alt: "Teammates crouched on a poolside mat working on the AUV, with the swimming pool used for testing visible behind them",
        caption: "Pool testing",
        /* Ceiling lighting fills the top of this frame; bias the 16:9 crop
           down onto the people and the vehicle. */
        focus: "50% 65%",
      },
      {
        src: tiburonBenchTest,
        alt: "The AUV on a paved courtyard floor, tethered by cables to a laptop, with three teammates seated around it",
        caption: "Bench debugging setup",
      },
      {
        src: tiburonTeamSauvc,
        alt: "The Team Tiburon members standing behind the AUV on a table at the SAUVC competition, with the event's banners behind them",
        caption: "Team Tiburon at SAUVC 2026",
        cover: true,
        /* Portrait phone photo — bias the 16:9 crop up onto the team's faces
           and the vehicle, not the floor below the table. */
        focus: "50% 35%",
      },
      {
        src: tiburonIeeeOesBanner,
        alt: "A tall IEEE Oceanic Engineering Society banner reading \"To the Ocean, Through Hard Work\", standing against a wall near a staircase",
        caption: "IEEE OES at SAUVC 2026",
        focus: "50% 30%",
      },
    ],
  },
  {
    title: "Makara AUV — Simulation, Estimation & Control",
    domain: "Autonomous Systems & Robotics",
    status: "ongoing",
    tier: "major",
    /* One card for all of Swastik's Makara work (he asked for the two cards to
       be joined, 2026-12-24): the simulator (the case study behind this slug),
       the ESKF on recorded logs (dr-paradox-design/AUV_Control) and the LQI +
       thrust layer (auvnitrkl/makara_lqr, all his commits). Keep each strand's
       honest status: the logs have no ground truth, and the LQI is unit-tested
       on the model only and parked until the thrust layer works. */
    summary:
      "Three strands of work on Makara, the team's AUV. A 6-DOF nonlinear simulator in MATLAB/Octave behind a seven-suite validation testbench. A 16-state error-state Kalman filter run on the vehicle's recorded ROS 2 logs, where an IMU–DVL kinematic fit measured the DVL mounted at −135° while the transforms said 0° — an error the vehicle's own estimator shared. And a per-axis LQI controller with its thrust layer: bidirectional DShot RPM control on the Pico 2 that holds a T100 within 0.2–0.5 % on the bench, plus in-water T200 lag measurements. The logs have no ground truth, and the LQI is unit-tested on the model but not yet run on the vehicle.",
    technologies: [
      "MATLAB",
      "Python",
      "6-DOF dynamics",
      "ESKF",
      "LQI",
      "ROS 2",
      "DShot",
      "RP2350",
      "Thrust allocation",
    ],
    slug: "auv-sim",
    mediaKind: "figures",
    /* Order follows the card: simulator, estimator, control. The RPM step
       test is the cover because it is the most legible at card size. */
    images: [
      {
        src: makaraRpmStepControl,
        alt: "Two-panel plot titled 'Closed-loop RPM control on the bench thruster (Bluejay, bidirectional DShot300)'. Top: target propeller speed steps of 1000, 2000, 1500 and −1500 RPM in orange, with the measured ESC telemetry in blue tracking each step, settle times annotated as 1.41 s, 0.20 s, 0.12 s and 0.79 s. Bottom: the throttle output in percent.",
        caption: "Closed-loop RPM control on the bench",
        cover: true,
      },
      {
        src: auvSimDepthHold,
        alt: "Six-panel MATLAB figure titled with NED position, attitude, body linear and angular velocity, post-lag thruster forces, and a heave force budget, showing a depth step to 1 m then 1.5 m and a 45 degree yaw step settling without steady-state error",
        caption: "Simulator: depth and heading hold",
      },
      {
        src: makaraEskfTrajectories,
        alt: "North-versus-east plot of four estimated tracks over the 0–1250 s segment of a recorded log, aligned at the start: robot_localization in orange, DVL dead reckoning dashed grey, the ESKF in blue and the Python EKF in green. The blue, green and grey tracks follow each other closely while the orange track takes a visibly different path.",
        caption: "Recorded log: ESKF vs robot_localization (no ground truth)",
      },
      {
        src: makaraT200LagTest,
        alt: "Three stacked plots over about 210 seconds: throttle command steps with the fitted lag in milliseconds printed at each step, the measured RPM following them, and thrust computed from RPM in newtons.",
        caption: "In-water T200 lag test",
      },
    ],
  },
  {
    title: "The 135° Sensor Fault",
    domain: "Autonomous Systems & Robotics",
    status: "complete",
    tier: "major",
    /* The team reported the misalignment first; his fit confirmed it and put
       a number on it (AUV_Control real_data/README.md). Don't write that he
       discovered it unaided. */
    summary:
      "Two position estimators agreed with each other and were both wrong: Makara's velocity sensor (DVL) was mounted 135° from where the software said it was. The team suspected the mounting; Swastik confirmed and measured it from the recorded data alone, by finding the rotation at which the DVL's velocity changes match the IMU's acceleration.",
    technologies: ["Python", "Root-cause analysis", "IMU", "DVL", "ESKF", "ROS 2"],
    context: "Team Tiburon — Makara AUV",
    slug: "dvl-mounting-fault",
    episodeOf: "auv-sim",
  },
  {
    title: "Autonomous Disaster-Management Drones",
    domain: "Autonomous Systems & Robotics",
    status: "complete",
    tier: "major",
    summary:
      "Two cooperating drones for the NIDAR 2025 disaster-management track, flown fully autonomously: a scout that scans the ground through a gimballed camera for people, and a delivery drone that carries a 200 g medicine kit to them. Placed Rank 9 of 70+ teams.",
    technologies: [
      "Flight controller",
      "Mission planning",
      "Gimballed camera",
      "Human detection",
      "Autonomous flight",
    ],
    context: "NIDAR 2025",
    /* The page states the published competition requirements in full but keeps
       the summary of the team's own build to what is confirmed — see the long
       comment on this slug in projects.ts before adding to either. */
    slug: "disaster-management-drones",
    images: [
      {
        src: nidarDrones,
        alt: "The two drones of the disaster-management system side by side, one large carbon-frame quadcopter and one smaller airframe",
        caption: "The two-drone system",
      },
      {
        src: nidarFinalTest,
        alt: "Ground station laptop showing the mission view during the final test day",
        caption: "Final test day",
        /* Portrait phone photo — bias the 16:9 crop up onto the laptop screen. */
        focus: "50% 35%",
      },
      {
        src: nidarNightTest,
        alt: "Night field testing, laptop on the ground beside the drone",
        caption: "Field testing at 3am",
        focus: "50% 40%",
      },
      {
        src: nidarArena,
        alt: "Team working on the drones in the competition arena",
        caption: "In the arena",
      },
    ],
  },
  {
    title: "Autonomous Warehouse Drone",
    domain: "Autonomous Systems & Robotics",
    status: "complete",
    tier: "major",
    summary:
      "Indoor warehouse automation and navigation stack, developed simulation-first in Gazebo and deployed headless to a Raspberry Pi.",
    technologies: ["ROS2", "Gazebo", "Python", "Raspberry Pi", "systemd"],
    context: "e-Yantra 2024–25 — team of four",
    slug: "warehouse-drone",
    /* Ordered as the project happened — first task, then simulation and
       tuning, then the airframe, the test arena, the team, and competition
       day. He sent them in reverse; the sequence is the story, so it is
       stored the way it was lived, not the way it arrived. */
    images: [
      {
        src: eyantraFirstTask1,
        alt: "Monitor showing Python waypoint code beside a simulator window with the drone's four-rotor outline over a coloured target",
        caption: "The first task",
      },
      {
        src: eyantraFirstTask2,
        alt: "Laptop screen with a terminal and editor open on the first task's code",
        caption: "The first task, continued",
      },
      {
        src: eyantraSimPidTuning,
        alt: "Laptop running the Swift Pico PID tuning panel with throttle, pitch, and roll gain fields, surrounded by ROS2 terminals logging waypoints",
        caption: "Simulation and PID tuning — stage one",
      },
      {
        src: eyantraDrone,
        alt: "Collage of the small quadcopter: held in a hand, its circular target marker fitted, and the assembled airframe on the bench",
        caption: "The drone",
        /* Card hero. The gallery opens on a code screenshot, which is the
           truthful first step but a poor thumbnail. */
        cover: true,
      },
      {
        src: eyantraTestSetup,
        alt: "Indoor test arena of stacked blocks laid out on the floor, with a teammate at a laptop against the far wall",
        caption: "Our test setup",
      },
      {
        src: eyantraTeammates,
        /* The certificate names a team of four; this shows two of them. */
        alt: "Two members of the team standing together against a dark backdrop",
        caption: "Two of the team",
      },
      {
        src: eyantraCompetitionDay,
        alt: "Two members of the team in a lift on competition day, lanyards on, carrying the drone box",
        caption: "Competition day",
      },
    ],
    video: {
      youtubeId: "LUDBbLdliyw",
      /* Deliberately just the project name. This string is the iframe title
         and the play button's accessible name, so anything more descriptive
         would be a claim about what the footage shows — and the quadcopter
         entry immediately below is a standing reminder of why that matters.
         Sharpen it once the content is described. */
      title: "Autonomous Warehouse Drone",
      /* A real frame from this footage, which is what `WorkVideo.poster`
         asks for — previously the test-arena gallery photo standing in.
         Sourced from the video's own YouTube thumbnail (maxresdefault,
         1280×720) and trimmed to 1280×542 to drop the letterbox bars the
         frame was pillared with; the container is `aspect-video` with
         `object-cover`, so leaving the bars in would have shown them as
         dead black bands. No other alteration. */
      poster: {
        src: eyantraVideoPoster,
        alt: "Split-screen frame from the run: on the left the indoor arena of stacked blocks with a teammate walking past, on the right the overhead WhyCon tracking view of the e-YRC 2024-25 arena alongside scrolling ROS terminal output",
      },
    },
  },
  {
    title: "3D-Printed Quadruped",
    domain: "Autonomous Systems & Robotics",
    status: "complete",
    tier: "major",
    /* Deliberately does not claim it walked — "stood and held its own weight
       under power" is what was reported, and a gait claim is the kind of thing
       an interviewer will ask to see. Upgrade this line if it walked.
       Corrected from "3D-Printed Quadcopter": the photographs show a
       servo-driven legged robot (hinged leg linkages, a lattice chassis, no
       rotors or propellers anywhere), not a flying quadcopter — the earlier
       name and copy assumed "quad-" meant rotors and were wrong. See the
       git history on this entry for what that looked like before the
       correction. */
    summary:
      "Second-year quadruped robot taken from CAD to hardware solo: the leg linkages and chassis modelled in SolidWorks, 3D printed, then assembled with motors, ESCs, a flight-controller board and a battery, and brought up until it stood and held its own weight under power.",
    technologies: ["SolidWorks", "3D printing", "Mechanical design", "Legged robotics"],
    slug: "3d-printed-quadruped",
    /* Design → parts → assembly, which is the order the work happened in and
       the only ordering that explains the project without a paragraph.
       The assembly shot is the `cover` because it is the only one of the
       three that reads as a robot at card size; the CAD screenshot is a
       single bracket and the parts photo is a pile of green. */
    images: [
      {
        src: quadrupedCad,
        alt: "CAD model of one of the quadruped's leg-linkage components on screen, a dark articulated bracket with hinge points, viewed in the modelling software.",
        caption: "Leg linkage in CAD",
      },
      {
        src: quadrupedPrintedParts,
        alt: "The printed parts laid out on a desk in bright green filament: a lattice-frame chassis at the centre, several long leg-link struts, small support brackets, and an assortment of pins and discs.",
        caption: "Legs and chassis, printed",
      },
      {
        src: quadrupedAssembled,
        alt: "The assembled green quadruped resting on a workbench beside a laptop, its lattice-frame legs and chassis printed in bright green, with a servo motor and orange wiring visible at the joints.",
        caption: "Assembled with electronics",
        cover: true,
        /* Portrait phone shot — the card band is 16:9, so without this the
           crop lands on the floor and the laptop instead of the robot. */
        focus: "50% 40%",
      },
    ],
  },
  {
    title: "Aquatic Robotics for Sustainability",
    domain: "Autonomous Systems & Robotics",
    status: "complete",
    tier: "supporting",
    /* The summary names the machine's purpose in one clause and then moves
       to the board, because the board is the part Swastik designed and can
       answer questions about. What exactly it surveils, and what changed in
       the versions after the hackathon, are both still unrecorded — the
       entry says "surveillance" and "improved on afterwards" and stops
       there rather than filling either in.

       A fourth photograph from this batch — a cylindrical-hull underwater
       robot — is deliberately NOT here: it was designed by a senior, not by
       Swastik, and a visitor reasonably reads every photo on a project page
       as the page owner's work. Do not add it back. */
    summary:
      "A surveillance platform for environmental monitoring in an aquatic setting, built over the hackathon and improved on afterwards. Swastik designed its propulsion interconnect board — a single-layer PCB tying the thruster ESCs and their power distribution together — and etched and fabricated it in house rather than ordering it, then tested it.",
    technologies: [
      "PCB design",
      "In-house PCB fabrication",
      "Thruster ESC control",
      "Aquatic robotics",
    ],
    context: "IIT Guwahati Aquatic Hackathon",
    slug: "aquatic-robotics",
    /* Bare board → populated board → the team, which is build order and also
       puts his own work first. The populated board is the `cover`: the bare
       etch reads as an ambiguous yellow rectangle at card size, and the team
       photo is about the event rather than the engineering. */
    images: [
      {
        src: aquaticEscBoardEtched,
        alt: "A single-layer PCB etched in house, unpopulated, resting on a white bench — copper traces and pads on a yellow substrate, with a marker pen, a bag of resistors, and pliers around it.",
        caption: "The board as etched, before assembly",
      },
      {
        src: aquaticEscBoardPopulated,
        alt: "The same board held in one hand, now populated: three ESCs wrapped in red heat-shrink across the top with bundles of blue motor leads running off them, a row of small modules on green terminal blocks lower down, and four yellow power connectors along the bottom edge.",
        caption: "Populated and wired — ESCs, thruster leads, and power connectors",
        cover: true,
      },
      {
        src: aquaticTeamCertificates,
        alt: "Three team members crouching with their hackathon certificates behind the build: an aluminium extrusion frame with clear acrylic panels forming an angled roof, a black funnel at the front, and components mounted inside.",
        caption: "The team, with the surveillance platform behind them",
      },
    ],
  },
  {
    title: "Line Following Robot",
    domain: "Autonomous Systems & Robotics",
    status: "complete",
    tier: "foundational",
    summary:
      "First-year build using IR sensors, completed in roughly two days. The entry point into the robotics work that followed.",
    technologies: ["IR sensors"],
  },

  // ── Digital Design & Computer Architecture ──────────────────────
  {
    title: "Pipelined RISC-V CPU",
    domain: "Digital Design & Computer Architecture",
    status: "ongoing",
    tier: "flagship",
    /* As of 2026-10-15 the README lags the RTL (it still lists the 12-check
       subset and an unchecked jal/lb roadmap item), so this tracks the code,
       the commit messages and a fresh regression run instead: pipeline 73/73,
       single-cycle 26/26. Not "full RV32I": fence/ecall/ebreak are absent.
       And still no ASIC flow claim — the roadmap ends at PYNQ-Z2. */
    summary:
      "RV32I core written from scratch in Verilog: a single-cycle datapath first, then a 5-stage pipeline that resolves every hazard in hardware — forwarding, a decode bypass, load-use stalling and branch flushing — so programs need no NOPs. Supports the integer ALU, branch, jump, upper-immediate and byte/halfword load-store instructions, with 73-check (pipeline) and 26-check (single-cycle) self-checking regressions. FPGA verification on a PYNQ-Z2 is next.",
    technologies: ["Verilog", "RV32I", "5-stage pipeline", "Forwarding & hazard unit", "Icarus Verilog", "GTKWave"],
    slug: "pipelined-risc-v",
    mediaKind: "figures",
    /* Figure 1 of the project's own design document. It is the single-cycle
       datapath as first documented (before the Branch_Condition refactor),
       so the caption says single-cycle and doesn't call it the pipeline. */
    images: [
      {
        src: riscvSingleCycleDatapath,
        alt: "Block diagram of the single-cycle RV32I datapath: PC, PC_Adder and Branch_Adder feeding a PC-source mux, instruction memory, register file, sign extender, an ALU-source mux, ALU, data memory and a write-back mux, with dashed control lines from Control_Unit_Top (main decoder and ALU decoder) to each unit.",
        caption: "Single-cycle datapath the pipeline was cut from",
        cover: true,
      },
    ],
  },
  {
    title: "FPGA Sensor Fusion",
    domain: "Digital Design & Computer Architecture",
    status: "complete",
    tier: "major",
    /* Rewritten against the repo's README, which corrected two things the old
       copy asserted. There is no compass — the sensors are a UART GPS and an
       I2C IMU, nothing else. And the fusion was never "moved into fabric":
       the custom AXI4-Lite IP is the *sensor interface*, while the
       complementary/Kalman estimator runs in C on the Zynq's ARM cores. That
       is a normal and defensible split, but it is the opposite of what the
       sentence claimed, and the claim was the more impressive one. */
    summary:
      "Two custom AXI4-Lite peripherals on a Zynq-7000 ZedBoard — a UART front end for the GPS and an I2C master for the IMU — feeding a C fusion pipeline that outputs orientation and local position at 100 Hz. A team project with Divyansh Tripathi and Shrimay Sarangi: Swastik configured the FPGA, implemented the design on the board and tested it, and Shrimay wrote the fusion maths. Implemented in Vivado at 100 MHz with setup and hold both met, in roughly 1.4% of the device's LUTs. Validated hardware-in-the-loop, including a ~50 m outdoor trajectory logged against a GPS reference.",
    technologies: [
      "Zynq-7000",
      "AXI4-Lite",
      "Verilog",
      "Vivado",
      "C",
      "Kalman filter",
      "MPU6050",
    ],
    /* Swastik, 2026-12-30: the fusion maths is Shrimay's; his own part was
       configuring the FPGA, implementing on it and testing. No commit in the
       repo is his, so don't credit him with the RTL or the C code. */
    context: "Team hackathon project — FPGA configuration & testing",
    slug: "fpga-sensor-fusion",
    /* `repoUrl` moved to this project's `links` in projects.ts when the slug
       was added — a slugged card is a link, so the two cannot coexist and
       projectPage.ts fails the build if they do. */
    images: [
      {
        src: sensorFusionHitlSetup,
        alt: "Hardware-in-the-loop bench: a ZedBoard wired by jumper leads to an MPU6050 breakout on a breadboard, with a USB serial lead running to a laptop.",
        caption: "HITL bench setup",
        cover: true,
      },
      {
        src: sensorFusionPositionTest,
        alt: "Two plots. Left: an outdoor walking loop about 28 by 14 metres, with scattered raw GPS crosses and a smooth filtered path through them. Right: pitch, roll and yaw against sample index, yaw sweeping continuously through roughly 450 degrees.",
        caption: "Position test: filtered path vs raw GPS",
      },
    ],
  },

  // ── Analog, Mixed-Signal & Instrumentation ──────────────────────
  {
    title: "Analog ReLU Neuron on SKY130",
    domain: "Analog, Mixed-Signal & Instrumentation",
    /* Complete as a design: the README records the Silicluster v3 package as
       submitted on 29 Oct 2026. That is a submission, not fabricated silicon —
       don't write "taped out" or claim measured chip results until he says
       the chips came back. "With AI assistance" is his own wording
       (2026-10-15); keep it. Numbers are post-layout, from docs/gate-B.md. */
    status: "complete",
    /* Flagship (2026-12-24): it is the one piece of silicon-bound work on the
       site and chip design is the stated target role, so it belongs on the
       home grid. Backed by a DRC/LVS-clean GDS and a shuttle submission. */
    tier: "flagship",
    summary:
      "Single-input analog ReLU neuron, y = 2·max(0, x − V_k), taken from schematic to GDS in SkyWater SKY130 with an open-source flow, built with AI assistance and submitted to the Silicluster v3 shuttle on 29 Oct 2026. Ratiometric V→I converters set the weight by a resistor ratio, a replica converter sets the knee, and a PMOS diode gives the ReLU. The 180 × 115 µm layout is DRC and LVS clean; post-layout across 45 PVT points it holds INL ≤ 0.70 %, 38–78 µW and ≥ 62.5° phase margin, with 1.47 % weight σ over a 200-run Monte Carlo.",
    technologies: ["SKY130", "xschem", "Magic", "netgen", "ngspice", "Python", "Monte Carlo"],
    /* Has a page now, for the figures; a slugged card can't carry repoUrl, so
       the repo link lives in its ProjectDetail in projects.ts. */
    slug: "analog-neuron",
    mediaKind: "figures",
    images: [
      {
        src: neuronLayout,
        alt: "Labelled layout of the analog_neuron cell, 180 by 115 µm in SKY130: bias reference at top left, PMOS knee flip and ReLU at top, a 37 by 43 kΩ resistor array in the middle, two compensation capacitors Cc on the right, two OTAs at bottom left, and the I0 sources, weight mirrors and Rz along the bottom, between VDD and VSS metal5 rails.",
        caption: "180 × 115 µm layout, DRC and LVS clean",
        cover: true,
      },
      {
        src: neuronTransfer,
        alt: "Plot titled 'Transfer function — extracted layout, TT, VDD = 1.8 V': output y against input x from 0.3 to 1.2 V. The output is zero up to the knee near 0.586 V, labelled V_k = 0.326·VDD, then rises linearly; post-layout curves at −40, 27 and 125 °C lie on the dashed ideal 2·max(0, x − V_k). A note reads 'across 45 PVT corners: slope 1.90 – 2.00 · INL ≤ 0.71 %'.",
        caption: "Post-layout transfer curve",
      },
      {
        src: neuronBlockDiagram,
        alt: "Block diagram titled 'Current topology of a single analog neuron': input x goes through a V-to-I converter and a ×2 mirror; a knee voltage V_k from a VDD divider goes through an identical V-to-I converter, a ×2 mirror and a flip; both currents meet at a summing node, then pass a ReLU and an output resistor to give y = 2·max(0, x − V_k). A beta-multiplier reference biases both converters.",
        caption: "Current-mode topology",
      },
      {
        src: neuronSchematic,
        alt: "Full transistor-level xschem schematic of the neuron in two rows. Top: bias reference (beta multiplier), start-up, a 9:4:3 divider, the signal V-to-I converter and its OTA. Bottom: the knee V-to-I converter and its OTA, the knee flip, and the ReLU with output copy and R_out, with ×2 weight mirrors.",
        caption: "Transistor-level schematic (xschem)",
      },
    ],
  },
  {
    title: "Acoustic Processing Stack",
    domain: "Analog, Mixed-Signal & Instrumentation",
    status: "ongoing",
    tier: "flagship",
    /* Swastik's part only: the STM32H723 controller card and the early
       bench work on acoustic messaging. The analog front end, its report and
       its 10,000-run Monte Carlo are Hrishikesh Acharyya's; name him and
       don't quote those results as Swastik's. Board figures: auvnitrkl/Acoustics,
       branch acustics-pcb, 2026-12-27. Messaging figures: run
       R9_20261209_020658 in the SBSP repo. Both repos are private. */
    summary:
      "Underwater listening for Team Tiburon's AUV, built with Hrishikesh Acharyya, who designed the analog front end. Swastik's part is the 8-channel controller board, a 4-layer STM32H723 card with 118 parts that digitises the hydrophone signals, and early bench work on sending messages through water as sound: 27 of 30 decoded, 0 wrong, 3 dropped. The board is routed and passes DRC with 0 errors; it has not been fabricated yet.",
    technologies: [
      "STM32H723",
      "4-layer PCB",
      "KiCad",
      "Embedded C",
      "Python",
      "Hydrophones",
      "DSP",
    ],
    context: "Team Tiburon — controller board & messaging",
    slug: "acoustic-processing-stack",
    /* Swastik's board first: copper plots from the KiCad layout of
       2026-12-27, not photos, because the board has not been made (hence
       "figures"). Then photos of the first-revision front end, which is
       Hrishikesh's design. */
    mediaKind: "figures",
    images: [
      {
        src: acousticControllerLayoutTop,
        alt: "Top copper layer of the acoustic controller board layout: a large square processor in the centre, a microSD slot and USB-C connector along the top edge, two memory chips on the right, buttons on the left, and a slotted row of gold-finger contacts along the bottom edge.",
        caption: "8-channel controller board: top layer of the layout (not yet fabricated)",
        cover: true,
      },
      {
        src: acousticControllerLayoutLayers,
        alt: "The four copper layers of the controller board side by side: top signals, an unbroken ground plane, the power layer with some signal tracks, and bottom signals.",
        caption: "All four copper layers of the controller board",
      },
      {
        src: acousticFrontendManhattanBuild,
        alt: "Close-up of the analog frontend built Manhattan-style: op-amp ICs and passive components soldered onto individual copper islands scored into a copper-clad board, wired point-to-point",
        caption: "First front-end prototype (Hrishikesh Acharyya's design)",
      },
      {
        src: acousticFrontendPowerSupply,
        alt: "The Manhattan-style board wired to a small buck/boost converter module, powered by two loose battery cells",
        caption: "Powering the front-end prototype",
      },
      {
        src: acousticFrontendBenchBringup,
        alt: "The board connected to a microcontroller, with a Rigol oscilloscope beside it displaying a captured sine-wave signal",
        caption: "Front-end prototype on the oscilloscope",
      },
      {
        src: acousticFrontendWetTest,
        alt: "A basin of water used as an ad hoc test tank, with a sealed probe partly submerged and wires running to the board and a laptop on the floor",
        caption: "Front-end prototype, wet test",
      },
    ],
  },
  {
    title: "Embedded Test Equipment Suite",
    domain: "Analog, Mixed-Signal & Instrumentation",
    status: "complete",
    tier: "supporting",
    summary:
      "ESP32-based lab instrumentation — oscilloscope-style capture and transformer-isolated AC voltage sensing through a ZMPT101B, with host-side analysis.",
    technologies: ["ESP32", "ZMPT101B", "Python", "MATLAB", "Signal conditioning"],
    slug: "test-equipment-suite",
  },

  // ── Embedded Systems & Firmware ─────────────────────────────────
  {
    title: "Flight Controller PCB",
    domain: "Embedded Systems & Firmware",
    /* Swastik, 2026-12-24: "its actually over". The work has stopped, but the
       board has no outline, 336 open DRC violations and was never made, so
       "complete" would mislead: the status says design only. */
    status: "design",
    tier: "major",
    summary:
      "Four-layer flight controller designed in KiCad around an STM32H743, carrying an ESP32-S3 co-processor, dual redundant IMUs, and a USB/battery power-path management chain. Designed with Aman Sagar and Prasanmit Nath. Design only: the board has not been fabricated, and the outline and design-rule clean-up are unfinished.",
    technologies: [
      "KiCad",
      "STM32H743",
      "ESP32-S3",
      "4-layer PCB",
      "Dual IMU",
      "SPI",
      "Power management",
    ],
    slug: "flight-controller-pcb",
    /* KiCad-rendered 3D views generated directly from the design's own
       .kicad_pcb data, not photographs — the board hasn't been fabricated
       yet. The renderer fills in a rounded-rectangle board edge whenever
       Edge.Cuts has no geometry, which is the case here (see the caption
       and failuresAndLessons in projects.ts) — that outline is a rendering
       fallback, not a designed board shape. */
    images: [
      {
        src: flightControllerIso,
        alt: "Isometric KiCad 3D render of the flight controller PCB, showing the STM32 LQFP package at the centre surrounded by decoupling capacitors and pin headers along the board edges, on a synthesized rounded-rectangle outline",
        caption: "KiCad 3D render — no board outline has been drawn yet, so the renderer's default edge is shown",
        cover: true,
      },
      {
        src: flightControllerTop,
        alt: "Top-down KiCad 3D render of the flight controller PCB, showing the STM32 LQFP-100 package, surrounding headers, and two crystal/oscillator cans",
        caption: "Top side",
      },
      {
        src: flightControllerBottom,
        alt: "Bottom-side KiCad 3D render of the flight controller PCB, showing the ESP32-S3-WROOM module footprint, a coin-cell holder outline, and rows of unpopulated header pads",
        caption: "Bottom side — ESP32-S3 module and coin-cell backup footprints",
      },
    ],
  },
  {
    title: "ESP32 Non-Volatile Memory",
    domain: "Embedded Systems & Firmware",
    status: "complete",
    tier: "supporting",
    summary:
      "24-hour hackathon build focused on accessing and modifying the non-volatile memory of the ESP32: decrypted a message the challenge had stored in NVM, and wrote the team's own data into NVM over serial.",
    technologies: ["ESP32", "Non-volatile memory", "Serial flash dump"],
    context: "24-hour hackathon",
    slug: "esp32-nvm",
    images: [
      {
        src: esp32DevkitBoard,
        alt: "An ESP32-WROOM-32 development board on a plain white background, showing the module, micro-USB port, and pin headers",
        caption: "An ESP32 dev board — stock photo, not the team's own hardware; no photos from the hackathon survive",
        cover: true,
      },
    ],
  },
  {
    title: "Hostel Room Automation",
    domain: "Embedded Systems & Firmware",
    status: "complete",
    tier: "supporting",
    summary:
      "Automation of hostel-room fans and lights using an ESP32 and sensors.",
    technologies: ["ESP32", "Sensors"],
  },
];

/**
 * The work items that have their own page, narrowed so `slug` is a plain
 * `string` rather than `string | undefined`.
 *
 * The type predicate is doing real work: `generateStaticParams` and the card
 * `href` both need the slug, and without this they would each need a
 * non-null assertion — which would silently keep compiling if the filter
 * above were ever changed to let a slugless item through.
 */
export const routedWorkItems = workItems.filter(
  (item): item is WorkItem & { slug: string } => Boolean(item.slug),
);

/**
 * Picks the photo the cards should lead with — the `cover`-flagged one if
 * there is one, otherwise the first. See `WorkImage.cover`: the gallery is
 * in narrative order, which often starts with something unphotogenic like a
 * screenshot of the first task.
 */
export function coverImage(images: WorkImage[] | undefined): WorkImage | undefined {
  if (!images || images.length === 0) return undefined;
  return images.find((img) => img.cover) ?? images[0];
}

/**
 * Technical threads that run across multiple projects. These are the
 * strongest narrative in the profile — the same problem solved repeatedly
 * at increasing depth — so they are surfaced explicitly.
 */
export interface TechnicalThread {
  title: string;
  insight: string;
  chain: string[];
}

export const technicalThreads: TechnicalThread[] = [
  {
    title: "GPS-denied state estimation",
    insight:
      "The same core problem — estimating pose with no absolute reference — solved for underwater and aerial vehicles.",
    chain: [
      "Tiburon EKF (DVL + pressure + AHRS)",
      "Sub-250 g drone localization (optical flow + IMU + LiDAR)",
      "Makara ESKF on recorded logs (IMU + DVL + depth)",
    ],
  },
  {
    title: "Mixed-signal acquisition to analog compute",
    insight:
      "Board-level instrumentation escalating into analog architecture design.",
    chain: [
      "ESP32 oscilloscope & ZMPT sensing",
      "8-channel acoustic controller board (STM32H723)",
      "Analog ReLU neuron (SKY130, to GDS)",
    ],
  },
  {
    title: "Digital design escalation",
    insight:
      "From a single-cycle datapath to a pipeline that resolves its own hazards.",
    chain: [
      "Single-cycle RV32I core",
      "5-stage pipeline",
      "Forwarding, stall & flush in hardware",
    ],
  },
  {
    title: "Autonomy scale-up",
    insight:
      "Increasing autonomy and system complexity, from a two-day build to a multi-year vehicle.",
    chain: [
      "Line following robot",
      "e-Yantra warehouse drone",
      "NIDAR dual-drone system",
      "Tiburon AUV",
    ],
  },
];

// ── Competitions & achievements ───────────────────────────────────

export interface Achievement {
  name: string;
  result: string;
  status: WorkStatus;
  /** Related work item, for cross-referencing in the UI. */
  related?: string;
}

export const competitions: Achievement[] = [
  {
    name: "SAUVC 2026",
    /* Reaching the final at Sanya is the achievement; the team did not place
       there. This said "Global podium" for a while, which claimed a top-three
       finish that never happened and contradicted the resume PDF served from
       /resume. Don't reintroduce a placement here without one. */
    result: "Finalist — Sanya, China",
    status: "complete",
    related: "Tiburon AUV Platform",
  },
  {
    name: "NIDAR 2025",
    result: "Rank 9",
    status: "complete",
    related: "Autonomous Disaster-Management Drones",
  },
  {
    name: "Lam Research Challenge 2026",
    /* Swastik, 2026-10-15: "lam failed". He didn't say at which stage, so
       this doesn't name a round. */
    result: "Participant — did not advance",
    status: "complete",
  },
  {
    name: "e-Yantra Robotics Competition",
    result: "Finalist — 5th of 834 teams",
    status: "complete",
    related: "Autonomous Warehouse Drone",
  },
  {
    name: "IIT Guwahati Aquatic Hackathon",
    result: "2nd runner-up",
    status: "complete",
    related: "Aquatic Robotics for Sustainability",
  },
  {
    name: "ESP32 Non-Volatile Memory Hackathon",
    result: "Participant — 24 hour",
    status: "complete",
    related: "ESP32 Non-Volatile Memory",
  },
];

// ── Internships ───────────────────────────────────────────────────

/**
 * Only `organisation` is required. Everything else is optional because the
 * alternative — making a thin entry satisfy a five-field interface — is an
 * invitation to write filler, and the one rule this file has is that nothing
 * on it may be invented. A card that names a real internship and says nothing
 * more is honest; a card padded out to look complete is not.
 *
 * `/experience` renders each field only if present, so a bare entry collapses
 * to its heading rather than leaving empty rules and a dangling bullet list.
 */
export interface Internship {
  organisation: string;
  /** Free text, as printed on the resume — e.g. "May 2025 – July 2025". */
  period?: string;
  lab?: string;
  focus?: string;
  details?: string[];
  technologies?: string[];
  certificateUrl?: string;
}

export const internships: Internship[] = [
  {
    organisation: "IIT Bombay",
    period: "May 2025 – July 2025",
    lab: "e-Yantra Summer Internship — Drone R&D",
    focus: "Localization of a sub-250 g drone",
    details: [
      "Designed a localization algorithm for non-GPS / GPS-denied operation.",
      "Worked across the flight controller, companion computer, and sensor suite.",
      "Benchmarked ArduPilot, Betaflight, INAV and PX4 across 150 test flights to compare latency and accuracy.",
    ],
    technologies: [
      "Flight controller",
      "Raspberry Pi",
      "Optical-flow sensor",
      "Flight-controller IMU",
      "1D LiDAR",
    ],
  },
  /* Dates, department and rating are from the certificate (1–31 July 2026);
     the topics are from Swastik's own resume. */
  {
    organisation: "NALCO",
    period: "July 2026",
    lab: "Electrical Department",
    details: [
      "One month of vocational training at the alumina refinery in Damanjodi, rated Excellent.",
      "Covered variable-frequency drives, PLC-based control panels, high-voltage motor maintenance and insulation testing.",
    ],
    certificateUrl: "https://drive.google.com/file/d/1GjSuN473afztGNW-BlG8C_fWo4lIXS79/view",
  },
];

// ── Leadership ────────────────────────────────────────────────────

/* Wording and dates are from the resume PDF (public/resume.pdf), which says
   "Captain & Engineering Lead". The Tiburon card and profile bio say
   "Team Captain & Firmware Lead" — the two titles still need reconciling
   once Swastik picks one; until then this entry follows the resume, since
   it is what an application sends. The dates are newer than that PDF
   (Swastik, 2026-12-29): joined Dec 2024, captain until Oct 2026, now
   mentor. Details are the resume lines that don't
   contradict the Tiburon case study; the resume's "documented root-cause
   resolution" and "handling reaction-torque" claims are left out because
   the case study lists reaction torque as an open failure. */
export interface LeadershipRole {
  role: string;
  organisation: string;
  period: string;
  details: string[];
  /** Slug of the related project page. */
  slug?: string;
}

export const leadership: LeadershipRole[] = [
  {
    role: "Mentor, formerly Captain & Engineering Lead",
    organisation: "Team Tiburon (AUV), NIT Rourkela",
    period: "Dec 2024 – Present",
    details: [
      "Joined in December 2024, captain until October 2026, and now a mentor to the team.",
      "Led the team's AUV to Finalist standing at SAUVC 2026 in Sanya, China, among 52 university teams from 16 countries.",
      "Directed a multidisciplinary team across mechanical, electronics, firmware and controls.",
    ],
    slug: "tiburon-auv",
  },
];

// ── Workshops, schools & memberships ──────────────────────────────

export interface Workshop {
  title: string;
  host: string;
  /** As printed on the certificate. */
  period?: string;
  certificateUrl?: string;
}

export const workshops: Workshop[] = [
  {
    title: "Foundational Workshop on Semiconductor Manufacturing",
    host: "IISc CeNSE, online",
    period: "13–21 Aug 2026",
    certificateUrl: "https://drive.google.com/file/d/1MLELBjL-KU8l20yD24QhbcMu13Js3OPa/view",
  },
  {
    title: "CeNSE Summer School on Semiconductor Technology",
    host: "IISc CeNSE, online",
    period: "8–19 Jun 2026",
    certificateUrl: "https://drive.google.com/file/d/1A-OL_kfNzHY6wgjGmYGIRVIZUKUxzT1h/view",
  },
  { title: "Advanced PV Technology", host: "Workshop" },
  { title: "Microcontroller Lab (EE3472)", host: "NIT Rourkela — 8051 coursework" },
];

export interface Membership {
  organisation: string;
  role: string;
}

export const memberships: Membership[] = [
  { organisation: "IEEE Oceanic Engineering Society", role: "Member" },
];

/**
 * Headline stats, derived from the data above so they cannot drift out of
 * sync the way hardcoded counts did. Upcoming work is excluded from the
 * project count deliberately — it has not been built yet.
 *
 * Graduation year is deliberately NOT a stat — the eyebrow already states it.
 *
 * A single competition *result* is not a stat. SAUVC used to sit here, which
 * made one event carry the whole headline. Breadth across domains says more
 * about the engineer than any one podium, and it stays true as the work
 * grows. The internship count below is a different thing — it counts a kind of
 * experience, not one outcome, and it is the entry a hiring reader looks for
 * first on an undergraduate profile. Its label pluralises off the count, so
 * the cell never reads "1 Internships".
 */
export const portfolioStats = [
  {
    label: "Projects & builds",
    value: String(workItems.filter((w) => w.status !== "upcoming" && !w.episodeOf).length),
  },
  {
    label: "Technical domains",
    value: String(new Set(workItems.map((w) => w.domain)).size),
  },
  { label: "Competitions", value: String(competitions.length) },
  {
    label: internships.length === 1 ? "Internship" : "Internships",
    value: String(internships.length),
  },
];
