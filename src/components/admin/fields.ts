export type FieldType = "text" | "textarea" | "number" | "boolean" | "json" | "select";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  required?: boolean;
  rows?: number;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

export interface ColumnDef {
  key: string;
  label: string;
  width?: string;
  render?: (row: Record<string, unknown>) => string;
}

export type ResourceConfig = {
  resource: string;
  title: string;
  description: string;
  singular: string;
  columns: ColumnDef[];
  fields: FieldDef[];
  idKey?: string;
  canCreate?: boolean;
  readOnly?: boolean;
};

const text = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ name, label, type: "text", ...extra });
const area = (name: string, label: string, rows = 4, extra: Partial<FieldDef> = {}): FieldDef => ({ name, label, type: "textarea", rows, ...extra });
const json = (name: string, label: string, help?: string): FieldDef => ({ name, label, type: "json", help });
const num = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ name, label, type: "number", ...extra });
const bool = (name: string, label: string): FieldDef => ({ name, label, type: "boolean" });

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

const slugifyField: FieldDef = text("slug", "Slug", { help: "Lowercase, dash-separated. Leave blank to derive from the name." });

export const SENSOR_CONFIG: ResourceConfig = {
  resource: "sensors",
  title: "Sensors",
  description: "Every documented part. Editing a published sensor changes the public page immediately.",
  singular: "sensor",
  columns: [
    { key: "name", label: "Name" },
    { key: "model", label: "Model", width: "120px" },
    { key: "categorySlug", label: "Category", width: "150px" },
    { key: "status", label: "Status", width: "90px" },
    { key: "verification", label: "Verified", width: "100px" },
    { key: "updatedAt", label: "Updated", width: "110px", render: (row) => String(row.updatedAt ?? "").slice(0, 10) },
  ],
  fields: [
    text("name", "Name", { required: true }),
    slugifyField,
    text("model", "Model", { required: true }),
    text("categorySlug", "Category slug", { required: true }),
    text("manufacturerSlug", "Manufacturer slug", { required: true }),
    text("manufacturerName", "Manufacturer display name"),
    area("description", "Short description", 3, { required: true }),
    area("longDescription", "Long description", 6),
    json("measures", "Measures (string[])", '["temperature", "humidity"]'),
    area("workingPrinciple", "Working principle", 4),
    area("internalTechnology", "Internal technology", 4),
    json("specs", "Specs object", '{"voltage":"3.3–5 V","current":"1.5 mA","range":"0–100 %RH",…}'),
    json("specificationTable", "Specification table", '[{"label":"Supply","value":"3.3 V"}]'),
    json("pinConfiguration", "Pin configuration", '[{"pin":"1","fn":"VCC"}]'),
    area("pinoutNotes", "Pinout notes", 3),
    area("wiringNotes", "Wiring notes", 3),
    json("compatibleBoards", "Compatible boards (slugs)"),
    area("connectionTutorial", "Connection tutorial", 4),
    json("codeExamples", "Code examples"),
    json("advantages", "Advantages (string[])"),
    json("limitations", "Limitations (string[])"),
    area("calibration", "Calibration", 4),
    json("commonProblems", "Common problems"),
    json("useCases", "Use cases object"),
    json("applications", "Applications (string[])"),
    text("datasheetUrl", "Datasheet URL"),
    text("manufacturerUrl", "Manufacturer URL"),
    json("pricing", "Pricing object", "BDT + USD PriceInfo"),
    json("alternatives", "Alternatives (string[])"),
    json("relatedSensors", "Related sensors"),
    json("tags", "Tags"),
    json("images", "Images"),
    json("faqs", "FAQs"),
    area("safetyNotice", "Safety notice", 3),
    {
      name: "verification",
      label: "Verification",
      type: "select",
      options: [
        { value: "verified", label: "Verified" },
        { value: "estimated", label: "Estimated" },
        { value: "unverified", label: "Unverified" },
      ],
    },
    json("sources", "Sources"),
    { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
    bool("featured", "Featured"),
    num("popularity", "Popularity"),
    json("seo", "SEO object", '{"title":"…","description":"…","keywords":[]}'),
  ],
};

export const CATEGORY_CONFIG: ResourceConfig = {
  resource: "categories",
  title: "Categories",
  description: "Sensing families used by the public navigation, filters and home page.",
  singular: "category",
  columns: [
    { key: "name", label: "Name" },
    { key: "slug", label: "Slug", width: "180px" },
    { key: "order", label: "Order", width: "70px" },
    { key: "status", label: "Status", width: "90px" },
  ],
  fields: [
    text("name", "Name", { required: true }),
    slugifyField,
    area("description", "Description", 3, { required: true }),
    area("longDescription", "Long description", 5),
    text("icon", "Icon key"),
    text("accent", "Accent colour"),
    num("order", "Sort order"),
    bool("featured", "Featured"),
    { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
    json("seo", "SEO object"),
  ],
};

export const MANUFACTURER_CONFIG: ResourceConfig = {
  resource: "manufacturers",
  title: "Manufacturers",
  description: "Vendors behind the parts. Slugs are referenced by sensors and boards.",
  singular: "manufacturer",
  columns: [
    { key: "name", label: "Name" },
    { key: "country", label: "Country", width: "120px" },
    { key: "slug", label: "Slug", width: "170px" },
    { key: "status", label: "Status", width: "90px" },
  ],
  fields: [
    text("name", "Name", { required: true }),
    slugifyField,
    text("country", "Country"),
    text("website", "Website"),
    area("description", "Description", 4, { required: true }),
    text("logoUrl", "Logo URL"),
    text("founded", "Founded"),
    json("specialties", "Specialties"),
    { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
  ],
};

export const BOARD_CONFIG: ResourceConfig = {
  resource: "boards",
  title: "Boards",
  description: "Development boards, microcontrollers and single-board computers.",
  singular: "board",
  columns: [
    { key: "name", label: "Name" },
    { key: "kind", label: "Kind", width: "150px" },
    { key: "processor", label: "Processor", width: "200px" },
    { key: "status", label: "Status", width: "90px" },
  ],
  fields: [
    text("name", "Name", { required: true }),
    slugifyField,
    {
      name: "kind",
      label: "Kind",
      type: "select",
      options: [
        { value: "board", label: "Development board" },
        { value: "controller", label: "Microcontroller" },
        { value: "single-board-computer", label: "Single-board computer" },
      ],
    },
    text("manufacturerSlug", "Manufacturer slug"),
    text("processor", "Processor"),
    text("clockSpeed", "Clock speed"),
    text("voltage", "Logic voltage"),
    num("gpioCount", "GPIO count"),
    text("memory", "Memory"),
    json("connectivity", "Connectivity"),
    json("interfaces", "Interfaces"),
    area("description", "Description", 3),
    area("longDescription", "Long description", 5),
    json("pinout", "Pinout"),
    json("compatibleCategories", "Compatible categories"),
    json("programmingLanguages", "Programming languages"),
    json("specs", "Specs"),
    json("images", "Images"),
    json("pricing", "Pricing"),
    text("datasheetUrl", "Datasheet URL"),
    text("officialUrl", "Official URL"),
    { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
    bool("featured", "Featured"),
    json("tags", "Tags"),
  ],
};

export const MODULE_CONFIG: ResourceConfig = {
  resource: "communication",
  title: "Communication modules",
  description: "Radios, cellular modems and wired transceivers.",
  singular: "module",
  columns: [
    { key: "name", label: "Name" },
    { key: "category", label: "Category", width: "120px" },
    { key: "protocol", label: "Protocol", width: "150px" },
    { key: "range", label: "Range", width: "140px" },
    { key: "status", label: "Status", width: "90px" },
  ],
  fields: [
    text("name", "Name", { required: true }),
    slugifyField,
    text("model", "Model"),
    text("protocol", "Protocol"),
    {
      name: "category",
      label: "Category",
      type: "select",
      options: ["wifi", "bluetooth", "lora", "zigbee", "cellular", "rf", "rfid", "wired", "gps"].map((value) => ({
        value,
        label: value,
      })),
    },
    text("frequency", "Frequency"),
    text("range", "Range"),
    text("dataRate", "Data rate"),
    text("powerConsumption", "Power consumption"),
    text("interfaceType", "Interface"),
    text("voltage", "Voltage"),
    area("description", "Description", 3),
    area("longDescription", "Long description", 5),
    json("applications", "Applications"),
    json("specs", "Specs"),
    json("pinout", "Pinout"),
    json("compatibleBoards", "Compatible boards"),
    json("images", "Images"),
    json("pricing", "Pricing"),
    text("datasheetUrl", "Datasheet URL"),
    text("manufacturerSlug", "Manufacturer slug"),
    { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
    bool("featured", "Featured"),
    json("tags", "Tags"),
  ],
};

export const PROJECT_CONFIG: ResourceConfig = {
  resource: "projects",
  title: "Projects",
  description: "Build guides with wiring, code and bills of materials.",
  singular: "project",
  columns: [
    { key: "title", label: "Title" },
    { key: "difficulty", label: "Difficulty", width: "110px" },
    { key: "estimatedTime", label: "Time", width: "120px" },
    { key: "status", label: "Status", width: "90px" },
  ],
  fields: [
    text("title", "Title", { required: true }),
    slugifyField,
    area("summary", "Summary", 3, { required: true }),
    area("description", "Description (markdown)", 8),
    {
      name: "difficulty",
      label: "Difficulty",
      type: "select",
      options: [
        { value: "beginner", label: "Beginner" },
        { value: "intermediate", label: "Intermediate" },
        { value: "advanced", label: "Advanced" },
      ],
    },
    text("estimatedTime", "Estimated time"),
    text("costEstimate", "Cost estimate"),
    json("components", "Components"),
    json("sensorSlugs", "Sensor slugs"),
    json("boardSlugs", "Board slugs"),
    area("code", "Code", 10),
    text("codeLanguage", "Code language"),
    json("steps", "Steps", '[{"title":"…","body":"…"}]'),
    json("images", "Images"),
    json("tags", "Tags"),
    { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
    bool("featured", "Featured"),
  ],
};

export const TUTORIAL_CONFIG: ResourceConfig = {
  resource: "tutorials",
  title: "Tutorials",
  description: "Long-form explanations of buses, calibration, power and deployment.",
  singular: "tutorial",
  columns: [
    { key: "title", label: "Title" },
    { key: "level", label: "Level", width: "110px" },
    { key: "duration", label: "Duration", width: "110px" },
    { key: "status", label: "Status", width: "90px" },
  ],
  fields: [
    text("title", "Title", { required: true }),
    slugifyField,
    area("summary", "Summary", 3, { required: true }),
    area("content", "Content (markdown)", 16),
    {
      name: "level",
      label: "Level",
      type: "select",
      options: [
        { value: "beginner", label: "Beginner" },
        { value: "intermediate", label: "Intermediate" },
        { value: "advanced", label: "Advanced" },
      ],
    },
    text("duration", "Duration"),
    json("topics", "Topics"),
    json("sensorSlugs", "Sensor slugs"),
    text("author", "Author"),
    json("images", "Images"),
    json("tags", "Tags"),
    { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
    bool("featured", "Featured"),
  ],
};

export const GLOSSARY_CONFIG: ResourceConfig = {
  resource: "glossary",
  title: "Glossary",
  description: "Plain-language definitions shown in the public glossary.",
  singular: "term",
  columns: [
    { key: "term", label: "Term" },
    { key: "category", label: "Category", width: "160px" },
    { key: "status", label: "Status", width: "90px" },
  ],
  fields: [
    text("term", "Term", { required: true }),
    slugifyField,
    area("definition", "Definition", 5, { required: true }),
    text("category", "Category"),
    json("related", "Related slugs"),
    { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS },
  ],
};

export const USER_CONFIG: ResourceConfig = {
  resource: "users",
  title: "Users",
  description: "Staff accounts. Only admins can create or remove users.",
  singular: "user",
  columns: [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role", width: "100px" },
    { key: "active", label: "Active", width: "80px", render: (row) => (row.active ? "yes" : "no") },
    { key: "lastLoginAt", label: "Last login", width: "150px", render: (row) => String(row.lastLoginAt ?? "never").slice(0, 16) },
  ],
  fields: [
    text("name", "Name", { required: true }),
    text("email", "Email", { required: true }),
    text("password", "Password", { help: "Leave blank when editing to keep the current password." }),
    {
      name: "role",
      label: "Role",
      type: "select",
      options: [
        { value: "admin", label: "Admin" },
        { value: "editor", label: "Editor" },
        { value: "viewer", label: "Viewer" },
      ],
    },
    bool("active", "Active"),
  ],
};

export const AUTOMATION_CONFIG: ResourceConfig = {
  resource: "automation",
  title: "Automation sources",
  description: "JSON endpoints collected into the submissions inbox. Secrets live in environment variables only.",
  singular: "source",
  columns: [
    { key: "name", label: "Name" },
    { key: "type", label: "Type", width: "120px" },
    { key: "schedule", label: "Schedule", width: "140px" },
    { key: "enabled", label: "Enabled", width: "80px", render: (row) => (row.enabled ? "yes" : "no") },
    { key: "lastRunStatus", label: "Last run", width: "110px", render: (row) => String(row.lastRunStatus ?? "never") },
  ],
  fields: [
    text("name", "Name", { required: true }),
    text("slug", "Slug", { required: true }),
    {
      name: "type",
      label: "Type",
      type: "select",
      options: [
        { value: "http-json", label: "HTTP JSON" },
        { value: "manual-paste", label: "Manual paste" },
      ],
    },
    text("endpoint", "Endpoint", { required: true }),
    text("credentialEnvVar", "Credential env var", { help: "Name only — the secret itself is never stored." }),
    text("itemsPath", "Items path", { help: "Dot path to the array, e.g. data.items" }),
    json("fieldMap", "Field map", '{"name":"title","model":"sku","price":"price"}'),
    text("schedule", "Schedule", { help: "Cron expression, e.g. 0 6 * * *" }),
    bool("enabled", "Enabled"),
    bool("requiresApproval", "Requires approval"),
    area("notes", "Notes", 3),
  ],
};
