import { useMemo, useState } from 'react';
import {
    ANGOLA_MAP_VIEWBOX,
    ANGOLA_NEIGHBORS_PATH,
    ANGOLA_PROVINCE_BY_ID,
    ANGOLA_PROVINCES,
    type AngolaProvince,
    type AngolaProvinceId,
    type AngolaRegion,
    REGION_COLORS,
} from '../data/angolaProvinces';

export type MapTheme = 'atlas' | 'minimal' | 'regions';
export type MapSelectionMode = 'none' | 'single' | 'multiple';

export interface ProvinceVisualState {
    selected: boolean;
    hovered: boolean;
    disabled: boolean;
}

export interface AngolaMapProps
    extends Omit<
        React.SVGProps<SVGSVGElement>,
        'id' | 'onChange' | 'onSelect' | 'ref'
    > {
    /** Ref encaminhada para o elemento `<svg>`. */
    ref?: React.Ref<SVGSVGElement>;
    /** Lista controlada de IDs selecionados. */
    selectedIds?: AngolaProvinceId[];
    /** Lista inicial para uso não-controlado. */
    defaultSelectedIds?: AngolaProvinceId[];
    /** Comportamento interno de seleção ao clicar/teclar. Padrão: `'single'`. */
    selectionMode?: MapSelectionMode;
    /** ID da província em destaque/hover (útil para sincronizar com listas ou tabelas). */
    hoveredId?: AngolaProvinceId | null;
    /** IDs de províncias desativadas (não clicáveis nem focáveis). */
    disabledIds?: AngolaProvinceId[];
    /** Paleta base do mapa. Padrão: `'atlas'`. */
    theme?: MapTheme;
    /** Cores personalizadas por província (ex.: `{ 'AO-LUA': '#0f172a' }`). */
    colors?: Partial<Record<AngolaProvinceId, string>>;
    /** Função dinâmica para calcular a cor de cada província (mapas de calor / coropléticos). */
    getProvinceColor?: (
        province: AngolaProvince,
        state: ProvinceVisualState,
    ) => string | undefined;
    /** Cor aplicada às províncias selecionadas quando não há cor personalizada. */
    selectedColor?: string;
    /** Cor aplicada às províncias em hover quando não há cor personalizada. */
    hoverColor?: string;
    /** Prefixo opcional para o atributo `id` dos `<path>` (útil quando há vários mapas na mesma página). */
    idPrefix?: string;
    /** Exibir rótulos com o nome de cada província. */
    showLabels?: boolean;
    /** Exibir o contorno de países vizinhos como contexto geográfico. */
    showNeighbors?: boolean;
    /** Exibir a imagem original em baixa opacidade para conferência vetorial. */
    showReferenceOverlay?: boolean;
    /** Personalizar o texto acessível (`aria-label`) de cada província. */
    getProvinceAriaLabel?: (province: AngolaProvince) => string;
    /** Disparado sempre que a seleção muda (nos modos `'single'` e `'multiple'`). */
    onSelectionChange?: (
        selectedIds: AngolaProvinceId[],
        selectedProvinces: AngolaProvince[],
    ) => void;
    /** Disparado ao clicar ou pressionar Enter/Espaço numa província ativa. */
    onProvinceClick?: (
        province: AngolaProvince,
        event: React.MouseEvent<SVGPathElement> | React.KeyboardEvent<SVGPathElement>,
    ) => void;
    /** Disparado quando o cursor/foco entra ou sai de uma província. */
    onProvinceHover?: (
        province: AngolaProvince | null,
        event?: React.MouseEvent<SVGPathElement>,
    ) => void;
    /** Disparado ao mover o cursor sobre uma província (para tooltips externos). */
    onProvinceMove?: (
        province: AngolaProvince,
        event: React.MouseEvent<SVGPathElement>,
    ) => void;
    /** Classes CSS adicionais para o elemento `<svg>`. */
    className?: string;
}

const REGION_MINIMAL_SHADES: Record<AngolaRegion, string> = {
    Norte: '#f1f5f9',
    Centro: '#e2e8f0',
    Leste: '#edf2f7',
    Sul: '#e5e9f0',
};

function isDarkHex(hex: string): boolean {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if ([r, g, b].some(Number.isNaN)) return false;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.54;
}

function getBaseFill(province: AngolaProvince, theme: MapTheme): string {
    if (theme === 'minimal') return REGION_MINIMAL_SHADES[province.region];
    if (theme === 'regions') return REGION_COLORS[province.region];
    return province.defaultColor;
}

export function AngolaMap({
    ref,
    selectedIds: controlledSelectedIds,
    defaultSelectedIds = [],
    selectionMode = 'single',
    hoveredId: controlledHoveredId,
    disabledIds = [],
    theme = 'atlas',
    colors,
    getProvinceColor,
    selectedColor,
    hoverColor,
    idPrefix = '',
    showLabels = true,
    showNeighbors = false,
    showReferenceOverlay = false,
    getProvinceAriaLabel,
    onSelectionChange,
    onProvinceClick,
    onProvinceHover,
    onProvinceMove,
    className = '',
    style,
    ...svgProps
}: AngolaMapProps) {
    const [internalSelectedIds, setInternalSelectedIds] =
        useState<AngolaProvinceId[]>(defaultSelectedIds);
    const [internalHoveredId, setInternalHoveredId] =
        useState<AngolaProvinceId | null>(null);

    const isSelectedControlled = controlledSelectedIds !== undefined;
    const isHoveredControlled = controlledHoveredId !== undefined;

    const activeSelectedIds = isSelectedControlled
        ? controlledSelectedIds
        : internalSelectedIds;
    const activeHoveredId = isHoveredControlled
        ? controlledHoveredId
        : internalHoveredId;

    const selectedSet = useMemo(
        () => new Set(activeSelectedIds),
        [activeSelectedIds],
    );
    const disabledSet = useMemo(() => new Set(disabledIds), [disabledIds]);
    const hasSelection = activeSelectedIds.length > 0;

    const oceanFill = theme === 'atlas' ? '#cdebf9' : '#f1f5f9';
    const neighborFill = theme === 'atlas' ? '#e5e7eb' : '#f8fafc';
    const neighborStroke = theme === 'atlas' ? '#cbd5e1' : '#e2e8f0';
    const resolvedSelectedFill =
        selectedColor ?? (theme === 'atlas' ? '#b45309' : '#0f172a');
    const resolvedHoverFill =
        hoverColor ?? (theme === 'atlas' ? '#f59e0b' : '#cbd5e1');

    const resolveFill = (
        province: AngolaProvince,
        state: ProvinceVisualState,
    ): string => {
        const dynamicColor = getProvinceColor?.(province, state);
        if (dynamicColor) return dynamicColor;
        const staticOverride = colors?.[province.id];
        if (staticOverride) return staticOverride;
        if (state.disabled) return '#e2e8f0';
        if (state.selected) return resolvedSelectedFill;
        if (state.hovered) return resolvedHoverFill;
        return getBaseFill(province, theme);
    };

    const handleSelect = (
        province: AngolaProvince,
        event: React.MouseEvent<SVGPathElement> | React.KeyboardEvent<SVGPathElement>,
    ) => {
        if (disabledSet.has(province.id)) return;

        onProvinceClick?.(province, event);

        if (selectionMode === 'none') return;

        const nextIds: AngolaProvinceId[] =
            selectionMode === 'single'
                ? [province.id]
                : selectedSet.has(province.id)
                    ? activeSelectedIds.filter((id) => id !== province.id)
                    : [...activeSelectedIds, province.id];

        if (!isSelectedControlled) {
            setInternalSelectedIds(nextIds);
        }

        onSelectionChange?.(
            nextIds,
            nextIds.map((id) => ANGOLA_PROVINCE_BY_ID[id]),
        );
    };

    const handleHover = (
        province: AngolaProvince | null,
        event?: React.MouseEvent<SVGPathElement>,
    ) => {
        const nextId = province && !disabledSet.has(province.id) ? province.id : null;
        if (!isHoveredControlled) {
            setInternalHoveredId(nextId);
        }
        onProvinceHover?.(nextId ? province : null, event);
    };

    const handleKeyDown = (
        province: AngolaProvince,
        event: React.KeyboardEvent<SVGPathElement>,
    ) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleSelect(province, event);
        }
    };

    // Ordered so selected and hovered paths render last (on top) for crisp strokes
    const orderedProvinces = useMemo(
        () =>
            [...ANGOLA_PROVINCES].sort((a, b) => {
                const scoreA =
                    (activeHoveredId === a.id ? 2 : 0) + (selectedSet.has(a.id) ? 1 : 0);
                const scoreB =
                    (activeHoveredId === b.id ? 2 : 0) + (selectedSet.has(b.id) ? 1 : 0);
                return scoreA - scoreB;
            }),
        [activeHoveredId, selectedSet],
    );

    return (
        <svg
            ref={ref}
            xmlns="http://www.w3.org/2000/svg"
            viewBox={ANGOLA_MAP_VIEWBOX}
            role="img"
            aria-label="Mapa interativo das 21 províncias de Angola"
            className={`select-none ${className}`}
            style={{ backgroundColor: oceanFill, ...style }}
            {...svgProps}
        >
            <title>Mapa Político-Administrativo de Angola (21 Províncias)</title>

            {showNeighbors && (
                <g aria-hidden="true">
                    <path
                        id={`${idPrefix}neighbor-countries`}
                        d={ANGOLA_NEIGHBORS_PATH}
                        fill={neighborFill}
                        stroke={neighborStroke}
                        strokeWidth={1.5}
                        strokeLinejoin="round"
                    />
                    <text
                        x={98}
                        y={715}
                        fill={theme === 'atlas' ? '#257aa3' : '#94a3b8'}
                        fontSize={22}
                        fontWeight={500}
                        fontStyle="italic"
                        textAnchor="middle"
                        opacity={0.78}
                    >
                        <tspan x={98} dy={0}>
                            OCEANO
                        </tspan>
                        <tspan x={98} dy={28}>
                            ATLÂNTICO
                        </tspan>
                    </text>
                </g>
            )}

            {showReferenceOverlay && (
                <image
                    href="/assets/aistudio/image_3da752f2.png"
                    x={0}
                    y={0}
                    width={1280}
                    height={1404}
                    opacity={0.4}
                    preserveAspectRatio="none"
                    pointerEvents="none"
                />
            )}

            <g id={`${idPrefix}angola-provinces`}>
                {orderedProvinces.map((province) => {
                    const isSelected = selectedSet.has(province.id);
                    const isHovered = activeHoveredId === province.id;
                    const isDisabled = disabledSet.has(province.id);

                    const fill = resolveFill(province, {
                        selected: isSelected,
                        hovered: isHovered,
                        disabled: isDisabled,
                    });

                    const stroke = isSelected
                        ? '#0f172a'
                        : isHovered
                            ? '#1e293b'
                            : theme === 'atlas'
                                ? '#52525b'
                                : '#94a3b8';

                    const strokeWidth = isSelected ? 3.2 : isHovered ? 2.4 : 1.35;
                    const opacity = isDisabled
                        ? 0.45
                        : hasSelection && !isSelected && !isHovered
                            ? theme === 'atlas'
                                ? 0.72
                                : 0.85
                            : 1;

                    const ariaLabel = getProvinceAriaLabel
                        ? getProvinceAriaLabel(province)
                        : `${province.name} (${province.id}) — Capital: ${province.capital}`;

                    return (
                        <path
                            key={province.id}
                            id={`${idPrefix}${province.id}`}
                            data-province={province.name}
                            data-slug={province.slug}
                            data-capital={province.capital}
                            data-region={province.region}
                            data-disabled={isDisabled || undefined}
                            d={province.d}
                            fill={fill}
                            stroke={stroke}
                            strokeWidth={strokeWidth}
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            opacity={opacity}
                            role="button"
                            tabIndex={isDisabled ? -1 : 0}
                            aria-label={ariaLabel}
                            aria-pressed={selectionMode === 'none' ? undefined : isSelected}
                            aria-disabled={isDisabled || undefined}
                            className={`province-path ${isDisabled ? 'cursor-not-allowed' : ''}`}
                            onClick={(event) => handleSelect(province, event)}
                            onKeyDown={(event) => handleKeyDown(province, event)}
                            onMouseEnter={(event) => handleHover(province, event)}
                            onMouseMove={(event) => {
                                if (!isDisabled) onProvinceMove?.(province, event);
                            }}
                            onMouseLeave={() => handleHover(null)}
                            onFocus={() => handleHover(province)}
                            onBlur={() => handleHover(null)}
                        />
                    );
                })}
            </g>

            {showLabels && (
                <g id={`${idPrefix}province-labels`} pointerEvents="none">
                    {ANGOLA_PROVINCES.map((province) => {
                        const isSelected = selectedSet.has(province.id);
                        const isHovered = activeHoveredId === province.id;
                        const isDisabled = disabledSet.has(province.id);
                        const activeFill = resolveFill(province, {
                            selected: isSelected,
                            hovered: isHovered,
                            disabled: isDisabled,
                        });

                        const darkBg = !province.labelPos.external && isDarkHex(activeFill);
                        const textColor = isDisabled
                            ? '#64748b'
                            : province.labelPos.external
                                ? isSelected
                                    ? '#0f172a'
                                    : '#334155'
                                : darkBg
                                    ? '#ffffff'
                                    : '#1e293b';

                        const fontSize =
                            province.id === 'AO-CAB'
                                ? 20
                                : province.id === 'AO-ICB'
                                    ? 21
                                    : province.id === 'AO-CNO'
                                        ? 22
                                        : province.id === 'AO-LUA'
                                            ? 24
                                            : province.id === 'AO-BGO' || province.id === 'AO-HUA'
                                                ? 25
                                                : 28;

                        const multiLine =
                            province.id === 'AO-CNO'
                                ? ['Cuanza', 'Norte']
                                : province.id === 'AO-CUS'
                                    ? ['Cuanza', 'Sul']
                                    : province.id === 'AO-ICB'
                                        ? ['Icolo e', 'Bengo']
                                        : province.id === 'AO-LNO'
                                            ? ['Lunda', 'Norte']
                                            : province.id === 'AO-LSU'
                                                ? ['Lunda', 'Sul']
                                                : province.id === 'AO-MLE'
                                                    ? ['Moxico', 'Leste']
                                                    : null;

                        return (
                            <g key={`label-${province.id}`}>
                                {province.labelPos.external && (
                                    <line
                                        x1={province.labelPos.x + 5}
                                        y1={province.labelPos.y}
                                        x2={province.id === 'AO-CAB' ? 104 : 188}
                                        y2={province.id === 'AO-CAB' ? 96 : 478}
                                        stroke={isSelected ? '#0f172a' : '#64748b'}
                                        strokeWidth={isSelected ? 2 : 1.25}
                                        strokeDasharray="3 3"
                                    />
                                )}
                                <text
                                    x={province.labelPos.x}
                                    y={province.labelPos.y}
                                    fill={textColor}
                                    fontSize={fontSize}
                                    fontWeight={isSelected || isHovered ? 700 : 600}
                                    textAnchor={province.labelPos.external ? 'end' : 'middle'}
                                    dominantBaseline="central"
                                    style={{
                                        paintOrder: 'stroke',
                                        stroke: darkBg
                                            ? 'rgba(15,23,42,0.45)'
                                            : 'rgba(255,255,255,0.6)',
                                        strokeWidth: darkBg ? 2 : 2.5,
                                    }}
                                >
                                    {multiLine ? (
                                        multiLine.map((line, index) => (
                                            <tspan
                                                key={line}
                                                x={province.labelPos.x}
                                                dy={index === 0 ? -fontSize * 0.45 : fontSize * 1.05}
                                            >
                                                {line}
                                            </tspan>
                                        ))
                                    ) : (
                                        province.name
                                    )}
                                </text>
                            </g>
                        );
                    })}
                </g>
            )}
        </svg>
    );
}
