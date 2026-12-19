import type { ComponentType } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { LucideProps } from "@/components/icons";
import { colors, fonts, motion } from "@/theme";
import { Button } from "./Button";
import { FadeIn } from "./FadeIn";

export type StateTone = "error" | "warn" | "info" | "neutral" | "success";

/**
 * Decisão 162: todos os estados com o mesmo disco azul-marinho e o ícone a lima (sem as ilustrações antigas nem
 * cinco cores diferentes). O estado é dito pelo título e pelo ícone, não pela cor.
 */
const DISC = { bg: colors.primaryDeep, fg: colors.accent };
const tones: Record<StateTone, { bg: string; fg: string }> = { error: DISC, warn: DISC, info: DISC, neutral: DISC, success: DISC };

type Action = { label: string; onPress: () => void; loading?: boolean; loadingLabel?: string };

type Props = {
  icon: ComponentType<LucideProps>;
  /** Ilustração própria (components/art) no lugar do ícone redondo. */
  art?: React.ReactNode;
  tone?: StateTone;
  title: string;
  text?: string;
  primary?: Action;
  secondary?: Action;
  children?: React.ReactNode;
};

/**
 * Padrão de C-Estados: ícone grande redondo (80 px), título, texto e 1–2 botões em baixo.
 * Base de EmptyState e ErrorState.
 */
export function StateView({ icon: Icon, art, tone = "neutral", title, text, primary, secondary, children }: Props) {
  const t = tones[tone];
  return (
    <View style={styles.root}>
      <View style={styles.body}>
        <FadeIn variant="pop">
          {art ? (
            <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              {art}
            </View>
          ) : (
            <View style={[styles.circle, { backgroundColor: t.bg }]} accessible={false}>
              <Icon size={36} color={t.fg} strokeWidth={1.75} />
            </View>
          )}
        </FadeIn>
        <FadeIn delay={motion.stagger} style={styles.copy}>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          {text ? <Text style={styles.text}>{text}</Text> : null}
        </FadeIn>
        {children ? <FadeIn delay={motion.stagger * 2}>{children}</FadeIn> : null}
      </View>
      {primary || secondary ? (
        <FadeIn delay={motion.stagger * 3} style={styles.actions}>
          {primary ? <Button {...primary} /> : null}
          {secondary ? <Button variant="tertiary" {...secondary} /> : null}
        </FadeIn>
      ) : null}
    </View>
  );
}

/** Lista vazia. Tom neutro por defeito. */
export function EmptyState(props: Props) {
  return <StateView tone="neutral" {...props} />;
}

/** Erro de um fluxo (fora da região, pagamento falhou…). Tom de erro por defeito. */
export function ErrorState(props: Props) {
  return <StateView tone="error" {...props} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16, padding: 28 },
  circle: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  copy: { alignSelf: "stretch", gap: 16 },
  title: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 28, color: colors.text, textAlign: "center" },
  text: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.text2, textAlign: "center" },
  actions: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24, gap: 10 },
});
