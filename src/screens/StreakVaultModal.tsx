import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Course, Progress } from '../types';
import { triggerHaptic } from '../sensory';
import { playEarcon } from '../earcons';
import { evaluateAnswer } from '../exercises';

const C = {
  midnight: '#1B1536',
  gold: '#D4AF7C',
  ivory: '#F8F6F1',
  ink: '#211B32',
  muted: '#827B8D',
  line: '#EAE5EE',
  white: '#FFFFFF',
  green: '#638B70',
  red: '#B75D61',
  lilac: '#EEE9F6',
  shieldGold: '#D4AF7C',
};

interface Props {
  visible: boolean;
  course: Course;
  progress: Progress;
  onRechargeShield: () => void;
  onClose: () => void;
}

export default function StreakVaultModal({
  visible,
  course,
  progress,
  onRechargeShield,
  onClose,
}: Props) {
  const currentShields = progress.streakShields ?? 1;
  const maxShields = 2;
  const canRecharge = currentShields < maxShields;

  const [inSprint, setInSprint] = useState(false);
  const [sprintIndex, setSprintIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [sprintDone, setSprintDone] = useState(false);
  const [sprintPassed, setSprintPassed] = useState(false);

  // Generate 3 quick review questions
  const sprintItems = useMemo(() => {
    const all = course.lessons.flatMap((l) => l.items);
    return all.slice(0, 3);
  }, [course]);

  const currentItem = sprintItems[sprintIndex] ?? sprintItems[0];

  const distractors = useMemo(() => {
    if (!currentItem) return [];
    const all = course.lessons.flatMap((l) => l.items).filter((i) => i.id !== currentItem.id);
    const shuffled = [...all].sort(() => 0.5 - Math.random()).slice(0, 2);
    const options = [currentItem, ...shuffled].sort(() => 0.5 - Math.random());
    return options.map((o) => o.target);
  }, [currentItem, course]);

  const handlePickOption = (opt: string) => {
    if (pickedOption) return;
    setPickedOption(opt);

    const isOk = evaluateAnswer(opt, currentItem).ok;

    if (isOk) {
      void triggerHaptic('success');
      if (sprintIndex + 1 < sprintItems.length) {
        setTimeout(() => {
          setSprintIndex((i) => i + 1);
          setPickedOption(null);
        }, 600);
      } else {
        setSprintDone(true);
        setSprintPassed(true);
        void playEarcon('fanfare');
        onRechargeShield();
      }
    } else {
      void triggerHaptic('error');
      void playEarcon('error');
      setSprintDone(true);
      setSprintPassed(false);
    }
  };

  const handleResetSprint = () => {
    setInSprint(false);
    setSprintIndex(0);
    setPickedOption(null);
    setSprintDone(false);
    setSprintPassed(false);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.overlay}>
        <View style={s.modalCard}>
          {/* Header */}
          <View style={s.header}>
            <View style={s.vaultBadge}>
              <Text style={s.vaultBadgeText}>✦ STREAK SHIELD VAULT</Text>
            </View>
            <Pressable onPress={onClose} style={s.closeBtn}>
              <Text style={s.closeText}>×</Text>
            </Pressable>
          </View>

          {!inSprint ? (
            <View>
              {/* Shield Status Visual */}
              <View style={s.shieldVisualBox}>
                <View style={s.shieldsRow}>
                  <Text style={[s.shieldIcon, currentShields >= 1 ? s.shieldActive : s.shieldEmpty]}>
                    🛡️
                  </Text>
                  <Text style={[s.shieldIcon, currentShields >= 2 ? s.shieldActive : s.shieldEmpty]}>
                    🛡️
                  </Text>
                </View>
                <Text style={s.shieldStatusTitle}>
                  {currentShields === 2
                    ? 'Maximum Protection Active'
                    : currentShields === 1
                    ? '1 Shield Standing Guard'
                    : 'Vault Depleted · Vulnerable'}
                </Text>
                <Text style={s.shieldStatusSub}>
                  {currentShields}/2 Streak Freeze Shields Ready
                </Text>
              </View>

              {/* Explanatory Rules */}
              <View style={s.infoBox}>
                <Text style={s.infoTitle}>HOW STREAK SHIELDS WORK</Text>
                <Text style={s.infoText}>
                  • If life gets busy and you miss a day, an active shield automatically consumes itself to preserve your streak.
                </Text>
                <Text style={s.infoText}>
                  • You can hold up to 2 shields in your vault at a time.
                </Text>
                <Text style={s.infoText}>
                  • Complete a 3-question Precision Sprint below to forge and recharge +1 shield!
                </Text>
              </View>

              {/* CTA Action */}
              {canRecharge ? (
                <Pressable
                  style={s.rechargeBtn}
                  onPress={() => {
                    void triggerHaptic('selection');
                    setInSprint(true);
                  }}
                >
                  <Text style={s.rechargeBtnText}>Start 3-Question Sprint (+1 Shield 🛡️) ›</Text>
                </Pressable>
              ) : (
                <View style={s.maxFortifiedBox}>
                  <Text style={s.maxFortifiedText}>✓ Vault Fully Fortified (2/2 Shields)</Text>
                </View>
              )}
            </View>
          ) : !sprintDone ? (
            /* SPRINT QUESTION IN PROGRESS */
            <View>
              <View style={s.sprintHeader}>
                <Text style={s.sprintStep}>QUESTION {sprintIndex + 1} OF 3</Text>
                <Text style={s.sprintMeaning}>"{currentItem.en}"</Text>
              </View>

              <Text style={s.sprintPrompt}>Select the exact target phrase in {course.name}:</Text>

              <View style={s.optionsList}>
                {distractors.map((opt) => {
                  const isPicked = pickedOption === opt;
                  const isCorrect = evaluateAnswer(opt, currentItem).ok;
                  return (
                    <Pressable
                      key={opt}
                      style={[
                        s.optionCard,
                        isPicked && (isCorrect ? s.optionCorrect : s.optionWrong),
                      ]}
                      onPress={() => handlePickOption(opt)}
                    >
                      <Text
                        style={[
                          s.optionText,
                          isPicked && (isCorrect ? s.optionTextCorrect : s.optionTextWrong),
                        ]}
                      >
                        {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : (
            /* SPRINT RESULT SCREEN */
            <View style={s.resultBox}>
              <Text style={s.resultEmoji}>{sprintPassed ? '🛡️✨' : '⚠️'}</Text>
              <Text style={s.resultTitle}>
                {sprintPassed ? 'Shield Forged & Recharged!' : 'Sprint Stumbled'}
              </Text>
              <Text style={s.resultSub}>
                {sprintPassed
                  ? '+1 Streak Shield added to your vault! Your hard-earned streak is now guarded.'
                  : 'You missed one of the answers. Review the phrase and try the sprint again!'}
              </Text>

              <Pressable
                style={s.rechargeBtn}
                onPress={() => {
                  if (sprintPassed) {
                    onClose();
                  } else {
                    handleResetSprint();
                  }
                }}
              >
                <Text style={s.rechargeBtnText}>
                  {sprintPassed ? 'Claim Shield & Return' : 'Try Sprint Again ›'}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(27, 21, 54, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  vaultBadge: {
    backgroundColor: C.lilac,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  vaultBadgeText: { color: C.midnight, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F0EBF4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: C.midnight, fontSize: 16, lineHeight: 18 },
  shieldVisualBox: {
    backgroundColor: '#FAF5ED',
    borderWidth: 1.5,
    borderColor: '#E8D5B7',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  shieldsRow: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  shieldIcon: { fontSize: 40 },
  shieldActive: { opacity: 1 },
  shieldEmpty: { opacity: 0.25 },
  shieldStatusTitle: { color: '#684514', fontSize: 16, fontWeight: '800', marginBottom: 2 },
  shieldStatusSub: { color: '#886230', fontSize: 12, fontWeight: '600' },
  infoBox: {
    backgroundColor: '#F8F6FA',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    gap: 6,
  },
  infoTitle: { color: C.muted, fontSize: 9, letterSpacing: 1, fontWeight: '800', marginBottom: 2 },
  infoText: { color: C.ink, fontSize: 11, lineHeight: 16 },
  rechargeBtn: {
    backgroundColor: C.midnight,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  rechargeBtnText: { color: C.white, fontSize: 13, fontWeight: '800' },
  maxFortifiedBox: {
    backgroundColor: '#EAF2EC',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  maxFortifiedText: { color: C.green, fontSize: 12, fontWeight: '800' },
  sprintHeader: { marginBottom: 14 },
  sprintStep: { color: C.gold, fontSize: 9, letterSpacing: 1, fontWeight: '800', marginBottom: 4 },
  sprintMeaning: { color: C.midnight, fontSize: 18, fontWeight: '800' },
  sprintPrompt: { color: C.muted, fontSize: 11, marginBottom: 12 },
  optionsList: { gap: 8, marginBottom: 10 },
  optionCard: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.line,
    borderRadius: 12,
    padding: 14,
  },
  optionCorrect: { borderColor: C.green, backgroundColor: '#EAF2EC' },
  optionWrong: { borderColor: C.red, backgroundColor: '#F8EDEE' },
  optionText: { color: C.midnight, fontSize: 13, fontWeight: '600' },
  optionTextCorrect: { color: C.green, fontWeight: '800' },
  optionTextWrong: { color: C.red, fontWeight: '800' },
  resultBox: { alignItems: 'center', paddingVertical: 10 },
  resultEmoji: { fontSize: 44, marginBottom: 8 },
  resultTitle: { color: C.midnight, fontSize: 18, fontWeight: '800', marginBottom: 6 },
  resultSub: { color: C.muted, fontSize: 12, lineHeight: 17, textAlign: 'center', marginBottom: 16 },
});
