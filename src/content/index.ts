import { CATEGORY_SEEDS } from "./categories";
import { MANUFACTURER_SEEDS } from "./manufacturers";
import { BOARD_SEEDS } from "./boards";
import { COMMUNICATION_SEEDS } from "./modules";
import { PROJECT_SEEDS, TUTORIAL_SEEDS, GLOSSARY_SEEDS } from "./editorial";
import { CLIMATE_SENSORS } from "./sensors/climate";
import { DISTANCE_GAS_SENSORS } from "./sensors/distance-gas";
import { MOTION_SOIL_SENSORS } from "./sensors/motion-soil";
import { HEALTH_LIGHT_SENSORS } from "./sensors/health-light";
import { WATER_ELECTRICAL_SENSORS } from "./sensors/water-electrical";
import { INDUSTRIAL_MISC_SENSORS } from "./sensors/industrial-misc";

export const SENSOR_SEEDS = [
  ...CLIMATE_SENSORS,
  ...DISTANCE_GAS_SENSORS,
  ...MOTION_SOIL_SENSORS,
  ...HEALTH_LIGHT_SENSORS,
  ...WATER_ELECTRICAL_SENSORS,
  ...INDUSTRIAL_MISC_SENSORS,
];

export {
  CATEGORY_SEEDS,
  MANUFACTURER_SEEDS,
  BOARD_SEEDS,
  COMMUNICATION_SEEDS,
  PROJECT_SEEDS,
  TUTORIAL_SEEDS,
  GLOSSARY_SEEDS,
};
