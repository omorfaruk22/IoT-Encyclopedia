import type { Category } from "@/lib/types";

export type CategorySeed = Omit<Category, "_id" | "createdAt" | "updatedAt">;

export const CATEGORY_SEEDS: CategorySeed[] = [
  {
    name: "Temperature & Humidity",
    slug: "temperature-humidity",
    description:
      "Digital and analog sensors that measure ambient or contact temperature, relative humidity, dew point and barometric context.",
    longDescription:
      "Temperature and humidity sensing is the most common IoT measurement. This category covers thermistors, band-gap ICs, RTDs, thermocouple interfaces and integrated humidity sensors. Choose based on accuracy, range, interface (1-Wire, I²C, analog) and environment — a DS18B20 probe suits liquids, while a BME280 gives temperature, humidity and pressure in one I²C package.",
    icon: "thermometer",
    accent: "rose",
    order: 1,
    featured: true,
    status: "published",
    seo: {
      title: "Temperature & Humidity Sensors — Specs, Pinouts and Code",
      description: "DHT11, DHT22, DS18B20, SHT31, BME280, LM35 and thermocouple interfaces compared with datasheet-backed specifications.",
    },
  },
  {
    name: "Distance & Proximity",
    slug: "distance-proximity",
    description:
      "Ultrasonic, time-of-flight, infrared and inductive sensors that detect presence or measure distance to an object.",
    longDescription:
      "Distance sensing ranges from cheap ultrasonic modules to millimetre-accurate laser ToF sensors. Ultrasonic sensors work on soft and reflective targets but are slow; ToF sensors are fast and precise but have shorter range; inductive and capacitive proximity switches are the industrial choice for metal or liquid detection.",
    icon: "radar",
    accent: "sky",
    order: 2,
    featured: true,
    status: "published",
  },
  {
    name: "Gas & Air Quality",
    slug: "gas-air-quality",
    description:
      "Metal-oxide, electrochemical, NDIR and particulate sensors for air quality, CO₂, VOC and combustible gas monitoring.",
    longDescription:
      "Air-quality sensing includes heater-based metal-oxide (MQ) sensors, MEMS VOC sensors (CCS811, SGP30), NDIR CO₂ sensors and optical particle counters. Only certified instruments with the appropriate standards may be used as life-safety gas alarms — hobby MQ sensors are indicators, not certified detectors.",
    icon: "wind",
    accent: "amber",
    order: 3,
    featured: true,
    status: "published",
  },
  {
    name: "Motion & Orientation",
    slug: "motion-orientation",
    description:
      "PIR presence detectors, accelerometers, gyroscopes, IMUs and magnetometers for movement, tilt and heading.",
    longDescription:
      "Motion sensing splits into presence detection (PIR, radar) and inertial measurement (accelerometer + gyroscope, often with a magnetometer). IMUs need calibration and sensor fusion to produce stable orientation; BNO055 performs that fusion on-chip.",
    icon: "move-3d",
    accent: "violet",
    order: 4,
    featured: true,
    status: "published",
  },
  {
    name: "Soil & Agriculture",
    slug: "soil-agriculture",
    description: "Soil moisture, pH, EC/NPK, rainfall and leaf wetness sensors for irrigation and precision farming.",
    longDescription:
      "Agricultural sensing is harsh on electronics: corrosion, salts and biological fouling dominate. Capacitive moisture probes outlast resistive types, and pH/EC/NPK probes need regular calibration. Prices and accuracy vary enormously between hobby and professional-grade probes.",
    icon: "sprout",
    accent: "emerald",
    order: 5,
    featured: true,
    status: "published",
  },
  {
    name: "Health & Biomedical",
    slug: "health-biomedical",
    description: "PPG pulse oximetry, ECG front-ends, GSR and body-temperature sensing modules for wearable experiments.",
    longDescription:
      "Biomedical sensor modules are educational tools. They are not certified medical devices and must not be used for diagnosis or treatment decisions. Always follow electrical-safety practice for anything attached to a human body, and prefer battery power over mains supplies.",
    icon: "heart-pulse",
    accent: "pink",
    order: 6,
    featured: true,
    status: "published",
  },
  {
    name: "Light & Optical",
    slug: "light-optical",
    description: "Ambient light, UV, colour, IR and photodiode sensors for lighting control, display and spectroscopy.",
    longDescription:
      "Light sensing spans simple photoresistors to calibrated lux meters and colour sensors with IR blocking filters. BH1750 and TSL2591 produce lux directly, while LDRs need a voltage divider and calibration.",
    icon: "sun",
    accent: "yellow",
    order: 7,
    featured: false,
    status: "published",
  },
  {
    name: "Water Quality",
    slug: "water-quality",
    description: "TDS, turbidity, pH, dissolved oxygen, ORP and flow sensors for water monitoring and treatment.",
    longDescription:
      "Water-quality probes are analog electrochemical devices that need calibration buffers and regular cleaning. Readings drift with temperature and probe ageing, so log calibration dates with every dataset.",
    icon: "droplets",
    accent: "cyan",
    order: 8,
    featured: true,
    status: "published",
  },
  {
    name: "Pressure, Flow & Level",
    slug: "pressure-flow-level",
    description: "Barometric, differential and industrial pressure sensors plus flow meters and level switches.",
    longDescription:
      "Pressure sensors cover barometric MEMS devices, differential pressure transducers and industrial transmitters. Flow measurement uses turbines, Hall-effect pulse meters or ultrasonic time-of-flight, while level sensing uses floats, ultrasound or radar.",
    icon: "gauge",
    accent: "indigo",
    order: 9,
    featured: false,
    status: "published",
  },
  {
    name: "Electrical & Energy",
    slug: "electrical-energy",
    description: "Current transformers, Hall current sensors, voltage sensors and energy meters for power monitoring.",
    longDescription:
      "Energy monitoring requires isolating mains voltage safely. Use certified current transformers or Hall sensors, never connect mains directly to a microcontroller, and prefer modules with optical isolation (PZEM-004T) for whole-appliance metering.",
    icon: "zap",
    accent: "orange",
    order: 10,
    featured: true,
    status: "published",
  },
  {
    name: "Magnetic & Position",
    slug: "magnetic-position",
    description: "Hall switches, reed switches, magnetometers and magnetic rotary encoders for position and heading.",
    longDescription:
      "Magnetic sensing is contactless and robust in dusty environments. Hall switches give simple presence detection, magnetometers give compass heading, and magnetic encoders (AS5600) give absolute shaft angle.",
    icon: "magnet",
    accent: "slate",
    order: 11,
    featured: false,
    status: "published",
  },
  {
    name: "Sound & Vibration",
    slug: "sound-vibration",
    description: "Electret and MEMS microphones, sound-level modules and vibration switches for acoustic monitoring.",
    longDescription:
      "Audio sensing for IoT mostly means digital MEMS microphones (I²S) for edge processing, or analog comparators for simple sound-triggered events. Measurement-grade sound level meters require calibrated, A-weighted instruments.",
    icon: "mic",
    accent: "fuchsia",
    order: 12,
    featured: false,
    status: "published",
  },
  {
    name: "Safety & Detection",
    slug: "safety-detection",
    description: "Flame, smoke, leak, beam-break and shock detectors — with explicit limits on life-safety claims.",
    longDescription:
      "Hobby safety sensors are early-warning indicators, not certified life-safety devices. For fire or gas alarms use certified products and combine them with a proper alarm panel. This category documents how the modules work and where their reliability ends.",
    icon: "shield-alert",
    accent: "red",
    order: 13,
    featured: true,
    status: "published",
  },
  {
    name: "Industrial Sensors",
    slug: "industrial",
    description: "4–20 mA transmitters, load cells, RTDs, proximity switches and PLC-compatible industrial sensing.",
    longDescription:
      "Industrial sensors work at 24 V, output 4–20 mA or 0–10 V, and are specified by IP rating, accuracy class and long-term stability. Interfacing requires proper signal conditioning and isolated I/O — this category documents the practical integration path.",
    icon: "factory",
    accent: "zinc",
    order: 14,
    featured: true,
    status: "published",
  },
];
