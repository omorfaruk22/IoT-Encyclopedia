"use client";

import {
  AUTOMATION_CONFIG,
  BOARD_CONFIG,
  CATEGORY_CONFIG,
  GLOSSARY_CONFIG,
  MANUFACTURER_CONFIG,
  MODULE_CONFIG,
  PROJECT_CONFIG,
  SENSOR_CONFIG,
  TUTORIAL_CONFIG,
  USER_CONFIG,
  type ResourceConfig,
} from "./fields";

export const CONFIGS: Record<string, ResourceConfig> = {
  sensors: SENSOR_CONFIG,
  categories: CATEGORY_CONFIG,
  manufacturers: MANUFACTURER_CONFIG,
  boards: BOARD_CONFIG,
  communication: MODULE_CONFIG,
  modules: MODULE_CONFIG,
  projects: PROJECT_CONFIG,
  tutorials: TUTORIAL_CONFIG,
  glossary: GLOSSARY_CONFIG,
  users: USER_CONFIG,
  automation: AUTOMATION_CONFIG,
};
