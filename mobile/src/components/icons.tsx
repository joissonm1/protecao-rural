/**
 * Ícones da app (decisão 145): Phosphor (MIT) em dois tons (duotone), no lugar dos Lucide, que davam o ar
 * genérico. Os ecrãs continuam a importar os nomes antigos daqui; cada um aponta para o ícone Phosphor mais
 * próximo. `strokeWidth` é ignorado (o Phosphor tem pesos, não espessura). Carrega ícone a ícone com `require`
 * (o índice do pacote traria milhares de ícones para o bundle; e o `import` do código-fonte faria o TypeScript
 * verificar o pacote, que tem um erro de tipos dele).
 */
/* eslint-disable @typescript-eslint/no-require-imports */
import type { ComponentType } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import type { IconProps, IconWeight } from "phosphor-react-native";
const PArrowLeft: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ArrowLeft").ArrowLeftIcon;
const PBan: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Prohibit").ProhibitIcon;
const PBell: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Bell").BellIcon;
const PBellOff: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/BellSlash").BellSlashIcon;
const PBellRing: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/BellRinging").BellRingingIcon;
const PCalendarX: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CalendarX").CalendarXIcon;
const PCheck: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Check").CheckIcon;
const PChevronDown: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CaretDown").CaretDownIcon;
const PChevronRight: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CaretRight").CaretRightIcon;
const PChevronUp: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CaretUp").CaretUpIcon;
const PCircleAlert: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/WarningCircle").WarningCircleIcon;
const PCircleCheck: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CheckCircle").CheckCircleIcon;
const PCircleX: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/XCircle").XCircleIcon;
const PCircleDashed: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CircleDashed").CircleDashedIcon;
const PCircleDollarSign: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CurrencyCircleDollar").CurrencyCircleDollarIcon;
const PClipboardCheck: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ClipboardText").ClipboardTextIcon;
const PClock: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Clock").ClockIcon;
const PCloudRain: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CloudRain").CloudRainIcon;
const PDelete: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Backspace").BackspaceIcon;
const PFileDown: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/FileArrowDown").FileArrowDownIcon;
const PFileQuestion: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/FileMagnifyingGlass").FileMagnifyingGlassIcon;
const PFileText: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/FileText").FileTextIcon;
const PHeadset: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Headset").HeadsetIcon;
const PHelpCircle: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Question").QuestionIcon;
const PHourglass: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Hourglass").HourglassIcon;
const PInfo: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Info").InfoIcon;
const PLanguages: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Translate").TranslateIcon;
const PLifeBuoy: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Lifebuoy").LifebuoyIcon;
const PLocateFixed: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Crosshair").CrosshairIcon;
const PLock: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Lock").LockIcon;
const PLogOut: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/SignOut").SignOutIcon;
const PMapPin: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/MapPin").MapPinIcon;
const PMapPinOff: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/MapPinSimpleArea").MapPinSimpleAreaIcon;
const PMapPinPlus: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/MapPinPlus").MapPinPlusIcon;
const PMapPinned: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/MapPinArea").MapPinAreaIcon;
const PMessageSquareCheck: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ChatCenteredText").ChatCenteredTextIcon;
const PMessageSquareText: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ChatText").ChatTextIcon;
const PMessageSquareWarning: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ChatCenteredDots").ChatCenteredDotsIcon;
const PMinus: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Minus").MinusIcon;
const PPenLine: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Polygon").PolygonIcon;
const PUndo: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ArrowCounterClockwise").ArrowCounterClockwiseIcon;
const PTrash: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Trash").TrashIcon;
const PMaximize: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CornersOut").CornersOutIcon;
const PPhone: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Phone").PhoneIcon;
const PPlayCircle: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/PlayCircle").PlayCircleIcon;
const PPlus: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Plus").PlusIcon;
const PSatellite: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Broadcast").BroadcastIcon;
const PScanFace: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ScanSmiley").ScanSmileyIcon;
const PSend: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/PaperPlaneTilt").PaperPlaneTiltIcon;
const PShare2: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ShareNetwork").ShareNetworkIcon;
const PShield: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Shield").ShieldIcon;
const PShieldCheck: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ShieldCheck").ShieldCheckIcon;
const PShieldOff: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ShieldSlash").ShieldSlashIcon;
const PSmartphone: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/DeviceMobile").DeviceMobileIcon;
const PSprout: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Plant").PlantIcon;
const PTrendingDown: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/TrendDown").TrendDownIcon;
const PTrendingUp: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/TrendUp").TrendUpIcon;
const PTriangleAlert: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Warning").WarningIcon;
const PUserPen: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/UserCircleGear").UserCircleGearIcon;
const PUserPlus: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/UserPlus").UserPlusIcon;
const PUsers: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Users").UsersIcon;
const PWallet: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Wallet").WalletIcon;
const PWalletCards: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Cardholder").CardholderIcon;
const PWheat: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Grains").GrainsIcon;
const PWifiOff: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/WifiSlash").WifiSlashIcon;
const PX: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/X").XIcon;

const PHouse: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/House").HouseIcon;
const PGrains: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Grains").GrainsIcon;
const PSpeakerHigh: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/SpeakerHigh").SpeakerHighIcon;
const PDrop: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Drop").DropIcon;
const PPlant2: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Plant").PlantIcon;
const PCalendarBlank: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CalendarBlank").CalendarBlankIcon;
const PMagnifyingGlass: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/MagnifyingGlass").MagnifyingGlassIcon;
const PBarn: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Barn").BarnIcon;

const QArrowRight: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/ArrowRight").ArrowRightIcon;
const QBroadcast: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Broadcast").BroadcastIcon;
const QCurrencyCircle: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/CurrencyCircleDollar").CurrencyCircleDollarIcon;
const QLifebuoy: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Lifebuoy").LifebuoyIcon;
const QMapPinArea: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/MapPinArea").MapPinAreaIcon;
const QPlant: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Plant").PlantIcon;
const QReceipt: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Receipt").ReceiptIcon;
const QTicket: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Ticket").TicketIcon;

const QMegaphone: ComponentType<IconProps> =
  require("phosphor-react-native/src/icons/Megaphone").MegaphoneIcon;

export type LucideProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
  weight?: IconWeight;
  /** Cor da camada de fundo no peso duotone (ex.: ouro sobre verde). */
  duotoneColor?: string;
  duotoneOpacity?: number;
  accessibilityLabel?: string;
};
export type LucideIcon = ComponentType<LucideProps>;

function wrap(
  P: ComponentType<IconProps>,
  weight: IconWeight = "duotone",
): LucideIcon {
  function Icon({
    size = 24,
    color,
    style,
    weight: w,
    duotoneColor,
    duotoneOpacity,
  }: LucideProps) {
    return (
      <P
        size={size}
        color={color}
        weight={w ?? weight}
        style={style}
        duotoneColor={duotoneColor}
        duotoneOpacity={duotoneOpacity}
      />
    );
  }
  Icon.displayName = (P as { displayName?: string }).displayName ?? "Icon";
  return Icon;
}

// Setas e marcas pequenas ficam no peso normal: em dois tons não se distinguem.
export const ArrowLeft = wrap(PArrowLeft, "regular");
export const Ban = wrap(PBan);
export const Bell = wrap(PBell);
export const BellOff = wrap(PBellOff);
export const BellRing = wrap(PBellRing);
export const CalendarX = wrap(PCalendarX);
export const Check = wrap(PCheck, "regular");
export const ChevronDown = wrap(PChevronDown, "regular");
export const ChevronRight = wrap(PChevronRight, "regular");
export const ChevronUp = wrap(PChevronUp, "regular");
export const CircleAlert = wrap(PCircleAlert);
export const CircleCheck = wrap(PCircleCheck);
export const CircleDashed = wrap(PCircleDashed);
export const CircleX = wrap(PCircleX);
export const CircleDollarSign = wrap(PCircleDollarSign);
export const ClipboardCheck = wrap(PClipboardCheck);
export const Clock = wrap(PClock);
export const CloudRain = wrap(PCloudRain);
export const Delete = wrap(PDelete, "regular");
export const FileDown = wrap(PFileDown);
export const FileQuestion = wrap(PFileQuestion);
export const FileText = wrap(PFileText);
export const Headset = wrap(PHeadset);
export const HelpCircle = wrap(PHelpCircle);
export const Hourglass = wrap(PHourglass);
export const Info = wrap(PInfo);
export const Languages = wrap(PLanguages);
export const LifeBuoy = wrap(PLifeBuoy);
export const LocateFixed = wrap(PLocateFixed);
export const Lock = wrap(PLock);
export const LogOut = wrap(PLogOut);
export const MapPin = wrap(PMapPin);
export const MapPinOff = wrap(PMapPinOff);
export const MapPinPlus = wrap(PMapPinPlus);
export const MapPinned = wrap(PMapPinned);
export const MessageSquareCheck = wrap(PMessageSquareCheck);
export const MessageSquareText = wrap(PMessageSquareText);
export const MessageSquareWarning = wrap(PMessageSquareWarning);
export const Minus = wrap(PMinus, "regular");
export const PenLine = wrap(PPenLine);
export const Undo2 = wrap(PUndo);
export const Trash2 = wrap(PTrash);
export const Maximize2 = wrap(PMaximize);
export const Phone = wrap(PPhone);
export const PlayCircle = wrap(PPlayCircle);
export const Plus = wrap(PPlus, "regular");
export const Satellite = wrap(PSatellite);
export const ScanFace = wrap(PScanFace);
export const Send = wrap(PSend);
export const Shield = wrap(PShield);
export const Share2 = wrap(PShare2);
export const ShieldCheck = wrap(PShieldCheck);
export const ShieldOff = wrap(PShieldOff);
export const Smartphone = wrap(PSmartphone);
export const Sprout = wrap(PSprout);
export const TrendingDown = wrap(PTrendingDown);
export const TrendingUp = wrap(PTrendingUp);
export const TriangleAlert = wrap(PTriangleAlert);
export const UserPen = wrap(PUserPen);
export const UserPlus = wrap(PUserPlus);
export const Users = wrap(PUsers);
export const Wallet = wrap(PWallet);
export const WalletCards = wrap(PWalletCards);
export const Wheat = wrap(PWheat);
export const WifiOff = wrap(PWifiOff);
export const X = wrap(PX, "regular");

// Nomes Phosphor usados directamente nos ecrãs novos (decisão 145).
export const House = wrap(PHouse);
export const Grains = wrap(PGrains);
export const SpeakerHigh = wrap(PSpeakerHigh);
export const Drop = wrap(PDrop);
export const Plant2 = wrap(PPlant2);
export const CalendarBlank = wrap(PCalendarBlank);
export const MagnifyingGlass = wrap(PMagnifyingGlass);
export const Barn = wrap(PBarn);
export const ArrowRight = wrap(QArrowRight, "regular");
export const Broadcast = wrap(QBroadcast);
export const CurrencyCircle = wrap(QCurrencyCircle);
export const Lifebuoy = wrap(QLifebuoy);
export const MapPinArea = wrap(QMapPinArea);
export const Plant = wrap(QPlant);
export const Receipt = wrap(QReceipt);
export const Ticket = wrap(QTicket);
export const Megaphone = wrap(QMegaphone);
