import {
    BowlFoodIcon,
    CompassIcon,
    CoinsIcon,
    CpuIcon,
    DropIcon,
    EyeIcon,
    GlobeIcon,
    HeartbeatIcon,
    MegaphoneIcon,
    MountainsIcon,
    ShieldCheckIcon,
    TargetIcon,
    TreeIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import type { AxisIconKey, PillarKey } from "@/config/home";

export const pillarIcons: Record<PillarKey, Icon> = {
    objectif: TargetIcon,
    mission: CompassIcon,
    vision: EyeIcon,
};

export const axisIcons: Record<AxisIconKey, Icon> = {
    mountains: MountainsIcon,
    food: BowlFoodIcon,
    health: HeartbeatIcon,
    coins: CoinsIcon,
    rights: ShieldCheckIcon,
    tree: TreeIcon,
    water: DropIcon,
    cpu: CpuIcon,
    globe: GlobeIcon,
    megaphone: MegaphoneIcon,
};