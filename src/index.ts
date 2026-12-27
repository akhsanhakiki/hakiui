export { hexToRgb } from "./lib/hex-to-rgb";
export { getRadiusStyle, type Radius } from "./lib/radius";
export {
  SHADOW_DIRECTION_VECTORS,
  resolveShadowVariables,
  type ShadowConfig,
  type ShadowDirection,
  type ShadowPlacement,
  type ShadowSize,
} from "./lib/tokens";

export {
  HakiProvider,
  useTheme,
  defaultTheme,
  lightNeutrals,
  darkNeutrals,
  type Theme,
  type ThemeMode,
  type NeutralTokens,
  type HakiProviderProps,
} from "./components/theme-provider";

export { Button, type ButtonProps, type ButtonVariant } from "./components/ui/button";
export { Input, type InputProps } from "./components/ui/input";
export { Pagination } from "./components/ui/pagination";
export { Switch } from "./components/ui/switch";
export { Tooltip } from "./components/ui/tooltip";
export { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from "./components/ui/table";
export { Tabs, type TabsProps, type TabsSize, type TabsVariant } from "./components/ui/tabs";
export { Accordion, AccordionItem } from "./components/ui/accordion";
export { Checkbox } from "./components/ui/checkbox";
export { Radio } from "./components/ui/radio";
export { Calendar } from "./components/ui/calendar";
export { Modal, type ModalProps } from "./components/ui/modal";
export { Drawer, type DrawerProps, type DrawerSide } from "./components/ui/drawer";
export { Dropdown, type DropdownOption, type DropdownProps } from "./components/ui/dropdown";
export { Textarea, type TextareaProps } from "./components/ui/textarea";
export { Divider, type DividerProps } from "./components/ui/divider";
export { ButtonGroup, type ButtonGroupProps } from "./components/ui/button-group";
export { Popover, type PopoverProps } from "./components/ui/popover";
export { TagGroup, type TagGroupProps, type TagOption } from "./components/ui/tag-group";
export { SearchField, type SearchFieldProps } from "./components/ui/search-field";
export { CodeBlock, type CodeBlockProps } from "./components/ui/code-block";
export { Tree, type TreeNode, type TreeProps } from "./components/ui/tree";
export { DocumentEditor, type DocumentEditorProps, type DocumentEditorTemplate } from "./components/ui/document-editor";
export {
  attachTemplateDocumentEditor,
  DOCUMENT_EDITOR_TEMPLATE_TOOLS,
  DOCUMENT_EDITOR_TOOLS,
  DOCUMENT_EDITOR_FONT_SIZES,
  DOCUMENT_EDITOR_ZOOM_LEVELS,
  sanitizeDocumentHtml,
  type DocumentEditorController,
  type DocumentEditorTemplateElements,
  type DocumentEditorTemplateOptions,
  type DocumentEditorTool,
  type DocumentEditorVariant,
} from "./lib/document-editor";
export { Autocomplete, type AutocompleteOption, type AutocompleteProps } from "./components/ui/autocomplete";

export {
  LIGHT_CHART_COLORS,
  DARK_CHART_COLORS,
  chartColor,
  formatChartValue,
  type ChartSeries,
} from "./lib/chart";
export { BarChart, type BarChartProps, type BarChartDatum } from "./components/ui/bar-chart";
export { LineChart, type LineChartProps, type LineChartDatum } from "./components/ui/line-chart";
export { Gauge, type GaugeProps } from "./components/ui/gauge";
export { ComboChart, type ComboChartProps, type ComboChartDatum, type ComboChartRange, type ComboChartSeries } from "./components/ui/combo-chart";
export { PieChart, type PieChartProps, type RadialChartDatum } from "./components/ui/pie-chart";
export { DonutChart, type DonutChartProps } from "./components/ui/donut-chart";
export { AgentThinking, type AgentThinkingProps, type AgentThinkingVariant } from "./components/ui/agent-thinking";
export { DatePicker, type DatePickerProps } from "./components/ui/date-picker";
export {
  ToastProvider,
  useToast,
  type ToastOptions,
  type ToastVariant,
  type ToastProviderProps,
} from "./components/ui/toast";
export { Alert, type AlertProps, type AlertVariant } from "./components/ui/alert";
export { Badge, type BadgeProps, type BadgeColor, type BadgeVariant } from "./components/ui/badge";
export {
  Avatar,
  AvatarGroup,
  type AvatarProps,
  type AvatarGroupProps,
  type AvatarSize,
} from "./components/ui/avatar";
export { Progress, type ProgressProps, type ProgressColor } from "./components/ui/progress";
export { Skeleton, type SkeletonProps } from "./components/ui/skeleton";
export { Spinner, type SpinnerProps } from "./components/ui/spinner";
export { Slider, type SliderProps } from "./components/ui/slider";
export { Stepper, type StepperProps } from "./components/ui/stepper";
export { WorkflowStepper, type WorkflowStepperProps, type WorkflowStep } from "./components/ui/workflow-stepper";
export { Breadcrumbs, type BreadcrumbsProps, type BreadcrumbItem } from "./components/ui/breadcrumbs";

export { Chip, type ChipProps } from "./components/ui/chip";
export { Kbd, type KbdProps } from "./components/ui/kbd";
export { Menu, type MenuItem, type MenuPlacement, type MenuProps } from "./components/ui/menu";
export { OtpInput, type OtpInputProps } from "./components/ui/otp-input";
export {
  Sidebar,
  SidebarSection,
  SidebarItem,
  type SidebarProps,
  type SidebarSectionProps,
  type SidebarItemProps,
} from "./components/ui/sidebar";
export { ModelSelector, type ModelOption, type ModelSelectorProps } from "./components/ui/model-selector";
export { PromptInput, type PromptInputProps } from "./components/ui/prompt-input";
export { ChatMessage, type ChatMessageProps } from "./components/ui/chat-message";
export { ThinkingSteps, type ThinkingStepsProps } from "./components/ui/thinking-steps";
export { ToolCalls, type ToolCall, type ToolCallStatus, type ToolCallsProps } from "./components/ui/tool-calls";
export { PromptSuggestions, type PromptSuggestion, type PromptSuggestionsProps } from "./components/ui/prompt-suggestions";
export { defaultStatusColors, darkStatusColors, onPrimary, readableOn, statusColor } from "./lib/tokens";
export { usePresence, type PresenceState } from "./lib/presence";
export { motionFallbackMs, transitionFallbackMs } from "./lib/motion";
export { motionDurations, motionEasings, motionShape } from "./lib/tokens";

// Themes: palettes, accents and UI styles. Also at "@hakistudio/hakiui/themes" (React-free).
export {
  accents,
  getAccent,
  palettes,
  paletteFamilies,
  paletteCounterpart,
  getPalette,
  uiStyles,
  stableStyles,
  getUiStyle,
  resolvePresetTheme,
  themeInitScript,
  pauseTransitions,
  readThemePreference,
  writeThemePreference,
  THEME_STORAGE_KEY,
  LIQUID_GLASS_SVG,
  type AccentPreset,
  type PaletteVariant,
  type PaletteFamily,
  type UiStyle,
  type UiStyleId,
  type StyleOptions,
  type PresetThemeValues,
  type StoredThemePreference,
} from "./lib/themes";
